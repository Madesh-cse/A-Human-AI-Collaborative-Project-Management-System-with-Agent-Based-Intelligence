
const moongose = require("mongoose");
const Schema = moongose.Schema;

const UserSchema = new Schema({
    name: {
        type: String,
        required: true,
    },
    email:{
        type: String,
        required: true,
    },
    password:{
        type: String,
        required: true
    },
    avatar:{
        type: String,
        default:""
    },
    refreshToken:{
        type:String
    },
    score:{
        type:String,
        default: 100
    }

}, {
    timestamps: true
})

const User = moongose.model("User", UserSchema);

export default User;
