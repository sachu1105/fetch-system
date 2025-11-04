// src/index.js

import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import prisma from "./prismaClient.js";
import taskRoutes from "./routes/taskRoutes.js";

dotenv.config();
const app = express();

app.use(express.json());
app.use(cookieParser());
app.use("/api", taskRoutes);

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await prisma.$connect(); // ✅ ensure DB connection first
    console.log("✅ Connected to database");

    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  } catch (error) {
    console.error("❌ Database connection failed:", error);
    process.exit(1);
  }
}

startServer();
