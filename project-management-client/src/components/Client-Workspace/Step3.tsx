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

  const modelRef = useRef<SkipStep3Process>(null);

  const [emailValues, setemailValues] = useState<string>(
    inviteEmail.join(", ")
  );

  const [SkillValues, setSkillValues] = useState<Record<string, string>>({});

  const [emailerrors, setemailerrors] = useState("");

  const isActive = emailValues.length > 0;

  const ValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const parseEmail = (text: string): string[] => {
    return text
      .split(/[\s,]+/)
      .map((e) => e.trim())
      .filter(Boolean);
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setemailValues(value);

    const emails = parseEmail(value);

    const invalidEmails = emails.filter((e) => !ValidEmail(e));

    if (invalidEmails.length > 0) {
      setemailerrors(`Invalid email(s): ${invalidEmails.join(", ")}`);
    } else {
      setemailerrors("");
      setinviteEmail(emails);
    }
  };

  // handle skill change
  const handleSkillChange = (email: string, value: string) => {
    setSkillValues((prev) => ({
      ...prev,
      [email]: value,
    }));
  };

  const handleModelChange = () => {
    modelRef.current?.open();
  };

  const handleInviteAndNext = async () => {
    try {
      if (inviteEmail.length === 0) {
        onNext();
        return;
      }

      if (!workspaceId) {
        console.error("Workspace Id not found");
        return;
      }

      const membersPayload = inviteEmail.map((email) => ({
        email,
        skills: SkillValues[email]
          ? SkillValues[email].split(",").map((skill) => skill.trim())
          : [],
      }));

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

            {emailerrors && (
              <p className="error-text">{emailerrors}</p>
            )}
          </div>

          {/* Dynamic Skill Inputs */}

          {inviteEmail.map((email) => (
            <div key={email} className="skill-input-row">

              <label>{email}</label>

              <input
                type="text"
                placeholder="Add skills (React, Node, Design)"
                value={SkillValues[email] || ""}
                onChange={(e) =>
                  handleSkillChange(email, e.target.value)
                }
              />

            </div>
          ))}

          <p className="expire">
            Keep in mind that invitations expire in 30 days.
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

          <button
            className="step3model-btn"
            onClick={handleModelChange}
          >
            Skip this step
          </button>

        </div>

      </div>

      <Step3Model ref={modelRef} skip={onNext} />

    </div>
  );
}

export default Step3;