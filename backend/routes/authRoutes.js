const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");
const { uploadAvatar } = require("../middleware/uploadMiddleware");

// Generate JWT
const generateToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// ─── POST /api/auth/register ──────────────────────────────────────────────────
router.post("/register", uploadAvatar, async (req, res) => {
    try {
        const { name, email, password, role, companyName, companyDescription } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({ message: "Please fill all required fields" });
        }

        if (!["jobseeker", "employer"].includes(role)) {
            return res.status(400).json({ message: "Invalid role" });
        }

        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(400).json({ message: "Email already registered" });
        }

        const userData = {
            name,
            email,
            password,
            role,
            avatar: req.file ? `/uploads/${req.file.filename}` : null,
        };

        if (role === "employer") {
            if (!companyName) return res.status(400).json({ message: "Company name is required for employers" });
            userData.companyName = companyName;
            userData.companyDescription = companyDescription || "";
        }

        const user = await User.create(userData);

        res.status(201).json({
            message: "Registration successful",
            token: generateToken(user._id),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                companyName: user.companyName || null,
            },
        });
    } catch (err) {
        console.error("Register error:", err);
        res.status(500).json({ message: "Server error during registration" });
    }
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        res.json({
            message: "Login successful",
            token: generateToken(user._id),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                companyName: user.companyName || null,
                companyDescription: user.companyDescription || null,
                companyLogo: user.companyLogo || null,
                resume: user.resume || null,
            },
        });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ message: "Server error during login" });
    }
});

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
router.get("/me", protect, async (req, res) => {
    try {
        res.json({ user: req.user });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;