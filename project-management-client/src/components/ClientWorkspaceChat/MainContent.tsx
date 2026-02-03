import { useParams } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { FaRegStar } from "react-icons/fa";
import { IoMdPersonAdd } from "react-icons/io";
import { IoHeadsetSharp } from "react-icons/io5";
import { MdKeyboardArrowDown } from "react-icons/md";
import { BiBell } from "react-icons/bi";
import { IoIosSearch } from "react-icons/io";
import { BsThreeDotsVertical } from "react-icons/bs";
import ChatInput from "../../Editor/SlateEditor";

function MainContent() {
  const { channelId } = useParams();
  const location = useLocation();
  const workspaceName = location.state?.workspaceName;
  if (!channelId) {
    return (
      <div>
        <p>Select a channel to start messaging</p>
      </div>
    );
  }
  return (
    <div className="main-container">
      <div className="header">
        <div className="header-flex">
          <div className="header-first-content">
            <p>
              <span>
                <FaRegStar />
              </span>{" "}
              # {workspaceName}
            </p>
          </div>

          <div className="header-second-content">
            <button className="invite-btn">
              <span>
                <IoMdPersonAdd />
              </span>
              Invite teammates
            </button>
            <div className="icon-group">
              <IoHeadsetSharp />
              <MdKeyboardArrowDown />
            </div>

            <div className="icon-box">
              <BiBell />
            </div>

            <div className="icon-box">
              <IoIosSearch />
            </div>
            <div className="icon-box">
              <BsThreeDotsVertical />
            </div>
          </div>
        </div>
      </div>
      <div className="Editor-box">
        <ChatInput conversationId=""/>
      </div>
    </div>
  );
}

export default MainContent;
