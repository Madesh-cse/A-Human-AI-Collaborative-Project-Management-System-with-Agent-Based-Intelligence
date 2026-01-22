import Sidebar from "../Sidebar/Sidebar";
import WorkSpaceDetails from "../WorkspaceDetails/WorkSpaceDetails";
import MainContent from "../ClientWorkspaceChat/MainContent";
import SearchChatFn from "../ClientWorkspaceChat/SearchChatFn";

function WorkSpaceDashBoard() {
  return (
    <section className="client-workspace">
      <SearchChatFn />
      <div className="client-workspace__container">
        <div className="client-workspace_flex-box">
          <aside className="client-workspace_sidebar">
            <Sidebar />
          </aside>
          <div className="client-workspace_title-content-dashboard">
            <WorkSpaceDetails />
          </div>
          <div className="client-workspace_main-content-chat">
            <MainContent />
          </div>
        </div>
      </div>
    </section>
  );
}

export default WorkSpaceDashBoard;
