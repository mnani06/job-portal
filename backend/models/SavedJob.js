const mongoose = require("mongoose");
import SavedJobs from './../../frontend/job-portal/src/pages/JobSeeker/SavedJobs';

const savedJobSchema = new mongoose.Schema(
    {
        jobseeker: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    },
    { timestamps : true }
);

module.exports = mongoose.model("SavedJob", savedJobSchema);