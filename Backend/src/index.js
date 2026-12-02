import app from "./app.js";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./db/index.js";

dotenv.config({
  path: "./.env",
});

const PORT = process.env.PORT || 8000;
const HOST = process.env.HOST || "0.0.0.0";

let server;

connectDB()
  .then(() => {
    server = app.listen(PORT, HOST, () => {
      console.log(`Server running on ${HOST}:${PORT} with MongoDB connected`);
    });
  })
  .catch(() => {
    console.error("MongoDB connection error");
    process.exit(1);
  });

const gracefulShutdown = async (signal) => {
  console.log(`${signal} received. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
