const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: [ "jobseeker", "employer"], required: true },
    avatar: String,
    resume: String,
    //for employer
    companyName: String,
    companyDescription: String,
    companyLogo: String,
}, { timestamps: true });