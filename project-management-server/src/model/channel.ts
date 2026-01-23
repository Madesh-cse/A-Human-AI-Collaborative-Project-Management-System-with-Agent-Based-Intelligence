import mongoose from "mongoose";

const moongose = require("mongoose");
const Schema = moongose.Schema;

const ChannelSchema = new Schema({
    name:{
        type: String,
        required: true,
        trim: true
    },
    workspaceId:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"WorkSpace",
        required: true
    },
    isPrivate:{
        type: Boolean,
        required: false
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
},{
    timestamps: true
})

const Channel =  mongoose.model("Channel", ChannelSchema);
export default Channel;