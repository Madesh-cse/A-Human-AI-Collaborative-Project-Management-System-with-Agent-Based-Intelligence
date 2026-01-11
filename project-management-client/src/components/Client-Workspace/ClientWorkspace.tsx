import { useState } from "react"

function ClientWorkspace() {
    const[workspace_name, setworkspace_name] = useState("");

    const isActive = workspace_name.length > 0;

    const getInitialValue = (text:string): string=>{
        return text.trim().split(/\s+/).filter(Boolean).slice(0,2).map(word=>word[0].toUpperCase()).join("")
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>)=>{
        if(e.target.value.length <=50){
            setworkspace_name(e.target.value);
        }
    }

  return (
    <section className="client-workspace">
        <div className="client-workspace__container">
            <div className="client-workspace_flex-box">
                <div className="client-workspace_sidebar">
                    {isActive && (
                        <div className="Workspace_Initial_value">
                           {getInitialValue(workspace_name)}
                        </div>
                    )}
                </div>
                <div className="client-workspace_title-content">
                    <h3>{workspace_name}</h3>
                </div>
                <div className="client-workspace_main-content">
                    <p className="step-to-work">Step 1 of 4</p>
                    <div className="client-workspace_main_content_title">
                        <h1>What do you want to call your Slack workspace?</h1>
                        <p>Choose something that your team will recognise, such as the name of your company or team.</p>
                        <div className="workspace_input">
                            <input type="text" maxLength={50} placeholder="e.g. A1 or A1 Marketing" onChange={handleChange} />
                            <span className="counter">{workspace_name.length}/50</span>
                        </div>
                        <div className="workspace-btn">
                            <button disabled={!isActive} className={isActive ? "show-btn": "btn"}>Next</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
  )
}

export default ClientWorkspace