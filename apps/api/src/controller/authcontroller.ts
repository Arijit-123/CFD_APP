import { Request, Response } from "express";
import { createMagictokenAndsendEmail, generateSessionToken } from "../services/authService.js";
import prisma from "../lib/prisma.js"; // ✅ FIXED - import shared instance
import bcrypt from "bcrypt";

// ❌ REMOVED: const Prisma = new PrismaClient();

export const signupcontroller = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;
        
        if (!email || !password || !name) {
            return res.status(400).json({ 
                error: "Name, email, and password are required" 
            });
        }
        
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: "User already exists" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const user = await prisma.user.create({
            data: { name, email, password: hashedPassword },
        });

        // Send magic link for email verification
        await createMagictokenAndsendEmail(email, "signup");
        
        return res.status(200).json({ 
            message: "User created successfully. Please check your email for the magic link to sign in." 
        });
    } catch (error) {
        console.error("Signup error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
};

export const signincontroller = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required" });
        }
        
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(400).json({ error: "User not found" });
        }

        // Verify password
        const validPassword = await bcrypt.compare(password, user.password || "");
        if (!validPassword) {
            return res.status(400).json({ error: "Invalid password" });
        }

        // Send magic link for additional security
        await createMagictokenAndsendEmail(email, "signin");

        // Set session cookie
        res.cookie("session", generateSessionToken(user.id), {
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000,
            secure: process.env.NODE_ENV === "production",
        });
        
        return res.status(200).json({ 
            message: "Magic link sent to your email for verification" 
        });
    } catch (error) {
        console.error("Signin error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
};

export const signinPostController = async (req: Request, res: Response) => {
    try {
        const token = req.query.token as string;
        
        if (!token) {
            return res.status(400).json({ error: "Token is required" });
        }

        const tokenRecord = await prisma.magicToken.findUnique({ where: { token } });
        
        if (!tokenRecord) {
            return res.status(400).json({ error: "Invalid token" });
        }

        // Check if token expired
        if (tokenRecord.expiresAt < new Date()) {
            await prisma.magicToken.delete({ where: { token } });
            return res.status(400).json({ error: "Token expired" });
        }

        // Find or create user
        let user = await prisma.user.findUnique({ 
            where: { email: tokenRecord.email } 
        });
        
        if (!user) {
            user = await prisma.user.create({ 
                data: { email: tokenRecord.email } 
            });
        }

        // Generate session token
        const sessionToken = generateSessionToken(user.id);

        // Set session cookie
        res.cookie("session", sessionToken, {
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000,
            secure: process.env.NODE_ENV === "production",
        });

        // Delete used magic token
        await prisma.magicToken.delete({ where: { token } });
        
        return res.redirect("http://localhost:3000/dashboard");
    } catch (error) {
        console.error("Signin post error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
};

export const logoutController = async (req: Request, res: Response) => {
    res.clearCookie("session");
    return res.status(200).json({ message: "Logged out successfully" });
};