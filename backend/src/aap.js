import express from "express";
import cors from "cors"
import cookieParser from "cookie-parser"
import { apiErrors } from "./utils/apiErrors.js";

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials:true    
}))

app.use(express.json({limit:"16kb"}))
app.use(express.urlencoded({extended:true ,limit:"16kb"}))
app.use(express.static("public"))
app.use(cookieParser())



// imporing routes

import userRouter from "./routes/userRouter.js";
import videoRouter from "./routes/videoRouter.js";
import commentRouter from "./routes/commentRouter.js";
import likeRouter from "./routes/likeRouter.js";
import playlistRouter from "./routes/playlistRouter.js";
import subscriptionRouter from "./routes/subscriptionRouter.js";


app.use("/api/v1/users",userRouter)
app.use("/api/v1/videos",videoRouter)
app.use("/api/v1/comments", commentRouter)
app.use("/api/v1/likes", likeRouter)
app.use("/api/v1/playlists", playlistRouter)
app.use("/api/v1/subscriptions", subscriptionRouter)

app.use((req, res, next) => next(new apiErrors(404, "API endpoint not found")));
app.use((error, req, res, next) => {
    const statusCode = error?.name === "JsonWebTokenError" || error?.name === "TokenExpiredError"
        ? 401
        : error?.name === "CastError" || error?.name === "ValidationError"
            ? 400
        : Number(error?.statusCode || error?.status || (error?.name === "MulterError" ? 400 : 500));

    if (statusCode >= 500) {
        const redactSensitiveText = (value) => String(value || "")
            .replace(/\b(password|token|secret|api[_-]?key|authorization|cookie)\b\s*[:=]\s*("[^"]*"|'[^']*'|[^\s,;]+)/gi, "$1=[REDACTED]")
            .replace(/\bBearer\s+[^\s,;]+/gi, "Bearer [REDACTED]")
            .replace(/\beyJ[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, "[REDACTED_TOKEN]")
            .replace(/(https?:\/\/)[^/@\s]+:[^/@\s]+@/gi, "$1[REDACTED]@");

        console.error("[server:error] Unexpected request failure", {
            name: redactSensitiveText(error?.name || "Error"),
            message: redactSensitiveText(error?.message || "Unknown error"),
            stack: redactSensitiveText(error?.stack || ""),
        });
    }

    res.status(statusCode).json({
        statusCode,
        data: null,
        message: error?.code === "LIMIT_FILE_SIZE"
            ? "File size must be 10 MB or less"
            : statusCode >= 500 ? "Internal server error" : (error.message || "Request failed"),
        success: false,
        errors: error.errors || [],
    });
});
export { app };
