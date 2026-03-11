const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const messageSchema = new Schema({
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Conversation",
    required: true,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: false,
  },
  senderName:{
    type: String,
    default: "User"
  },
  text: {
    type: String,
    required: true,
  },
  isAI:{
    type: Boolean,
    default: false
  },
  github: String,
  stackoverflow:{
    title: String,
    link: String
  }
},{ timestamps: true });

const Message = mongoose.model("Message", messageSchema );
export default Message