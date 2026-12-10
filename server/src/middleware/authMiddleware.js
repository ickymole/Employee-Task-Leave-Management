
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Employee = require("../models/Employee");
const handleError = require("../utils/handleError");

const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Authentication token required."
            });
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token."
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded.sub || !decoded.role) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token."
            });
        }

        // Fetch current user and role from database
        const user = await User.findById(decoded.sub).select("_id role");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found."
            });
        }

        // Verify Employee profile and account status
        if (user.role === "Employee") {
            const employee = await Employee.findOne({
                user: user._id
            }).select("status");

            if (!employee) {
                return res.status(403).json({
                    success: false,
                    message: "Employee profile not found. Access denied."
                });
            }

            if (employee.status !== "Active") {
                return res.status(403).json({
                    success: false,
                    message: "Your employee account is inactive. Access denied."
                });
            }
        }

        // Use current database role, not JWT role
        req.user = {
            id: user._id.toString(),
            role: user.role
        };

        return next();

    } catch (error) {
        if (error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError" ||
            error.name === "NotBeforeError") {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired authentication token."
            });
        }

       return handleError(res, error);
    }
};

module.exports = protect;
