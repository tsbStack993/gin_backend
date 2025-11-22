import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

const router = express.Router();

// Signup
router.post("/signup", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ success:false, message: "Missing username or password" });

    const existing = await User.findOne({ username });
    if (existing) return res.status(409).json({ success:false, message: "User already exists" });

    const hashed = password; //for simple
    const user = new User({ username, password: hashed });
    await user.save();

    return res.status(201).json({ success:true, message: "User created" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success:false, message: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ success:false, message: "Missing username or password" });

    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ success:false, message: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ success:false, message: "Incorrect password" });

    return res.status(200).json({ success:true, message: "Login successful" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success:false, message: err.message });
  }
});

export default router;
