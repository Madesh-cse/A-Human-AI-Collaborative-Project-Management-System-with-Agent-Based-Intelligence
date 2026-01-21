import Sidebar from "../Sidebar/Sidebar"


function WorkSpaceDashBoard() {
  return (
    <section className="client-workspace">
        <div className="client-workspace__container">
            <div className="client-workspace_flex-box">
                <aside className="client-workspace_sidebar">
                    <Sidebar/>
                </aside>
                <div className="client-workspace_title-content">

                </div>
                <div className="client-workspace_main-content">

                </div>
            </div>
        </div>
    </section>
  )
}

export default WorkSpaceDashBoard