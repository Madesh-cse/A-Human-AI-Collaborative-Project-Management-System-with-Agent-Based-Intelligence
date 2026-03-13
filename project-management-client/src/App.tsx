import './App.css'
import { Route , Routes } from 'react-router-dom'
import Register from './components/Register/Register'
import Login from './components/Login/Login'
import ClientWorkspace from './components/Client-Workspace/ClientWorkspace'
import Notifications from './components/Invitation/Notification'
import WorkSpaceDashBoard from './components/WorkSpaceDashBoard/WorkSpaceDashBoard'
import MainContent from './components/ClientWorkspaceChat/MainContent'
import WorkspaceList from './components/WorkspaceList/WorkspaceList'
import ConversationMessage from './components/WorkspaceDetails/ConversationMessage'
import WorkSpaceSettings from './components/WorkspaceDetails/WorkSpaceSettings'
import GitHubIntegration from './components/GitHub-Integration/GitHubIntegration'
import SelectRepo from './components/GitHub-Integration/SelectRepo'
import GitHubRepoActivity from './components/GitHub-Integration/GitHubRepoActivity'
import { connectSocket } from './Socket/Socket'
import { useEffect } from 'react'
import TaskAllocationDashBoard from './components/Task/TaskAllocationDashBoard'
import Dashboard from './components/DashBoard/DashBoard'

function App() {
  useEffect(() => {
    const token = localStorage.getItem("userAuthToken");
    if(!token) {
      return
    }
    const socket = connectSocket(token)
    socket.on("connect", () => {
      console.log("🟢 Connected to socket:", socket.id);
    });

    socket.on("disconnect", () => {
      console.log("🔴 Disconnected from socket");
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
    };
  }, []);

  return (
    <main>
      <Routes>
       <Route path="/" element={<Register/>}></Route>
        <Route path="/login" element={<Login/>}></Route>
        <Route path="/client-workspace/list" element={<WorkspaceList/>}></Route>
        <Route path="/client-workspace" element={<ClientWorkspace/>}></Route>
        <Route path='/notification' element={<Notifications/>}></Route>
        <Route path='/client/:workspaceId' element={<WorkSpaceDashBoard/>}></Route>
        <Route path="/workspace/:workspaceId" element={<WorkSpaceDashBoard/>}>
          <Route path='channel/:channelId' element={<MainContent/>}></Route>
          <Route path='dm/:dmId' element={<ConversationMessage/>}></Route>
        </Route>
        <Route
          path="/workspace/:workspaceId/settings"
          element={<WorkSpaceSettings />}
        />
        <Route path="/workspace/:workspaceId/activity" element={<TaskAllocationDashBoard/>}></Route>
         <Route path="/workspace/:workspaceId/admin-dashboard" element={<Dashboard />} />
        <Route
          path="/workspace/:workspaceId/integrations/github"
          element={<GitHubIntegration />}
        />
        <Route
          path="/select-repos/:workspaceId"
          element={<SelectRepo />}
        />
        <Route
          path="/workspace/:workspaceId/github/:repo"
          element={<GitHubRepoActivity />}
        />
      </Routes>
    
    </main>
  )
}

export default App
