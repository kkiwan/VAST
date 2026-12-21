const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = 3000;
const CACHE_DIR = './cache';

// 캐시 디렉토리 생성
if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR);
}

app.use(cors());
app.use(express.static('public'));

// VAST 프록시 엔드포인트
app.get('/vast', async (req, res) => {
  try {
    // 실제 VAST 광고 서버 URL (예시)
    const vastUrl = 'https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/single_ad_samples&sz=640x480&cust_params=sample_ct%3Dlinear&ciu_szs=300x250%2C728x90&gdfp_req=1&output=vast&unviewed_position_start=1&env=vp&impl=s&correlator=';
    
    const response = await axios.get(vastUrl);
    res.set('Content-Type', 'application/xml');
    res.send(response.data);
  } catch (error) {
    console.error('VAST 요청 오류:', error.message);
    res.status(500).send('VAST 광고를 가져올 수 없습니다.');
  }
});

// 비디오 다운로드 및 캐싱 엔드포인트
app.get('/video/:hash', async (req, res) => {
  const { hash } = req.params;
  const { url } = req.query;
  const filePath = path.join(CACHE_DIR, `${hash}.mp4`);
  
  try {
    // 캐시된 파일이 있으면 제공
    if (fs.existsSync(filePath)) {
      return res.sendFile(path.resolve(filePath));
    }
    
    // 비디오 다운로드
    const response = await axios.get(url, { responseType: 'stream' });
    const writer = fs.createWriteStream(filePath);
    
    response.data.pipe(writer);
    
    writer.on('finish', () => {
      res.sendFile(path.resolve(filePath));
    });
    
    writer.on('error', (error) => {
      console.error('파일 저장 오류:', error);
      res.status(500).send('비디오 저장 실패');
    });
    
  } catch (error) {
    console.error('비디오 다운로드 오류:', error.message);
    res.status(500).send('비디오 다운로드 실패');
  }
});

app.listen(PORT, () => {
  console.log(`서버가 http://localhost:${PORT}에서 실행 중입니다.`);
});
