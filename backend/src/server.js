
import dns from "node:dns";

// Work around Windows Node.js SRV DNS resolution issue
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import app from "./app.js";

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("MONGODB_URI is missing. Check backend/.env");
  process.exit(1);
}

try {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TrustHire API listening on port ${PORT}`);
  });
} catch (error) {
  console.error("Failed to start API:", error);
  process.exit(1);
}
