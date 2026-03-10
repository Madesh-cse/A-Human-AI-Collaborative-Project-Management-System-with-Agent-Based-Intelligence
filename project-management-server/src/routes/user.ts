import { Router } from "express";
import { LongoutController } from "../controller/usercontroller";
import { verifyUser } from "../middleware";
const userController = require("../controller/usercontroller");
const { body } = require("express-validator");
import { uploadAvatar } from "../util/upload";
import { UpdateUserController } from "../controller/usercontroller";
import { getuserAvatar } from "../controller/usercontroller";
import { getTopPerformerProfile } from "../controller/usercontroller";


const router = Router() 
// Register User
router.post("/signup", [
   body("name")
   .trim()
   .not()
   .isEmpty()
   .withMessage("Name is required"),

   body("email")
   .trim()
   .not()
   .isEmpty()
   .withMessage("Email is required"),

   body("password")
   .trim()
   .isLength({min: 6})
   .withMessage("Password is required and must be at least 6 characters long")
], userController.Signup);

// Login User
router.post("/login", [
   body("email")
   .trim()
   .not()
   .isEmpty()
   .withMessage("Email is required"),

   body("password")
   .trim()
   .isLength({min: 6})
   .withMessage("Password is required and must be at least 6 characters long")
], userController.Login);

// refresh Token
router.post("/refresh", userController.RefreshToken )

// update the user 

router.put("/profile", verifyUser, uploadAvatar.single('avatar'), UpdateUserController  );

// get the user avatar
router.get("/me", verifyUser,getuserAvatar);

// logout

router.post("/logout", LongoutController);

// get the user profile and avatar for a top performer in the dashboard
router.get("/top-performers", verifyUser, getTopPerformerProfile);


export default router