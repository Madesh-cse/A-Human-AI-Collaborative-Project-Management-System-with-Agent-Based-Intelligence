import { forwardRef, useRef, useImperativeHandle, useState } from "react";
import type { MouseEvent } from "react";
import { FaRegLightbulb } from "react-icons/fa";
import { IoCopyOutline } from "react-icons/io5";
import axios from "axios";

export interface DashBoardInviteProcess {
  open: () => void;
  close: () => void;
}

interface DashBoardInviteMemberProps {
  workspaceId: string | undefined;
  workspaceName: string | undefined;
}

const DashBoardInviteMemberModel = forwardRef<
  DashBoardInviteProcess,
  DashBoardInviteMemberProps
>((props, ref) => {
  const { workspaceName, workspaceId } = props;
  const modelRef = useRef<HTMLDivElement>(null);
  const [emailValues, setEmailValues] = useState("");
  const [emailErrors, setEmailErrors] = useState("");
  const [loading, setLoading] = useState(false);

  useImperativeHandle(ref, () => ({
    open: () => {
      modelRef.current?.classList.add("show");
    },
    close: () => {
      modelRef.current?.classList.remove("show");
    },
  }));

  const handleClose = () => {
    modelRef.current?.classList.remove("show");
    setEmailValues("");
    setEmailErrors("");
  };

  const handleOverlayClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === modelRef.current) {
      handleClose();
    }
  };

  // Email Validation
  const validateEmail = (email: string): boolean => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const parseEmails = (text: string): string[] => {
    return text
      .split(/[\s,]+/)
      .map((e) => e.trim())
      .filter(Boolean);
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setEmailValues(value);

    const emails = parseEmails(value);
    const invalid = emails.filter((e) => !validateEmail(e));

    if (invalid.length > 0) {
      setEmailErrors(`Invalid email(s): ${invalid.join(", ")}`);
    } else {
      setEmailErrors("");
    }
  };

  // Handle the invite Email
  const handleInvite = async () => {
    const emails = parseEmails(emailValues);

    if (emails.length === 0) {
      setEmailErrors("Please enter at least one email");
      return;
    }

    if (emailErrors) return;

    try {
      setLoading(true);

      const token = localStorage.getItem("userAuthToken");

      await axios.post(
        `http://localhost:5000/api/workspace/${workspaceId}/invite`,
        { emails },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        },
      );

      alert("Invitations sent successfully ✅");
      handleClose();
    } catch (err) {
      alert("Failed to send invites");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="invite-modal-overlay"
      ref={modelRef}
      onClick={handleOverlayClick}
    >
      <div className="invite-modal">
        <button className="close-btn" onClick={handleClose}>
          ✕
        </button>

        <h2>Invite Member to {workspaceName}</h2>
        <div className="invite-mdoel-description">
          <span>
            <FaRegLightbulb />
          </span>
          <p>Invite someone else to help you build out the workspace</p>
        </div>
        <div className="invite-input-field">
          <p>To:</p>
          <textarea
            placeholder="example@company.com"
            value={emailValues}
            onChange={handleChange}
          />
          {emailErrors && <p className="error-text">{emailErrors}</p>}
        </div>
        <div className="divider">
          <span>OR</span>
        </div>
        <div className="google-workspace-btn">
          <button>
            <span></span>
            Continue with Google Workspace
          </button>
        </div>
        <div className="extra-feature">
          <p className="strong">Add to team channels (optional)</p>
          <p className="extra-desc">
            Make sure your teammates are in the right conversations from the get
            go.
          </p>
        </div>
        <div className="invite-option-btn">
          <p className="copy-link">
            <span>
              <IoCopyOutline />
            </span>
            Copy invite link
          </p>
          <button className="invite-btn" onClick={handleInvite}  disabled={loading}>
            Send Invite
          </button>
        </div>
      </div>
    </div>
  );
});

export default DashBoardInviteMemberModel;
