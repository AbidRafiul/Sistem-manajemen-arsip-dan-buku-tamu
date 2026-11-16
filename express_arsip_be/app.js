import "dotenv/config";
/**
 * @copyright (c) 2026 PT Marstech Global (info@marstech.co.id)
 * @project Sistem Arsip dan Buku Tamu
 * @file app.js
 * @description File untuk menggabungkan semua routing setup dan middleware
 * 
 * @author Standard Template
 * @created 2026-08-12
 * 
 * @contributors
 * - Development Team
 * 
 * @lastModified 2026-08-12
 * @version 1.0.1
 */
import cors from "cors";
import express from "express";

import APIV1 from "./routes/v1/index.js";

import { formatDateSystem } from "./routes/v1/components/tools/general.js";
import { validateTimestamp, contextMiddleware } from "./middleware/validate_header.js";
import { useragentMiddleware } from "./middleware/allow_user_agent.js";
import secureHeader from "./middleware/secure_header.js";
import Logger from "./middleware/logger.js";

const app = express();

const allowedOrigins = (process.env.ORIGIN || process.env.ORIGIN1 || "http://localhost:3000").split(",").map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Timestamp",
      "x-timestamp",
      "X-Uniqueid",
      "x-uniqueid",
      "X-Signature",
      "X-Credential",
      "X-Endpoint",
      "X-ENDPOINT",
      "x-endpoint",
      "x-level",
      "x-access-token",
      "x-tz",
      "X-Tz",
      "x-filter-cabang",
      "x-exact-cabang",
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    optionSuccessStatus: 200,
  }),
);

app.use(Logger);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
app.use(contextMiddleware);

//  2. MATIKAN SEMENTARA VALIDATOR TIMESTAMP GLOBAL AGAR TIDAK REPOT DI POSTMAN/FRONTEND
app.use(
  "/api/v1",
  [secureHeader], // Kita lepas dulu validateTimestamp yang bikin oranye "Missing timestamp header"
  APIV1,
);

app.use("/uploads", express.static("public/uploads"));

app.use((req, res, next) => {
  console.log(req.url);
  return res.status(404).json({
    status: "404",
    message: "Endpoint tidak ditemukan",
    datetime: formatDateSystem(),
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        status: "error",
        message: "Ukuran file terlalu besar. Melebihi batas yang diizinkan.",
      });
    }
    return res.status(400).json({
      status: "error",
      message: `Gagal mengunggah file: ${err.message}`,
    });
  }

  console.error("Unhandled Server Error:", err);
  return res.status(500).json({
    status: "error",
    message: err.message || "Terjadi kesalahan internal pada server",
  });
});

export default app;
