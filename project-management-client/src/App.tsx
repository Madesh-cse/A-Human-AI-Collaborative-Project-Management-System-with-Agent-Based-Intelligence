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

function App() {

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
      </Routes>
    </main>
  )
}

export default App
