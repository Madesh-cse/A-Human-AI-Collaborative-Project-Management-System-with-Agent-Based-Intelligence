import './App.css'
import { Route , Routes } from 'react-router-dom'
import Register from './components/Register/Register'
import Login from './components/Login/Login'
import ClientWorkspace from './components/Client-Workspace/ClientWorkspace'
import Notifications from './components/Invitation/Notification'
import WorkSpaceDashBoard from './components/WorkSpaceDashBoard/WorkSpaceDashBoard'

function App() {

  return (
    <main>
      <Routes>
       <Route path="/" element={<Register/>}></Route>
        <Route path="/login" element={<Login/>}></Route>
        <Route path="/client-workspace" element={<ClientWorkspace/>}></Route>
        <Route path='/notification' element={<Notifications/>}></Route>
        <Route path='/client/:workspaceId' element={<WorkSpaceDashBoard/>}></Route>
      </Routes>
    </main>
  )
}

export default App
