import { NextFunction, Request, Response } from "express";
import User from "../model/user";
import { hash } from "bcrypt";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"

// user sign up controller logic here

exports.Signup = async(req: Request, res: Response, next: NextFunction)=>{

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
        const accesstoken = jwt.sign({
            // provide a token payload for the user credentials
            userId: user._id,
            email: user.email
        }, process.env.JWT_SECRET as string, {expiresIn:"2d"});

        // refresh Token
        const refreshToken = jwt.sign({
            userId: user._id,
            email: user.email
        }, process.env.JWT_REFRESH_SECRET as string, {expiresIn:"7d"});

        user.refreshToken = refreshToken;
        await user.save();

        // create a Http cookies for refresh token
        // prevent the javascript access
        // Define a access in millisecond of 7 days
        res.cookie('refreshToken', refreshToken,{
            httpOnly: true,
            sameSite:'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        // return the success response with the token
        res.status(200).json({
            message:"Login successful",
            accessToken: accesstoken,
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

// Refresh token controller 
// verfiy the refresh token
// find the user and verify the refresh token match
// generate new acess token
//  rotate refresh token (more secure)
// update the refresh token
// Set new refresh token cookie

export const RefreshToken = async(req: Request, res: Response, next: NextFunction)=>{
    try{
        const refreshToken = req.cookies.refreshToken;

        if(!refreshToken){
            return res.status(401).json({
                message: "Refresh token not found"
            });
        }

        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET as string) as {userId : string, email: string};
        const user = await User.findById(decoded.userId);
        if(!user || user.refreshToken !== refreshToken){
            return res.status(403).json({
                message: "Invalid refresh token"
            });
        }

        const newAccessToken = jwt.sign({
            userId: user._id,
            email: user.email
        }, process.env.JWT_SECRET as string, {expiresIn:"15m"});
        
        // Optionally rotate refresh token (more secure)
        const newRefreshToken = jwt.sign({
            userId: user._id,
            email: user.email
        }, process.env.JWT_REFRESH_SECRET as string, {expiresIn:"7d"});

        user.refreshToken = newRefreshToken;
        await user.save();

        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            sameSite: 'strict',
            secure: process.env.NODE_ENV === "production",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
         res.status(200).json({
            accessToken: newAccessToken
        });
    }
    catch(err:any){
        return res.status(403).json({
            message: "Invalid or expired refresh token"
        });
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
            message:"Profile Updated",
            user:{
                id: user?._id,
                name: user?.name,
                avatar: user?.avatar
            }
        })
    }
    catch(err:any){
        console.error(err);
        res.status(500).json({ message: "Failed to update profile" });
    }
}


// get the uploaded avatar of the user
export const getuserAvatar = async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const user = await User.findById(req.user.id).select(
    "name email avatar"
  );

  res.status(200).json(user);
};

// get the user profile and avatar for a top performer in the dashboard
export const getTopPerformerProfile = async (req: Request, res: Response) => {
  try {

    const users = await User.find({})
      .select("name avatar score")
      .sort({ score: -1 })
      .limit(5);

    const formattedUsers = users.map((user: any) => ({
      _id: user._id,
      name: user.name,
      score: user.score,
      avatar: user.avatar
        ? `http://localhost:5000/uploads/avatars/${user.avatar}`
        : null
    }));

    res.status(200).json({
      topPerformers: formattedUsers
    });

  } catch (err: any) {
    console.log(err);
    res.status(500).json({
      message: "Failed to fetch top performers"
    });
  }
};

// logout controller
// Remove refresh token from database
// Clear the cookie

export const LongoutController = async(req:Request, res:Response, next:NextFunction)=>{
    // 
     try {
        const refreshToken = req.cookies.refreshToken;
        
        if(refreshToken){
           
            const decoded = jwt.verify(
                refreshToken, 
                process.env.JWT_REFRESH_SECRET as string
            ) as {userId: string};
            
            await User.findByIdAndUpdate(decoded.userId, {
                refreshToken: null
            });
        }
        
        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: 'strict'
        });
        
        res.status(200).json({
            message: "Logged out successfully"
        });
        
    }
    catch(err: any) {
        res.clearCookie("refreshToken");
        return res.status(500).json({message: err.message});
    }
}

//The flow works like this:

//User logs in → receives both access token and refresh token
//User makes API requests → sends access token with each request
//Access token expires → client uses refresh token to get a new access token
//Server validates refresh token → issues new access token (and sometimes a new refresh token)
//Repeat the cycle
