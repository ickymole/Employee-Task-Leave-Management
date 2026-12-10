
const errorMiddleware = (err, req, res, next) => {
    console.error("Unhandled Error:", err);

    if (res.headersSent) {
        return next(err);
    }

    const requestedStatus = Number(err.statusCode || err.status);

    const statusCode =
        requestedStatus >= 400 && requestedStatus < 600
            ? requestedStatus
            : 500;

    const message =
        statusCode < 500
            ? err.message || "Request failed"
            : "Internal server error";

    return res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = errorMiddleware;
