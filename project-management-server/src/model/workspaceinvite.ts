import { Types } from "mongoose";

const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const workspaceInviteSchema = new Schema({
    email:{
        type:String,
        required: true,
        lowercase: true,
        trim: true
    },
    workspace:{
        type: Types.ObjectId,
        ref:"WorkSpace",
        required: true
    },
    invitedBy:{
        type: Types.ObjectId,
        ref:"User",
        required:  true
    },
    status:{
        type:String,
        enum:["pending", "success"],
        default: "pending"
    },
},{
    timestamps: true
})

const InviteWorkSpace = mongoose.model("InviteWorkSpace", workspaceInviteSchema);

export default InviteWorkSpace;

