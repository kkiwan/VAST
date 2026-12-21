# VAST 광고 플레이어

Node.js 기반 VAST 광고 재생 웹 애플리케이션

## 실행 방법

```bash
npm install
npm start
```

서버: http://localhost:3000

## 사용법

1. 웹페이지에서 "광고 로드" 버튼 클릭
2. VAST 광고가 자동으로 재생됨

## 구조

- `server.js`: VAST XML 프록시 서버
- `public/index.html`: 클라이언트 광고 플레이어

## 기능

- CORS 문제 해결을 위한 서버 프록시
- VAST XML 파싱 및 비디오 URL 추출
- 비디오 파일 완전 다운로드 후 재생 (스트리밍 방식 아님)
- 다운로드 진행 상태 및 파일 크기 표시
- 자동 광고 재생
