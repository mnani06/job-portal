const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
        job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
        applicant: { type: mongoose.Schema.Types.ObjectId, ref: "applicant", required: true },
        resume: { type: String },
        status: {
            type: String,
            enum: ["Active", "In Review", "Rejected", "Accepted" ],
            default: "Applied",
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);