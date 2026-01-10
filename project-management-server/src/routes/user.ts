const express = require('express');
import { Router } from "express";
const userController = require("../controller/usercontroller");
const { body } = require("express-validator");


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
], userController.Login)


export default router