import { Request, Response, Router } from "express";
import axios from "axios";
import WorkSpace from "../model/workspace";

const GitHubAuthrouter = Router();

GitHubAuthrouter.get("/redirect", async(req:Request, res:Response)=>{
    try{
        const {workspaceId} = req.query;
        if(!workspaceId){
            return res.status(400).json({message: "Workspace Id is required"});
        }
        const redirectURL = `http://localhost:5000/api/github/callback?workspaceId=${workspaceId}`;
        const githubClientId = process.env.GITHUB_CLIENT_ID;
        console.log("GitHub Client ID:", process.env.GITHUB_CLIENT_ID);
        const githubAuthURL = `https://github.com/login/oauth/authorize?client_id=${githubClientId}&scope=repo,user&redirect_uri=${redirectURL}`;
        return res.redirect(githubAuthURL);
    }
    catch(err:any){
    return res.status(500).json({message:"Failed to process GitHub redirect"}); 
    }
})

// After the user authorizes the app, GitHub will redirect back to our callback URL with a code
// Exchange the code for an access token and save it in the workspace document or schema

GitHubAuthrouter.get("/callback", async(req:Request, res:Response)=>{
    try{
        const {code , workspaceId} =  req.query;
        if(!code || !workspaceId){
            return res.status(400).json({message:"Code and Workspace Id are required"});
        }
        // acess token exchnage
        const tokenResponse = await axios.post("https://github.com/login/oauth/access_token",{
            client_id: process.env.GITHUB_CLIENT_ID,
            client_secret: process.env.GITHUB_CLIENT_SECRET,
            code: code
        },{
            headers:{
                Accept:"application/json"
            }
        });
        const accessToken = tokenResponse.data.access_token;
        if(!accessToken){
            return res.status(400).json({message:"Failed to retrieve access token"});
        }
        // save the access token in the workspace document
        const updateWorkspace = await WorkSpace.findByIdAndUpdate(workspaceId,{
            "github.connected": true,
            "github.accessToken": accessToken
        });
        if(!updateWorkspace){
            return res.status(404).json({message:"Workspace not found"});
        }
        res.redirect(`${process.env.CLIENT_URL}/select-repos/${workspaceId}`);
    }
    catch(err:any){
        return res.status(500).json({message:"Failed to process GitHub callback"}); 
    }
})

// Fetch the user repo API using the access token
GitHubAuthrouter.get("/repos/:workspaceId", async(req:Request, res:Response)=>{
    try{
        const {workspaceId} = req.params;
        const workspace = await WorkSpace.findById(workspaceId);
       if(!workspace || !workspace.github.connected || !workspace.github.accessToken){
         return res.status(400).json({message:"GitHub not connected for this workspace"});
        }

        const reposResponse = await axios.get("https://api.github.com/user/repos",{
            headers:{
                Authorization:`Bearer ${workspace.github.accessToken}`
            },
            params:{
                visibility: "private",
                affiliation: "owner,collaborator",
                per_page: 100,
            }
        });
        return res.json(reposResponse.data);
    }
    catch(err:any){
        return res.status(500).json({message:"Failed to fetch GitHub repos"});
    }
})

// save the selected repos in the workspace document
GitHubAuthrouter.post("/link-repos/:workspaceId", async(req:Request, res:Response)=>{
    try{
        const {workspaceId} = req.params;
        const {repos} = req.body;

        // allow only a private repos to be linked
        const privateRepos = repos.filter((repo: any) => repo.private === true);
        if(!privateRepos.length){
            return res.status(400).json({message:"Only private repos can be linked"});
        }
        const workspace = await WorkSpace.findByIdAndUpdate(workspaceId,{
            "github.repos": privateRepos
        })
        if(!workspace){
            return res.status(404).json({message:"Workspace not found"});
        }
        return res.json({message:"Repos linked successfully"});
    }
    catch(err:any){
        console.log("Error linking repos:", err);
        return res.status(500).json({message:"Failed to link GitHub repos"});
    }
})

