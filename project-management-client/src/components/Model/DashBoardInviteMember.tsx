import {
  forwardRef,
  useRef,
  useImperativeHandle,
  useState,
  useEffect,
} from "react";
import type { MouseEvent } from "react";
import axios from "axios";

export interface DashBoardInviteProcess {
  open: () => void;
  close: () => void;
}

interface Workspace {
  _id: string;
  workspaceName: string;
}

const DashBoardInviteMemberModel = forwardRef<DashBoardInviteProcess>(
  (_, ref) => {
    const modelRef = useRef<HTMLDivElement>(null);
    const [email, setEmail] = useState("");
    const [workspaceName, setworkspaceName] = useState<Workspace[]>([]);

    useImperativeHandle(ref, () => ({
      open: () => {
        modelRef.current?.classList.add("show");
      },
      close: () => {
        modelRef.current?.classList.remove("show");
      },
    }));

    const token = localStorage.getItem("userAuthToken");

    // Get the workspace Name
    useEffect(() => {
      const fetchworkspaceName = async () => {
        try {
          const response = await axios.get(
            "http://localhost:5000/api/workspace/my-workspace",
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          setworkspaceName(response.data.workspaces);
        } catch (err: any) {}
      };
      fetchworkspaceName();
    }, [token]);

    const handleClose = () => {
      modelRef.current?.classList.remove("show");
    };

    const handleOverlayClick = (e: MouseEvent<HTMLDivElement>) => {
      if (e.target === modelRef.current) {
        handleClose();
      }
    };

    const handleInvite = () => {
      if (!email.trim()) return;
      console.log("Invited:", email);
      setEmail("");
      handleClose();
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

          <h2>Invite Member{workspaceName[0]?.workspaceName}</h2>

          <p>Enter the email address to invite a new member.</p>

          <input
            type="email"
            placeholder="example@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button className="invite-btn" onClick={handleInvite}>
            Send Invite
          </button>
        </div>
      </div>
    );
  },
);

export default DashBoardInviteMemberModel;
