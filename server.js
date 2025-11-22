import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB (use env var)
const MONGO_URL = process.env.MONGODB_URL;

let conn = null;
async function connectDB() {
  if (conn) return conn;
  if (!MONGO_URL) throw new Error('MONGO_URL environment variable is not set');

  conn = await mongoose.connect(MONGO_URL);
  console.log("MongoDB connected");
  return conn;
}
app.use("/" , (req, res, next) => {
  // simple health endpoint
  if (req.path === "/health") return res.json({ ok: true });
  next();
});

app.use("/", authRoutes);

// optional: simple root
app.get("/", (req, res) => res.send("Canteen backend is running"));

const PORT = process.env.PORT || 8000;

// Start server only after successful DB connection.
(async function start() {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
  } catch (err) {
    console.error('Failed to start server:', err.message || err);
    process.exit(1);
  }
})();