// fetch the commit history for a linked repo from the github
GitHubAuthrouter.get("/commits/:workspaceId/:owner/:repo", async(req:Request, res:Response)=>{
    try{
        const {workspaceId, owner, repo} = req.params;
        const workspace = await WorkSpace.findById(workspaceId);
        if(!workspace || !workspace.github.connected || !workspace.github.accessToken){
            return res.status(400).json({message:"Github not connected for this workspace"});
        }

        const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}/commits`,{
            headers:{
                Authorization: `Bearer ${workspace.github.accessToken}`,
                Accept: "application/vnd.github+json",
            },
            params:{
                per_page:30
            }
        });
        return res.json(response.data);
    }
    catch(error:any){
        console.log("Error fetching commits:", error);
        return res.status(500).json({message:"Failed to fetch GitHub commits"});
    }
})

// fetch the commit from the database and return the commit history to a client request
GitHubAuthrouter.get("/linked-repos/:workspaceId", async(req:Request,res:Response)=>{
    try{
        const {workspaceId} = req.params;
        const workspace = await WorkSpace.findById(workspaceId) ;
        if(!workspace || !workspace.github.connected){
            return res.status(400).json({message:"Github not connected for this workspace"});
        }
        return res.json(workspace.github.repos || []);
       }
    catch(err:any){
        console.log("Error fetching linked repos:", err);
        return res.status(500).json({message:"Failed to fetch linked GitHub repos"});
    }
})

// fetch the commit real time using the webhook
GitHubAuthrouter.post("/webhook", async(req:Request, res:Response)=>{
    try{
        const event = req.headers["x-github-event"];
        const payload = req.body;

        console.log("github webhook event", payload);
        if(event === "push"){
            const commit = payload.head_commit;
            const repo = payload.repository.name;
            const owner = payload.repository.owner.login;

            const commitData = {
                id: commit.id,
                message: commit.message,
                author: commit.author.name,
                date: commit.timestamp,
                repo,
                owner,
                url: commit.url,
            };

            const io = req.app.get("io");
            io.emit("github:new-commit", commitData);
            console.log("⚡ Live Commit Sent:", commitData);

            res.status(200).send("OK");
        }
    }
    catch(err:any){
        console.error("Webhook Error:", err);
        res.sendStatus(500);
    }
})

// fetch the issue history for a linked repo
GitHubAuthrouter.get("/issues/:workspaceId/:owner/:repo", async(req:Request, res:Response)=>{
    try{
        const {workspaceId, owner,repo} = req.params;
        const workspace = await WorkSpace.findById(workspaceId);
        if(!workspace || !workspace.github.connected || !workspace.github.accessToken){
            return res.status(400).json({message:"Github not connected for this workspace"});
        }
        const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}/issues`,{
            headers:{
                Authorization: `Bearer ${workspace.github.accessToken}`,
                Accept: "application/vnd.github+json",
            },
            params:{
                state: "open",
                per_page:30
            }
        });
        return res.json(response.data);
    }
    catch(error:any){
        console.log("Error fetching issues:", error);
        return res.status(500).json({message:"Failed to fetch GitHub issues"});
    }
});

// fetch the commit from the webhook and display in the client
GitHubAuthrouter.post("/dashboard-webhook", async (req: Request, res: Response) => {
  try {

    const event = req.headers["x-github-event"];
    const payload = req.body;

    if (event !== "push") {
      return res.status(200).send("Ignored");
    }

    const repo = payload.repository.name;
    const owner = payload.repository.owner.login;

    const commits = payload.commits || [];

    const io = req.app.get("io");

    commits.forEach((commit: any) => {

      const commitData = {
        author: commit.author.name,
        message: commit.message,
        filesChanged: [
          ...commit.added,
          ...commit.modified,
          ...commit.removed
        ],
        repo,
        owner,
        date: commit.timestamp
      };

      io.emit("dashboard:new-commit", commitData);

      console.log("📊 Dashboard Commit:", commitData);
    });

    res.status(200).send("Dashboard webhook received");

  } catch (err) {
    console.error("Dashboard webhook error:", err);
    res.sendStatus(500);
  }
});
export default GitHubAuthrouter;

