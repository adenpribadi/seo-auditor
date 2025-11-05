import axios from "axios";
import * as cheerio from "cheerio";
import lighthouse from "lighthouse";
import chromeLauncher from "chrome-launcher";
import puppeteer from "puppeteer";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";
import path from "path";
import xml2js from "xml2js"; // 🆕 Sitemap/SERP helper
import "dotenv/config";

// 🚀 Jalankan Chrome secara efisien
async function launchChrome() {
  const chromePath = puppeteer.executablePath();
  process.env.CHROME_PATH = chromePath;
  return await chromeLauncher.launch({
    chromePath,
    chromeFlags: [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--single-process",
      "--no-zygote",
      "--disable-background-networking",
      "--disable-extensions",
      "--mute-audio",
    ],
  });
}

// ⚙️ Jalankan Lighthouse
async function runLighthouse(url) {
  const chrome = await launchChrome();
  const config = {
    extends: "lighthouse:default",
    settings: {
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
      formFactor: "mobile",
      screenEmulation: {
        mobile: true,
        width: 360,
        height: 640,
        deviceScaleFactor: 2.625,
        disabled: false,
      },
    },
  };

  let result;
  try {
    result = await lighthouse(url, { port: chrome.port, output: "json", logLevel: "error" }, config);
  } catch (err) {
    console.error("⚠️ Lighthouse error:", err.message);
    result = { lhr: { categories: { performance: { score: 0 } } } };
  }

  await chrome.kill();
  return result.lhr;
}

// 📄 Ambil HTML dan analisis meta tags
async function fetchHtml(url) {
  try {
    const resp = await axios.get(url, { timeout: 20000 });
    return resp.data;
  } catch (err) {
    console.error("⚠️ Fetch error:", err.message);
    return "<html></html>";
  }
}

// 🔍 Analisis struktur halaman
function analyzeOnPage(html) {
  const $ = cheerio.load(html);
  const title = $("title").text() || "-";
  const metaDesc = $('meta[name="description"]').attr("content") || "-";
  const h1s = $("h1").toArray().map((el) => $(el).text().trim());
  const images = $("img").toArray().map((img) => ({
    src: $(img).attr("src"),
    alt: $(img).attr("alt") || null,
  }));
  const hasCanonical = !!$('link[rel="canonical"]').attr("href");
  const lang = $("html").attr("lang") || null;

  return { title, metaDesc, h1s, images, hasCanonical, lang };
}

// 📸 Ambil screenshot desktop & mobile
async function takeScreenshots(url, id) {
  const reportDir = path.join("reports", id);
  if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true });

  const browser = await puppeteer.launch({
    headless: "new",
    args: [
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--single-process",
      "--no-zygote",
      "--mute-audio",
    ],
  });

  const page = await browser.newPage();
  await page.setDefaultNavigationTimeout(60000);
  await page.setViewport({ width: 1366, height: 768 });

  console.log("🖥️ Taking desktop screenshot...");
  await page.goto(url, { waitUntil: "domcontentloaded" });
  const desktopPath = path.join(reportDir, "desktop.jpg");
  await page.screenshot({ path: desktopPath, fullPage: false, type: "jpeg", quality: 80 });

  console.log("📱 Taking mobile screenshot...");
  await page.setUserAgent(
    "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1"
  );
  await page.setViewport({ width: 375, height: 812, isMobile: true, deviceScaleFactor: 3 });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  const mobilePath = path.join(reportDir, "mobile.jpg");
  await page.screenshot({ path: mobilePath, fullPage: false, type: "jpeg", quality: 80 });

  await browser.close();

  return {
    desktopPath,
    mobilePath,
  };
}

// 🧩 Ekstrak detail audit dari setiap kategori
function extractCategoryDetails(lhr, categoryKey) {
  const category = lhr.categories[categoryKey];
  if (!category) return [];

  return Object.entries(lhr.audits)
    .filter(([id, audit]) => audit && audit.score !== null && audit.score !== undefined && category.auditRefs?.some(ref => ref.id === id))
    .map(([id, audit]) => ({
      id,
      title: audit.title,
      description: audit.description || "",
      score: audit.score,
      displayValue: audit.displayValue || "-",
    }));
}

