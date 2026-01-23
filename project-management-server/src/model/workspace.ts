
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const WorkSpaceSchema = new Schema({
    workspaceName:{
        type:String,
        required: true,
        trim: true,
        maxlength: 50
    },
    workspaceInitialName:{
        type:String,
        required: true,
        maxlength:2
    },
    owner:{
       type: Schema.Types.ObjectId,
       ref: "User",
       required: true,
    },
    members:[
        {
            type: Schema.Types.ObjectId,
            ref:"User"
        },
    ],
    workspaceLogo: {
      type: String, // image URL
      default: "",
    },
},{
    timestamps: true
})

const WorkSpace = mongoose.model("WorkSpace", WorkSpaceSchema);
export default WorkSpace;