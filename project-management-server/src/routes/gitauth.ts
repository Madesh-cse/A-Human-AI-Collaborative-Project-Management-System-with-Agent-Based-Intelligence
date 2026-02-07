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
export default GitHubAuthrouter;

