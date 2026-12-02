import express from "express";
import cors from "cors";
import path from "path";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import healthCheckRoutes from "./routes/healthCheck.routes.js";
import officerRoutes from "./routes/officer.routes.js";
import blogRoutes from "./routes/blog.routes.js";
import userRoutes from "./routes/user.routes.js";
import schemeRoutes from "./routes/scheme.routes.js";
import galleryRoutes from "./routes/gallery.routes.js";
import fileRoutes from "./routes/file.routes.js";
import userRouter from "./routes/auth.routes.js";
import applicationRouter from "./routes/application.routes.js";
import { ApiError } from "./utils/ApiError.js";

const app = express();

// Trust the first reverse proxy (Nginx / Cloudflare / Caddy on VPS)
app.set("trust proxy", 1);
app.disable("x-powered-by");

// Security headers (crossOriginResourcePolicy allows Vercel frontend to render backend images/PDFs)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
  })
);

// Build allowed CORS origins from environment + known production domains
const envOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

if (process.env.FRONTEND_URL) {
  envOrigins.push(process.env.FRONTEND_URL.trim().replace(/\/+$/, ""));
}

const defaultOrigins = [
  "https://grampanchayatuntawad.com",
  "https://www.grampanchayatuntawad.com",
  "https://www.api.grampanchayatuntawad.com",
  "https://api.grampanchayatuntawad.com",
];

if (process.env.NODE_ENV !== "production") {
  defaultOrigins.push("http://localhost:8080", "http://localhost:5173");
}

const allowedOrigins = new Set([...defaultOrigins, ...envOrigins]);
const allowVercelPreviews = process.env.CORS_ALLOW_VERCEL_PREVIEWS === "true";

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }
      const normalized = origin.replace(/\/+$/, "");
      if (allowedOrigins.has(normalized)) {
        return callback(null, true);
      }
      if (allowVercelPreviews && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalized)) {
        return callback(null, true);
      }
      return callback(new ApiError(403, `CORS blocked origin: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["set-cookie", "X-New-Access-Token"],
  })
);

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX || 300),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests, please try again later." },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX || 20),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many authentication attempts, please try again later." },
});

app.use("/api", apiLimiter);
app.use("/api/users/login", authLimiter);
app.use("/api/users/register", authLimiter);
app.use("/api/users/refresh-token", authLimiter);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

// Serve ONLY public website media (gallery & schemes), never private uploads/certificates/temp
const staticOptions = { dotfiles: "deny", index: false };
app.use("/uploads/gallery", express.static(path.resolve(process.cwd(), "public", "uploads", "gallery"), staticOptions));
app.use("/uploads/schemes", express.static(path.resolve(process.cwd(), "public", "uploads", "schemes"), staticOptions));

// Routes
app.use("/api", healthCheckRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/users", userRouter);
app.use("/api/applications", applicationRouter);
app.use("/api/officers", officerRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/admin/users", userRoutes);
app.use("/api/schemes", schemeRoutes);
app.use("/api/gallery", galleryRoutes);

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Global error handler (returns clean JSON without leaking stack traces in production)
app.use((err, req, res, _next) => {
  const statusCode = err?.statusCode || err?.status || 500;
  const isProd = process.env.NODE_ENV === "production";

  if (statusCode >= 500) {
    console.error("Unhandled server error:", err);
  }

  res.status(statusCode).json({
    success: false,
    message: err?.message || "Internal server error",
    ...(err?.errors?.length ? { errors: err.errors } : {}),
    ...(!isProd && err?.stack ? { stack: err.stack } : {}),
  });
});

export default app;
