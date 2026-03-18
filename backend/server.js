require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require('path');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require("./routes/userRoutes");
const jobRoutes = require("./routes/jobRoutes");
const applicationRoutes = require("./routes/applicationRoutes");

const app = express();

//Middleware to handle CORS
app.use(
    cors({
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE"],
        allowedHeaders: ['Content-Type', "Authorization"],
    })
);

//connect database
connectDB();

//Middleware
app.use(express.json());

//Routes
app.use("/api/auth", authRoutes );
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);

//serve uploads folder
app.use("/uploads", express.static(path.join(__dirname, "uploads"), {}));

// // ─── Health check ─────────────────────────────────────────────────────────────
// app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// // ─── Global error handler ─────────────────────────────────────────────────────
// app.use((err, req, res, next) => {
//     console.error(err.stack);
//     res.status(err.status || 500).json({ message: err.message || "Internal server error" });
// });

//Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));