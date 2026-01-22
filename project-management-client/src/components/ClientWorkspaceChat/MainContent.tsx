import ChatEditor from "./ChatEditor"
function MainContent() {

  const handleSend = (value: any)=>{
    console.log('Message value:', value)
  }
  return (
    <div className="chat-container">
      <div className="chat-messages">
        {/* messages list */}
      </div>

      <div className="chat-input">
        
      </div>
    </div>
  )
}

export default MainContent