import { useState, useRef } from "react";
import Step3Model from "../Model/Step3Model";
import type { SkipStep3Process } from "../Model/Step3Model";



interface emailInvitationProps {
  inviteEmail: string[];
  setinviteEmail: (value: string[]) => void;
  onNext: () => void;
  onPrev: () => void;
}

function Step3({
  inviteEmail,
  setinviteEmail,
  onNext,
  onPrev,
}: emailInvitationProps) {

  const modelRef = useRef<SkipStep3Process>(null);

  // create a state variable to hold the mutiple email in a variable
  const [emailValues, setemailValues] = useState<string>(
    inviteEmail.join(", ")
  );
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
  const handleModelChange = ()=>{
    modelRef.current?.open();
  }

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
          <p className="expire">Keep in mind that invitations expire in 30 days. You can always extend that deadline.</p>
        </div>
        <div className="workspace-btn">
          <button className="btn" onClick={onPrev}>
            Back
          </button>
          <button
            disabled={!isActive}
            className={isActive ? "show-btn" : "btn"}
            onClick={onNext}
          >
            Next
          </button>
          <button className="step3model-btn" onClick={handleModelChange}>Skip this step</button>
        </div>
      </div>
      <Step3Model ref={modelRef} skip={onNext}/> 
    </div>
  );
}

export default Step3;
