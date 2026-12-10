
const express = require("express");

const {
    registerUser,
    loginUser
} = require("../controllers/authController");

const { rateLimit } = require("express-rate-limit");

const router = express.Router();

// Limit login attempts to 5 per 15 minutes per IP
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    }
});

// Registration API
router.post("/register", registerUser);

// Login API with rate limiting
router.post("/login", loginLimiter, loginUser);

module.exports = router;
