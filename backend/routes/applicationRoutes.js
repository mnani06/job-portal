const express = require("express");
const router = express.Router();
const Application = require("../models/Application");
const Job = require("../models/Job");
const SavedJob = require("../models/SavedJob");
const Analytics = require("../models/Analytics");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const { uploadResume } = require("../middleware/uploadMiddleware");

// ─── POST /api/applications/:jobId ───────────────────────────────────────────
// Job seeker — apply to a job
router.post("/:jobId", protect, authorizeRoles("jobseeker"), (req, res) => {
    uploadResume(req, res, async (err) => {
        if (err) return res.status(400).json({ message: err.message });

        try {
            const job = await Job.findById(req.params.jobId);
            if (!job) return res.status(404).json({ message: "Job not found" });
            if (job.isClosed) return res.status(400).json({ message: "This job is no longer accepting applications" });

            // Prevent duplicate application
            const existing = await Application.findOne({
                job: req.params.jobId,
                applicant: req.user._id,
            });
            if (existing) return res.status(400).json({ message: "You have already applied for this job" });

            // Use uploaded resume or fallback to profile resume
            const resumePath = req.file
                ? `/uploads/${req.file.filename}`
                : req.user.resume;

            if (!resumePath) {
                return res.status(400).json({ message: "Please upload a resume to apply" });
            }

            const application = await Application.create({
                job: req.params.jobId,
                applicant: req.user._id,
                resume: resumePath,
            });

            // Update analytics for the employer
            await Analytics.findOneAndUpdate(
                { employer: job.company },
                { $inc: { totalApplicationsRecieved: 1 } },
                { upsert: true }
            );

            res.status(201).json({ message: "Application submitted successfully", application });
        } catch (error) {
            console.error("Apply error:", error);
            res.status(500).json({ message: "Server error" });
        }
    });
});

// ─── GET /api/applications/my-applications ────────────────────────────────────
// Job seeker — get their own applications
router.get("/my-applications", protect, authorizeRoles("jobseeker"), async (req, res) => {
    try {
        const applications = await Application.find({ applicant: req.user._id })
            .populate("job", "title location type company salaryMin salaryMax isClosed")
            .populate({ path: "job", populate: { path: "company", select: "companyName companyLogo" } })
            .sort({ createdAt: -1 });

        res.json({ applications });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// ─── GET /api/applications/job/:jobId ─────────────────────────────────────────
// Employer — get all applicants for a specific job
router.get("/job/:jobId", protect, authorizeRoles("employer"), async (req, res) => {
    try {
        const job = await Job.findById(req.params.jobId);
        if (!job) return res.status(404).json({ message: "Job not found" });

        if (job.company.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        const applications = await Application.find({ job: req.params.jobId })
            .populate("applicant", "name email avatar resume")
            .sort({ createdAt: -1 });

        res.json({ applications });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// ─── PUT /api/applications/:id/status ─────────────────────────────────────────
// Employer — update application status
router.put("/:id/status", protect, authorizeRoles("employer"), async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ["Applied", "In Review", "Rejected", "Accepted"];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid status value" });
        }

        const application = await Application.findById(req.params.id).populate("job");
        if (!application) return res.status(404).json({ message: "Application not found" });

        if (application.job.company.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        // If accepting, update analytics hired count
        if (status === "Accepted" && application.status !== "Accepted") {
            await Analytics.findOneAndUpdate(
                { employer: req.user._id },
                { $inc: { totalHired: 1 } },
                { upsert: true }
            );
        }

        application.status = status;
        await application.save();

        res.json({ message: "Application status updated", application });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// ─── POST /api/applications/saved/:jobId ──────────────────────────────────────
// Job seeker — save a job
router.post("/saved/:jobId", protect, authorizeRoles("jobseeker"), async (req, res) => {
    try {
        const existing = await SavedJob.findOne({
            jobseeker: req.user._id,
            job: req.params.jobId,
        });
        if (existing) return res.status(400).json({ message: "Job already saved" });

        const saved = await SavedJob.create({
            jobseeker: req.user._id,
            job: req.params.jobId,
        });

        res.status(201).json({ message: "Job saved", saved });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// ─── DELETE /api/applications/saved/:jobId ────────────────────────────────────
// Job seeker — unsave a job
router.delete("/saved/:jobId", protect, authorizeRoles("jobseeker"), async (req, res) => {
    try {
        await SavedJob.findOneAndDelete({
            jobseeker: req.user._id,
            job: req.params.jobId,
        });
        res.json({ message: "Job removed from saved" });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// ─── GET /api/applications/saved ─────────────────────────────────────────────
// Job seeker — get all saved jobs
router.get("/saved", protect, authorizeRoles("jobseeker"), async (req, res) => {
    try {
        const savedJobs = await SavedJob.find({ jobseeker: req.user._id })
            .populate({
                path: "job",
                populate: { path: "company", select: "companyName companyLogo" },
            })
            .sort({ createdAt: -1 });

        res.json({ savedJobs });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// ─── GET /api/applications/analytics ─────────────────────────────────────────
// Employer — get their analytics
router.get("/analytics", protect, authorizeRoles("employer"), async (req, res) => {
    try {
        const analytics = await Analytics.findOne({ employer: req.user._id });
        res.json({ analytics: analytics || { totalJobsPosted: 0, totalApplicationsRecieved: 0, totalHired: 0 } });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;