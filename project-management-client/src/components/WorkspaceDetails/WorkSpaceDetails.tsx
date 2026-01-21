import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { IoSettingsOutline } from "react-icons/io5";
import { FaEdit } from "react-icons/fa";
import { CgSandClock } from "react-icons/cg";
import { MdOutlineKeyboardArrowRight } from "react-icons/md";
import { IoHeadsetSharp } from "react-icons/io5";
import { FaRegStar } from "react-icons/fa";
import { IoMdPersonAdd } from "react-icons/io";

interface GetWorkspaceName {
  _id: string;
  workspaceName: string;
}

function WorkSpaceDetails() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const [workspaceName, setWorkspaceName] = useState<GetWorkspaceName | null>(
    null,
  );

  useEffect(() => {
    if (!workspaceId) return;

    const fetchWorkspaceName = async () => {
      try {
        const token = localStorage.getItem("userAuthToken");
        if (!token) {
          console.warn("No access token found");
          return;
        }

        const response = await axios.get(
          `http://localhost:5000/api/workspace/client/${workspaceId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            withCredentials: true, // for refresh token
          },
        );

        setWorkspaceName(response.data);
      } catch (err) {
        console.error("Failed to fetch workspace", err);
      }
    };

    fetchWorkspaceName();
  }, [workspaceId]);

  return (
    <div className="workspace-container">
      <div className="container-position">
        <div className="workspace-title-flex">
          <h3>{workspaceName?.workspaceName}</h3>
          <div className="workspace-icon">
            <span className="setting">
              <IoSettingsOutline />
            </span>
            <span className="edit">
              <FaEdit />
            </span>
          </div>
        </div>
        <div className="trial-container">
          <div className="trail-flex">
            <p>
              <span className="sand-clock">
                <CgSandClock />
              </span>
              20 days left in trial
            </p>
            <p>
              <MdOutlineKeyboardArrowRight />
            </p>
          </div>
        </div>
      </div>
      <div className="main-content">
        <div className="extra-details">
          <div className="microphone">
            <span>
              <IoHeadsetSharp />
            </span>
            <p>Huddles</p>
          </div>
          <div className="microphone">
            <span>
              <IoHeadsetSharp />
            </span>
            <p>Directories</p>
          </div>
        </div>
        <hr className="title-line" />
        <div className="important-channel">
          <div className="important-content">
            <p>
              <span>
                <FaRegStar />
              </span>{" "}
              Starred
            </p>
            <p>Drag and drop the important stuff</p>
          </div>
        </div>
      </div>
      <hr className="title-line-end" />
      <div className="footer-conetent">
        <p>Slack works better when you use it together.</p>
        <button className="invite-btn"><span><IoMdPersonAdd/></span>Invite teammates</button>
      </div>
    </div>
  );
}

export default WorkSpaceDetails;
