import mongoose from "mongoose";

const moongose = require("mongoose");
const Schema = moongose.Schema;

const conversationSchema = new Schema({
    workspaceId:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"WorkSpace",
        required: true
    },
    type:{
        type: String,
        enum: ["direct", "channel"],
        required: true
    },
    members:[
        {
            type: mongoose.Schema.Types.ObjectId,
            ref:"User"
        }
    ],
    name:{
        type: String
    },
    isDefault:{
        type: Boolean,
        default: false
    }
},{
    timestamps: true
})

const Conversation = mongoose.model("Conversation", conversationSchema);
export default Conversation