import { useState, useRef } from "react";
import Step3Model from "../Model/Step3Model";
import type { SkipStep3Process } from "../Model/Step3Model";
import axios from "axios";

interface emailInvitationProps {
  inviteEmail: string[];
  setinviteEmail: (value: string[]) => void;
  onNext: () => void;
  onPrev: () => void;
  workspaceId: string | null;
}

function Step3({
  inviteEmail,
  setinviteEmail,
  onNext,
  onPrev,
  workspaceId,
}: emailInvitationProps) {
  // getting the workspaceId for the params
  // console.log(workspaceId)

  // controle the model using ref
  const modelRef = useRef<SkipStep3Process>(null);

  // create a state variable to hold the mutiple email in a variable
  const [emailValues, setemailValues] = useState<string>(
    inviteEmail.join(", ")
  );
  const [SkillValues,setSkillValues] = useState<string>("");
  // state variable for error handling
  const [emailerrors, setemailerrors] = useState("");

  // create a dynamic approach if the workspace state contain the input the button want to get active
  const isActive = emailValues.length > 0;

  // email validate using the regex structure
  const ValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // parse the email to the string
  const parseEmail = (text: string): string[] => {
    return text
      .split(/[\s,]+/)
      .map((e) => e.trim())
      .filter(Boolean);
  };
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setemailValues(value);

    // we getting the parse in a seperate variable
    const emails = parseEmail(value);
    // filter the invalid emails
    const invalidEmails = emails.filter((e) => !ValidEmail(e));

    // throw the error with the invalid emails
    if (invalidEmails.length > 0) {
      setemailerrors(`Invalid email(s): ${invalidEmails.join(", ")}`);
    }
    //otherwise update the emails invite state with the recieved emails
    else {
      setemailerrors("");
      setinviteEmail(emails);
    }
  };

  // function for working model
  const handleModelChange = () => {
    modelRef.current?.open();
  };

  // handle the API endpoints to invite a members to the workspace
  const handleInviteAndNext = async () => {
    try {
      // If no members want to invite to the workspace skip this process(move to next process)
      if (inviteEmail.length === 0) {
        onNext();
        return;
      }

      // get the workspaceId from the params
      if (!workspaceId) {
        console.error("Workspace Id not found");
        return;
      }

      const skillArray = SkillValues ? SkillValues.split(",").map((skill)=> skill.trim()): [];
      // create the payload for a members with the email and skills
      const membersPayload = inviteEmail.map((email)=>({
        email,
        skills: skillArray,
      }))

      // get the token for  validation
      const token = localStorage.getItem("userAuthToken");
      const response = await axios.post(
        `http://localhost:5000/api/workspace/${workspaceId}/invite`,
        {
          members: membersPayload,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );
      console.log("Invite response:", response.data);
      onNext();
    } catch (err) {
      console.error("Invite error:", err);
      alert("Failed to invite the members");
    }
  };

  return (
    <div className="client-workspace_first-content">
      <div className="client-workspace_main_content_title">
        <h1>Who else is on the A1 Marketing team?</h1>
        <div className="client-workspace-email-invitation">
          <div className="clinet-workspace-email-title">
            <p>Add colleagues by email</p>
            <p>Add from Google Contacts</p>
          </div>
          <div className="invite-textarea-wrapper">
            <textarea
              className="email-textarea"
              placeholder="name@company.com, alex@team.io"
              value={emailValues}
              onChange={handleChange}
              rows={4}
            />
            {emailerrors && <p className="error-text">{emailerrors}</p>}
          </div>
          <div>
             <p>Add Skills (comma separated)</p>
             <input
               type="text"
               placeholder="e.g., Marketing, Design, Development"
               value={SkillValues}
               onChange={(e) => setSkillValues(e.target.value)}
             />
          </div>
          <p className="expire">
            Keep in mind that invitations expire in 30 days. You can always
            extend that deadline.
          </p>
        </div>
        <div className="workspace-btn">
          <button className="btn" onClick={onPrev}>
            Back
          </button>
          <button
            disabled={!isActive}
            className={isActive ? "show-btn" : "btn"}
            onClick={handleInviteAndNext}
          >
            Next
          </button>
          <button className="step3model-btn" onClick={handleModelChange}>
            Skip this step
          </button>
        </div>
      </div>
      <Step3Model ref={modelRef} skip={onNext} />
    </div>
  );
}

export default Step3;
