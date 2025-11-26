// server.mjs
import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config(); // .env에서 ELEVENLABS_API_KEY 읽기

const app = express();
const PORT = 3000;

// __dirname 구현 (ESM이라 바로 못 씀)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1) public 폴더를 정적 파일 폴더로 등록
//    → public 안에 있는 파일은 URL로 바로 접근 가능해짐
app.use(express.static(path.join(__dirname, "public")));

// 2) 토큰 발급 라우트
app.get("/scribe-token", async (req, res) => {
  try {
    const response = await fetch(
      "https://api.elevenlabs.io/v1/single-use-token/realtime_scribe",
      {
        method: "POST",
        headers: {
          "xi-api-key": process.env.ELEVENLABS_API_KEY,
        },
      }
    );

    if (!response.ok) {
      const text = await response.text();
      console.error("ElevenLabs token error:", response.status, text);
      return res
        .status(500)
        .json({ error: "Failed to get token from ElevenLabs" });
    }

    const data = await response.json();
    res.json({ token: data.token }); // 브라우저에 토큰 전달
  } catch (err) {
    console.error("Token endpoint error:", err);
    res.status(500).json({ error: "Server error while getting token" });
  }
});

// 3) 기본 루트('/')에 들어왔을 때 HTML을 바로 열어주고 싶으면 옵션으로 추가
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "speaker_diarization.html"));
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
