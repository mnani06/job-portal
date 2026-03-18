const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const { uploadAvatar, uploadResume, uploadLogo } = require("../middleware/uploadMiddleware");

// ─── PUT /api/users/profile ───────────────────────────────────────────────────
// Update name, companyName, companyDescription (text fields only)
router.put("/profile", protect, async (req, res) => {
    try {
        const { name, companyName, companyDescription } = req.body;
        const updates = {};

        if (name) updates.name = name;
        if (req.user.role === "employer") {
            if (companyName) updates.companyName = companyName;
            if (companyDescription !== undefined) updates.companyDescription = companyDescription;
        }

        const updated = await User.findByIdAndUpdate(req.user._id, updates, {
            new: true,
            runValidators: true,
        }).select("-password");

        res.json({ message: "Profile updated", user: updated });
    } catch (err) {
        console.error("Update profile error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// ─── PUT /api/users/avatar ────────────────────────────────────────────────────
router.put("/avatar", protect, (req, res) => {
    uploadAvatar(req, res, async (err) => {
        if (err) return res.status(400).json({ message: err.message });
        if (!req.file) return res.status(400).json({ message: "No file uploaded" });

        const updated = await User.findByIdAndUpdate(
            req.user._id,
            { avatar: `/uploads/${req.file.filename}` },
            { new: true }
        ).select("-password");

        res.json({ message: "Avatar updated", user: updated });
    });
});

// ─── PUT /api/users/resume ────────────────────────────────────────────────────
// Job seekers only
router.put("/resume", protect, authorizeRoles("jobseeker"), (req, res) => {
    uploadResume(req, res, async (err) => {
        if (err) return res.status(400).json({ message: err.message });
        if (!req.file) return res.status(400).json({ message: "No file uploaded" });

        const updated = await User.findByIdAndUpdate(
            req.user._id,
            { resume: `/uploads/${req.file.filename}` },
            { new: true }
        ).select("-password");

        res.json({ message: "Resume uploaded", user: updated });
    });
});

// ─── PUT /api/users/company-logo ─────────────────────────────────────────────
// Employers only
router.put("/company-logo", protect, authorizeRoles("employer"), (req, res) => {
    uploadLogo(req, res, async (err) => {
        if (err) return res.status(400).json({ message: err.message });
        if (!req.file) return res.status(400).json({ message: "No file uploaded" });

        const updated = await User.findByIdAndUpdate(
            req.user._id,
            { companyLogo: `/uploads/${req.file.filename}` },
            { new: true }
        ).select("-password");

        res.json({ message: "Company logo updated", user: updated });
    });
});

module.exports = router;