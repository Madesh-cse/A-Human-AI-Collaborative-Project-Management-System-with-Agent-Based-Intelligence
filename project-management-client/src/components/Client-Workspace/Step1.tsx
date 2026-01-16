import axios from "axios";

interface StepOneprops {
  workspaceName: string;
  setworkspaceName: (value: string)=> void;
  setworkspaceId : (id: string)=> void
  onNext: () => void;
}

function Step1({ workspaceName, setworkspaceName, onNext, setworkspaceId }: StepOneprops) {
  // create a dynamic approach if the workspace state contain the input the button want to get active
  const isActive = workspaceName.length > 0;

  // create a workspace with the workspace name 

  const createWorkspace = async()=>{
    // if we want to create a workspace we need to get the token or access it 
    try{
      const token = localStorage.getItem("userAuthToken");

      if(!token){
        alert("Please Login Again");
        return
      }

      // get the initial name of the workspace
       const workspaceInitialName = workspaceName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word[0].toUpperCase())
        .join("");
      // post the respective data to the DB
      const response =  await axios.post("http://localhost:5000/api/workspace/create", {
        // these are the payload data send to the server
        workspaceName,
        workspaceInitialName,
        workspaceLogo:""

      }, {
        headers:{
          Authorization: `Bearer ${token}`
        }
      })
      setworkspaceId(response.data.workspace._id);
      console.log(setworkspaceId);
      console.log("Workspace created:", response.data);

      onNext()
    }
    catch(err:any){
        console.error(err);
      alert(err.response?.data?.message || "Failed to create workspace");
    }
  }

  // state handling by updating the setworkspace_name
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value.length <= 50) {
      setworkspaceName(e.target.value);
    }
  };
  return (
    <div className="client-workspace_first-content">
      <div className="client-workspace_main_content_title">
        <h1>What do you want to call your Slack workspace?</h1>
        <p>
          Choose something that your team will recognise, such as the name of
          your company or team.
        </p>
        <div className="workspace_input">
          <input
            type="text"
            maxLength={50}
            placeholder="e.g. A1 or A1 Marketing"
            onChange={handleChange}
          />
          <span className="counter">{workspaceName.length}/50</span>
        </div>
        <div className="workspace-btn">
          <button
            disabled={!isActive}
            className={isActive ? "show-btn" : "btn"}
            onClick={createWorkspace}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default Step1;
