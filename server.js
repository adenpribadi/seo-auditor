import express from "express";
import bodyParser from "body-parser";
import { runAudit } from "./audit.js";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// 📁 Pastikan folder reports tersedia
const reportsDir = path.join(__dirname, "reports");
if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir, { recursive: true });

// 🧩 Middleware
app.use(bodyParser.json());
app.use("/reports", express.static(reportsDir)); // agar bisa akses screenshot via /reports/...

// 🖥️ Setup EJS view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// 🏠 Halaman utama
app.get("/", (req, res) => {
  res.render("index");
});

// 🔍 Endpoint Audit
app.get("/audit", async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: "Missing ?url parameter" });

  console.log("▶️ Running audit for:", url);

  try {
    const result = await runAudit(url);
    console.log("✅ Audit success for:", url);

    // konversi path lokal ke URL publik
    const desktopWebPath = "/reports/" + path.basename(result.screenshots.desktopPath);
    const mobileWebPath = "/reports/" + path.basename(result.screenshots.mobilePath);

    res.json({
      id: result.id,
      url: result.url,
      onpage: result.onpage,
      lighthouseMobile: result.lighthouseMobile,
      screenshots: {
        desktop: desktopWebPath,
        mobile: mobileWebPath,
      },
      serpRank: result.serpRank || null,
      keywords: result.keywords || [],
      security: result.security || {},
    });
  } catch (err) {
    console.error("❌ Audit error:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
});

// 🚀 Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server listening on http://localhost:${PORT}`));
