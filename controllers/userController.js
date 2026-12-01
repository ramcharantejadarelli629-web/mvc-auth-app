import mongoose from "mongoose";
import User from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { isDbConnected, memoryUsers } from "../config/memoryStore.js";

const JWT_SECRET = process.env.JWT_SECRET || "mvc_auth_demo_jwt_secret";

const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (isDbConnected()) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = await User.create({
        username,
        email,
        password: hashedPassword,
      });
      return res
        .status(201)
        .json({ message: "User registered successfully", data: newUser });
    }

    const existingUser = memoryUsers.find((u) => u.email === email);
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      _id: new mongoose.Types.ObjectId().toString(),
      username,
      email,
      password: hashedPassword,
    };
    memoryUsers.push(newUser);
    res
      .status(201)
      .json({ message: "User registered successfully", data: newUser });
  } catch (err) {
    res.status(500).json({ message: "Failed to register user" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(401).json({ message: "All fields are required" });
    }
    const user = isDbConnected()
      ? await User.findOne({ email })
      : memoryUsers.find((u) => u.email === email);
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, {
      expiresIn: "1h",
    });
    res
      .status(200)
      .json({ message: "User logged in successfully", data: token });
  } catch (err) {
    res.status(500).json({ message: "Failed to login user" });
  }
};

export { registerUser, loginUser };
