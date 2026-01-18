import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FetchInvites } from "../Invitation/Invite";
import { BiHomeAlt2 } from "react-icons/bi";
import { MdMoreHoriz } from "react-icons/md";
import Step1 from "./Step1";
import Step2 from "./Step2";
import Step3 from "./Step3";
import Step4 from "./Step4";
import Logout from "../Login/Logout";
import { IoNotificationsOutline } from "react-icons/io5";

function ClientWorkspace() {
  const navigate = useNavigate();
  const [initialCount, setinitialCount] = useState<number>(0);
  const [userName, setuserName] = useState<string>("");
  // create a state variable for handle the profile image
  const [profileImage, setprofileImage] = useState<File | null>(null);
  // create a state variable to update the next step
  const [step, setstep] = useState<number>(() => {
    const savedStep = localStorage.getItem("workSpaceStep");
    return savedStep ? Number(savedStep) : 1;
  });

  useEffect(() => {
    localStorage.setItem("workSpaceStep", step.toString());
  }, [step]);

  // create a state variable for the workspace name
  const [workspace_name, setworkspace_name] = useState(() => {
    return localStorage.getItem("workspaceName") || "";
  });

  useEffect(() => {
    localStorage.setItem("workspaceName", workspace_name);
  }, [workspace_name]);

  // create a state for handling the email invitation
  const [emailInvite, setemailInvite] = useState<string[]>([]);

  // create a state for handling the workspaceId
  const [workspaceId, setworkspaceId] = useState<string | null>(() => {
    return localStorage.getItem("workspaceId") || "";
  });

  useEffect(() => {
    if (workspaceId) localStorage.setItem("workspaceId", workspaceId);
  }, [workspaceId]);

  // create a dynamic approach if the workspace state contain the input the button want to get active
  const isActive = workspace_name.length > 0;

  // make a dynamic navigation
  const isdisabledHome = true;

  // getting the logic for the title of the work space
  const getInitialValue = (text: string): string => {
    return text
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("");
  };

  // handle the count of invitation
  useEffect(() => {
    const loadInvites = async () => {
      try {
        const invites = await FetchInvites();
        setinitialCount(invites.length);
      } catch (err) {
        console.error("Failed to fetch invites");
      }
    };

    loadInvites();
  }, []);

  // nextstep function help to move to all the component and previous component
  const nextStep = () => {
    setstep((prev) => {
      const newStep = Math.min(prev + 1, 4);
      localStorage.setItem("workSpaceStep", newStep.toString());
      return newStep;
    });
  };

  const prevStep = () => {
    setstep((prev) => {
      const newStep = Math.max(prev - 1, 1);
      localStorage.setItem("workSpaceStep", newStep.toString());
      return newStep;
    });
  };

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
            <div className="sidebar-navigation">
              <div
                className={`Home-navigation ${
                  isdisabledHome ? "disabled" : ""
                }`}
              >
                <BiHomeAlt2 />
              </div>
              <p>Home</p>
              {/* Notification */}
              <div
                className="notification-navigation"
                onClick={() => navigate("/notification")}
              >
                <IoNotificationsOutline />

                {initialCount > 0 && (
                  <span className="notification-badge">{initialCount}</span>
                )}
              </div>
              <p>Notifications</p>
              <div
                className={`more-navigation ${
                  isdisabledHome ? "disabled" : ""
                }`}
              >
                <MdMoreHoriz />
              </div>
              <p>More</p>
            </div>
            <div className="workspacre-logout">
              <Logout />
            </div>
          </div>
          <div className="client-workspace_title-content">
            <h3>{workspace_name}</h3>
          </div>
          <div className="client-workspace_main-content">
            <p className="step-to-work">Step {step} of 4</p>
            {step === 1 && (
              <Step1
                workspaceName={workspace_name}
                setworkspaceName={setworkspace_name}
                onNext={nextStep}
                setworkspaceId={setworkspaceId}
              />
            )}
            {step === 2 && (
              <Step2
                userName={userName}
                setuserName={setuserName}
                profileImage={profileImage}
                setprofileImage={setprofileImage}
                onNext={nextStep}
                onPrev={prevStep}
              />
            )}
            {step === 3 && (
              <Step3
                inviteEmail={emailInvite}
                setinviteEmail={setemailInvite}
                onNext={nextStep}
                onPrev={prevStep}
                workspaceId={workspaceId}
              />
            )}
            {step === 4 && (
              <Step4
                workspaceName={workspace_name}
                onFinish={() => {
                  localStorage.removeItem("workSpaceStep");
                  localStorage.removeItem("workspaceName");
                  localStorage.removeItem("workspaceId");
                  // navigate(`/workspace/${workspaceId}`);
                  console.log("Workspace onboarding completed");
                }}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ClientWorkspace;
