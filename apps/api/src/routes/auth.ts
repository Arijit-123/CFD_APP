import { Router } from "express";
import { signupcontroller, signincontroller } from "../controller/authcontroller.js"; // ✅ include .js

const router = Router();

router.post("/signup", signupcontroller);
router.post("/signin", signincontroller);

export default router;
