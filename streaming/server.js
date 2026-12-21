// 로컬 개발환경에서만 .env 파일 사용
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require("express");
const cors = require("cors");
const axios = require("axios");
const path = require("path");
const logger = require("./logger");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.static("public"));
app.use(express.json());

// 클라이언트 로그 API
app.post("/log", (req, res) => {
  const { level, message, error } = req.body;

  if (level === "error") {
    logger.error(`[CLIENT] ${message}`, error);
  } else if (level === "warn") {
    logger.warn(`[CLIENT] ${message}`);
  } else {
    logger.info(`[CLIENT] ${message}`);
  }

  res.json({ success: true });
});

// VAST 프록시 엔드포인트
app.get("/vast", async (req, res) => {
  // 오전 2시-5시 요청 제한
  const now = new Date();
  const hour = now.getHours();
  if (hour >= 2 && hour < 5) {
    logger.warn(`동영상 요청 제한 시간: ${hour}시`);
    return res.status(429).json({ error: "서비스 제한 시간입니다 (2시-5시)" });
  }

  try {
    // 실제 VAST 광고 서버 URL (예시)
    const correlator = Math.floor(Math.random() * 1000000000);
    // const vastUrl = `https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/single_ad_samples&sz=640x480&cust_params=sample_ct%3Dlinear&ciu_szs=300x250%2C728x90&gdfp_req=1&output=vast&unviewed_position_start=1&env=vp&impl=s&correlator=${correlator}`;
    // TODO: 네이버 애드매니저
    // ddid: DOOH 디바이스 호출 키
    const deviceId = "dooh_insight9"; // TODO: 파라미터 처리
    const NAMServiceCd = process.env.NAM_SERVICE_CODE;
    const ddid = `${deviceId}-${NAMServiceCd}`;
    const adt = Math.floor(Date.now() / 1000);
    const vastUrl = `https://nam.veta.naver.com/dooh/vast/3.0?ddid=${ddid}&adt=${adt}&dlt=&dln=`;
    console.log(vastUrl);
    const response = await axios.get(vastUrl);
    logger.info(`VAST 광고 요청 성공: correlator=${correlator}`);
    res.set("Content-Type", "application/xml");
    res.send(response.data);
    // console.log(response.data);
  } catch (error) {
    logger.error("VAST 요청 오류", error);
    console.error("VAST 요청 오류:", error.message);
    res.status(500).send("VAST 광고를 가져올 수 없습니다.");
  }
});

app.listen(PORT, () => {
  const message = `서버가 http://localhost:${PORT}에서 실행 중입니다.`;
  console.log(message);
  logger.info(message);
});
