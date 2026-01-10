import './App.css'
import { Route , Routes } from 'react-router-dom'
import Register from './components/Register/Register'
import Login from './components/Login/Login'

function App() {

  return (
    <main>
      <Routes>
       <Route path="/" element={<Register/>}></Route>
        <Route path="/login" element={<Login/>}></Route>
      </Routes>
    </main>
  )
}

export default App
