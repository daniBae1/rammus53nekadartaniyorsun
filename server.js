const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 4000;

app.use(express.json());

// public klasörünü statik olarak sun (index.html vs buradan gelecek)
app.use(express.static(path.join(__dirname, "public")));

const DB_PATH = path.join(__dirname, "leaderboard.json");

function readLeaderboard() {
  try {
    if (!fs.existsSync(DB_PATH)) return [];
    const text = fs.readFileSync(DB_PATH, "utf8").trim();
    if (!text) return [];
    const data = JSON.parse(text);
    if (!Array.isArray(data)) return [];
    return data;
  } catch (err) {
    console.error("readLeaderboard error:", err);
    return [];
  }
}

function writeLeaderboard(list) {
  fs.writeFileSync(DB_PATH, JSON.stringify(list, null, 2), "utf8");
}

// TOP 20 LİSTE
app.get("/api/leaderboard", (req, res) => {
  const list = readLeaderboard();
  list.sort((a, b) => b.score - a.score);
  res.json(list.slice(0, 20));
});

// SKOR KAYDET / GÜNCELLE
app.post("/api/leaderboard", (req, res) => {
  const { name, score } = req.body;

  if (!name || typeof score !== "number") {
    return res
      .status(400)
      .json({ message: "name (string) ve score (number) gerekli" });
  }

  let list = readLeaderboard();

  const existing = list.find((item) => item.name === name);

  if (existing) {
    // sadece daha iyi skor olursa güncelle
    if (score > existing.score) {
      existing.score = score;
    }
  } else {
    list.push({ name, score });
  }

  list.sort((a, b) => b.score - a.score);
  list = list.slice(0, 20);
  writeLeaderboard(list);

  res.json(list);
});

app.listen(PORT, () => {
  console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});
