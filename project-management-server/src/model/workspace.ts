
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
      type: String,
      default: "",
    },
    github:{
        connected:{
            type:Boolean,
            default: false
        },
        accessToken:{
            type:String
        },
        repos:[
            {
                repoId: String,
                name: String,
                fullName: String,
                private: Boolean,
                url: String
            }
        ]
    }
},{
    timestamps: true
})

const WorkSpace = mongoose.model("WorkSpace", WorkSpaceSchema);
export default WorkSpace;