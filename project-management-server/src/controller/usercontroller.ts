import { NextFunction, Request, Response } from "express";
import User from "../model/user";
import { hash } from "bcrypt";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"

// user sign up controller logic here

exports.Signup = async(req: Request, res: Response, next: NextFunction) => {

    // extract name,email,password from req.body;
    const {name , email, password} = req.body;
    // hash the password
    const hashedPassword = await hash(password, 12);
    // create a new user instance and save to datbase
    try{
        const user = new User({
            name,
            email,
            password: hashedPassword
        })
        // save to the database
        await user.save();
        return res.status(201).json({message:"User registered successfully"});
    }
    catch(err: any){
        return res.status(500).json({message: err.message})
    }
}

// user login controller logic here

exports.Login = async(req: Request, res: Response, next: NextFunction)=>{
    // extract th email and password from req.body

    const {email, password} = req.body;
    try{
        // find the user by email
        const user = await User.findOne({
            email: email
        });
        // If user not found throw the 404 error user not found
        if(!user){
            return res.status(404).json({
                message: "User not found with this email"
            })
        }
        // compare the password
        const IsPasswordValid = await bcrypt.compare(password, user.password);
        if(!IsPasswordValid){
            return res.status(401).json({
                message:"Password is incorrect"
            })
        }
        // JWT Token generation can be done here for authentication purpose for session management
        const token = jwt.sign({
            // provide a token payload for the user credentials
            userId: user._id,
            email: user.email
        }, process.env.JWT_SECRET as string, {expiresIn:"2d"});

        // return the success response with the token
        res.status(200).json({
            message:"Login successful",
            token: token,
            user:{
                id: user._id,
                name: user.name,
                email: user.email
            }
        })
    }
    catch(err:any){
        // 500 indicate the server error
        return res.status(500).json({message:err.message})
    }
}


// update the controller

export const UpdateUserController = async(req: Request, res: Response, next:NextFunction)=>{
    try{
        if(!req.user){
            return res.status(401).json({message:"Unauthorized"})
        }
        // extract the name or owner of the workspace creater
        const {name} = req.body;
        const user = await User.findByIdAndUpdate(req.user.id,{
            name,
            avatar: req.file?.filename
        }, {new : true})

       return res.status(200).json({
            message:"Profile Updated"
        })
    }
    catch(err:any){
        console.error(err);
        res.status(500).json({ message: "Failed to update profile" });
    }
}

// logout controller

export const LongoutController = async(req:Request, res:Response, next:NextFunction)=>{
    // 
    return res.status(200).json({ sucess: true, message:"Logged out successfully"})
}

//The flow works like this:

//User logs in → receives both access token and refresh token
//User makes API requests → sends access token with each request
//Access token expires → client uses refresh token to get a new access token
//Server validates refresh token → issues new access token (and sometimes a new refresh token)
//Repeat the cycle
