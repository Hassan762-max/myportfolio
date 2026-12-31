import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/haldoren";

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "haldoren-server" });
});

// Portfolio case data (source of truth can move to Mongo later)
app.get("/api/cases", (_req, res) => {
  res.json([
    {
      id: "vell-lookbook",
      title: "VELL LOOKBOOK",
      studio: "STUDIO VELL",
      category: "E-COMMERCE",
      year: 2026,
      key: "// vell lookbook",
      description:
        "— a runway lookbook where every look steps forward on scroll and the cart follows along.",
    },
    {
      id: "vasari-shelf",
      title: "VASARI SHELF",
      studio: "VASARI ARCHIVE",
      category: "PORTFOLIO",
      year: 2026,
      key: "// vasari shelf",
      description:
        "— a director’s archive told as a shelf of tapes: pull one out and its story plays.",
    },
    {
      id: "mina-portrait",
      title: "MINA PORTRAIT",
      studio: "MINA 3D",
      category: "PERSONAL SITE",
      year: 2025,
      key: "// mina portrait",
      description:
        "— a 3D creator’s homepage where the portrait follows your cursor and pulls faces.",
    },
  ]);
});

async function start() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 2000 });
    console.log("MongoDB connected");
  } catch (err) {
    console.warn("MongoDB not connected (running without DB):", err.message);
  }

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

start();