//
// 🆕 SERP Rank Checker (Google Results)
//
async function getSerpRank(domain, query) {
  try {
    console.log(`🔎 Checking SERP rank via SerpAPI untuk: "${query}"`);

    const response = await axios.get("https://serpapi.com/search", {
      params: {
        engine: "google",
        q: query,
        hl: "id",
        num: 10,
        api_key: process.env.SERPAPI_KEY
      }
    });

    const results = response.data.organic_results || [];
    const cleanDomain = domain.replace(/^https?:\/\//, "").replace(/^www\./, "");

    for (let i = 0; i < results.length; i++) {
      const link = results[i].link || "";
      if (link.includes(cleanDomain)) {
        console.log(`✅ ${domain} ditemukan di posisi ${i + 1}`);
        return `Posisi ${i + 1} untuk keyword: '${query}'`;
      }
    }

    console.log(`❌ ${domain} tidak ditemukan di 10 besar`);
    return `Tidak ditemukan di 10 besar untuk keyword: '${query}'`;

  } catch (err) {
    console.error("⚠️ SERP check failed:", err.response?.data || err.message);
    return "Tidak dapat memeriksa peringkat (API Error)";
  }
}

// 🧠 Keyword Finder - Bahasa Indonesia Friendly
function extractKeywords(text) {
  // Ambil semua kata minimal 4 huruf
  const words = text.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];

  // Stopword dasar Bahasa Indonesia + Inggris umum
  const stopwords = new Set([
    "kita", "mereka", "saya", "sebuah",
    "yang", "untuk", "dengan", "dari", "pada", "dalam", "adalah", "dan", "atau", "kami", "anda", "sudah", "tidak",
    "akan", "bisa", "karena", "sebagai", "ini", "itu", "oleh", "juga", "agar", "dapat", "saat", "lebih", "tanpa",
    "dengan", "dalam", "ke", "di", "https", "www", "com", "html", "meta", "body", "head",
    "the", "for", "this", "that", "your", "have", "from", "will", "can", "are", "was", "were", "has", "had",
     // Tambahkan kata teknis HTML/CSS
    "html","class","elementor","widget","menu","container","style","color","padding",
    "margin","width","height","size","data","content","block","text","left","right","top","bottom"

  ]);

  // Filter kata yang bukan stopword
  const filtered = words.filter(w => !stopwords.has(w));

  // Hitung frekuensi kemunculan
  const freq = {};
  filtered.forEach(w => freq[w] = (freq[w] || 0) + 1);

  // Urutkan berdasarkan frekuensi tertinggi
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word]) => word);
}


//
// 🆕 Security Audit (HTTP Headers)
//
async function auditSecurity(url) {
  try {
    const resp = await axios.get(url, { maxRedirects: 10, validateStatus: null });
    const headers = resp.headers || {};
    // console.log("🔒 Security Headers:", headers);
    return {
      statusCode: resp.status,
      hsts: !!headers["strict-transport-security"],
      xssProtection: !!headers["x-xss-protection"],
      contentSecurity: !!headers["content-security-policy"],
      frameOptions: !!headers["x-frame-options"],
      referrerPolicy: !!headers["referrer-policy"],
      redirectCount: resp.request?._redirectable?._redirectCount || 0,
    };
  } catch (err) {
    console.error("⚠️ Security audit error:", err.message);
    return { error: err.message };
  }
}

// 🚀 Jalankan seluruh audit
export async function runAudit(url) {
  const id = uuidv4();
  console.log(`🚀 Starting audit for ${url}`);

  const html = await fetchHtml(url);
  const onpage = analyzeOnPage(html);

  console.log("⚙️ Running Lighthouse...");
  const lhr = await runLighthouse(url);

  console.log("📸 Capturing screenshots...");
  const screenshots = await takeScreenshots(url, id);

  console.log("🧠 Extracting keywords...");
  const $ = cheerio.load(html);
  // Hapus script dan style agar tidak ikut dibaca
  $("script, style, noscript").remove();
  const cleanText = $("body").text();
  const keywords = extractKeywords(cleanText);

  console.log("🛡️ Running security audit...");
  const security = await auditSecurity(url);

  // 🔍 SERP rank contoh query default
  console.log("🔎 Checking SERP rank...");
  const serpRank = await getSerpRank(new URL(url).hostname, onpage.title);

  // 🔍 Detail Performance metrics
  const perf = lhr.audits;
  const perfDetails = {
    fcp: perf["first-contentful-paint"]?.displayValue || "-",
    lcp: perf["largest-contentful-paint"]?.displayValue || "-",
    si: perf["speed-index"]?.displayValue || "-",
    tti: perf["interactive"]?.displayValue || "-",
    tbt: perf["total-blocking-time"]?.displayValue || "-",
    cls: perf["cumulative-layout-shift"]?.displayValue || "-",
  };

  const performanceDetails = extractCategoryDetails(lhr, "performance");
  const accessibilityDetails = extractCategoryDetails(lhr, "accessibility");
  const bestPracticesDetails = extractCategoryDetails(lhr, "best-practices");
  const seoDetails = extractCategoryDetails(lhr, "seo");

  console.log("✅ Audit completed.");

  return {
    id,
    url,
    onpage,
    lighthouseMobile: {
      performance: lhr.categories.performance?.score || 0,
      accessibility: lhr.categories.accessibility?.score || 0,
      bestPractices: lhr.categories["best-practices"]?.score || 0,
      seo: lhr.categories.seo?.score || 0,
      metrics: perfDetails,
      details: {
        performance: performanceDetails,
        accessibility: accessibilityDetails,
        bestPractices: bestPracticesDetails,
        seo: seoDetails,
      },
    },
    screenshots,
    serpRank,
    keywords,
    security,
  };
}
