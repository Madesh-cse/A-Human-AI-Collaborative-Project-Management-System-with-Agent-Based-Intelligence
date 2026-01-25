import { useParams } from "react-router-dom"

function ConversationMessage() {
    const {DmId} = useParams();
  return (
    <div className="chat-container">
      <h3>Direct Message</h3>
      <p>Conversation ID: {DmId}</p>
    </div>
  )
}

export default ConversationMessage