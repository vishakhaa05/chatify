import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";

import path from "path";
import mongoose from "mongoose";

import { connectDB } from "./lib/db.js";

import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";
import { app, corsOptions, server } from "./lib/socket.js";

dotenv.config();

const PORT = process.env.PORT || 5001;
const __dirname = path.resolve();

app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());
app.use(cors(corsOptions));

app.use("/api", (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: "Database not connected. Check your MONGODB_URI and MongoDB Atlas IP whitelist.",
    });
  }
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
  });
}

const ensureDBConnection = async () => {
  if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) return;
  const connected = await connectDB();
  if (!connected) {
    setTimeout(ensureDBConnection, 10000);
  }
};

server.listen(PORT, () => {
  console.log("server is running on PORT:" + PORT);
  ensureDBConnection();
});
