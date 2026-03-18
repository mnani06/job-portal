const express = require("express");
const router = express.Router();
const Job = require("../models/Job");
const Analytics = require("../models/Analytics");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// ─── GET /api/jobs ────────────────────────────────────────────────────────────
// Public — search + filter jobs
router.get("/", async (req, res) => {
    try {
        const { search, location, category, type, salaryMin, salaryMax, page = 1, limit = 10 } = req.query;

        const query = { isClosed: false };

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
            ];
        }
        if (location) query.location = { $regex: location, $options: "i" };
        if (category) query.category = category;
        if (type) query.type = type;
        if (salaryMin) query.salaryMin = { $gte: Number(salaryMin) };
        if (salaryMax) query.salaryMax = { $lte: Number(salaryMax) };

        const skip = (Number(page) - 1) * Number(limit);
        const total = await Job.countDocuments(query);
        const jobs = await Job.find(query)
            .populate("company", "name companyName companyLogo")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit));

        res.json({
            jobs,
            total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
        });
    } catch (err) {
        console.error("Get jobs error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// ─── GET /api/jobs/:id ────────────────────────────────────────────────────────
// Public — single job details
router.get("/:id", async (req, res) => {
    try {
        const job = await Job.findById(req.params.id).populate(
            "company",
            "name companyName companyLogo companyDescription"
        );
        if (!job) return res.status(404).json({ message: "Job not found" });
        res.json({ job });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// ─── GET /api/jobs/employer/my-jobs ──────────────────────────────────────────
// Employer only — get their own job listings
router.get("/employer/my-jobs", protect, authorizeRoles("employer"), async (req, res) => {
    try {
        const jobs = await Job.find({ company: req.user._id }).sort({ createdAt: -1 });
        res.json({ jobs });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// ─── POST /api/jobs ───────────────────────────────────────────────────────────
// Employer only — create a job
router.post("/", protect, authorizeRoles("employer"), async (req, res) => {
    try {
        const { title, description, requirements, location, category, type, salaryMin, salaryMax } = req.body;

        if (!title || !description || !requirements || !type) {
            return res.status(400).json({ message: "Title, description, requirements and type are required" });
        }

        const job = await Job.create({
            title,
            description,
            requirements,
            location,
            category,
            type,
            salaryMin,
            salaryMax,
            company: req.user._id,
        });

        // Update analytics
        await Analytics.findOneAndUpdate(
            { employer: req.user._id },
            { $inc: { totalJobsPosted: 1 } },
            { upsert: true }
        );

        res.status(201).json({ message: "Job posted successfully", job });
    } catch (err) {
        console.error("Create job error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// ─── PUT /api/jobs/:id ────────────────────────────────────────────────────────
// Employer only — update own job
router.put("/:id", protect, authorizeRoles("employer"), async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ message: "Job not found" });

        if (job.company.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to edit this job" });
        }

        const allowedFields = ["title", "description", "requirements", "location", "category", "type", "salaryMin", "salaryMax", "isClosed"];
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) job[field] = req.body[field];
        });

        await job.save();
        res.json({ message: "Job updated", job });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// ─── DELETE /api/jobs/:id ─────────────────────────────────────────────────────
// Employer only — delete own job
router.delete("/:id", protect, authorizeRoles("employer"), async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ message: "Job not found" });

        if (job.company.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to delete this job" });
        }

        await job.deleteOne();
        res.json({ message: "Job deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;