import express from "express";
import authRoutes from "./routes/auth.js"; // ✅ must include .js for ESM

const app = express();

app.use(express.json());
app.use(authRoutes);

export default app;
