import prisma from "../prismaClient.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { generateAccessToken, generateRefreshToken } from "../utils/tokenUtils.js";
import { setCookie } from "../utils/cookieUtils.js";

// const ACCESS_TOKEN_EXPIRE = "15m";
// const REFRESH_TOKEN_EXPIRE_DAYS = 7;
export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ error: "User already exists" });
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashed },
    });
    res.status(201).json({ message: "User created", user: { id: user.id, email: user.email } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};


//production ready login with cookies storage
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    //  Compare hashed password
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    // Generate tokens
    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    // Store refresh token in DB
    await prisma.refreshToken.create({
      data: { token: refreshToken, userId: user.id },
    });

    // Send refresh as HttpOnly cookie, access in body
    setCookie(res, "refreshToken", refreshToken);
    res.json({ accessToken, user: { id: user.id, email: user.email } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


export const refreshAccessToken = async (req, res) => {
  const oldToken = req.cookies.refreshToken;
  if (!oldToken) return res.status(401).json({ message: "No token" });

  try {
    const decoded = jwt.verify(oldToken, process.env.REFRESH_TOKEN_SECRET);
    const stored = await prisma.refreshToken.findUnique({
      where: { token: oldToken },
    });
    if (!stored) throw new Error("Invalid refresh token");
    await prisma.refreshToken.delete({ where: { token: oldToken } });
    const newAccessToken = generateAccessToken(decoded.userId);
    const newRefreshToken = generateRefreshToken(decoded.userId);
    await prisma.refreshToken.create({
      data: { token: newRefreshToken, userId: decoded.userId },
    });
    setCookie(res, "refreshToken", newRefreshToken);
    res.json({ accessToken: newAccessToken });
  } catch (err) {
    console.log(err);
    return res.status(403).json({ message: "Invalid or expired refresh token" });
  }
};


export const logout = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ error: "No refresh token" });

  try {
    await prisma.refreshToken.delete({ where: { token: refreshToken } });
    res.json({ message: "Logged out successfully" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};
