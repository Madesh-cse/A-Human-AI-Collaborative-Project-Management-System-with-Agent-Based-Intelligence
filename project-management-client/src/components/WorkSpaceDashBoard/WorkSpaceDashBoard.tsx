import Sidebar from "../Sidebar/Sidebar";
import WorkSpaceDetails from "../WorkspaceDetails/WorkSpaceDetails";
import SearchChatFn from "../ClientWorkspaceChat/SearchChatFn";
import { Outlet } from "react-router-dom";

function WorkSpaceDashBoard() {
  return (
    <section className="client-workspace">
      <div className="client-workspace__container">
         <SearchChatFn />
        <div className="client-workspace_flex-box">
          <aside className="client-workspace_sidebar">
            <Sidebar />
          </aside>
          <div className="client-workspace_title-content-dashboard">
            <WorkSpaceDetails />
          </div>
          <div className="client-workspace_main-content-chat">
           <Outlet/>
          </div>
        </div>
      </div>
    </section>
  );
}

export default WorkSpaceDashBoard;
