# VAST 광고 플레이어 학습 프로젝트

Node.js(Express) 기반으로 VAST 광고를 불러와 재생하는 방식을 비교·실험하는 프로젝트입니다.
세 가지 재생 방식을 각각 독립된 폴더로 구현했습니다.

## 프로젝트 구성

| 폴더 | 재생 방식 | 특징 |
|---|---|---|
| [`blob_memory/`](blob_memory/README.md) | Blob 메모리 재생 | 비디오를 브라우저 메모리로 완전히 다운로드한 뒤 재생, 진행률·파일 크기 표시 |
| [`download/`](download/README.md) | 서버 캐시 재생 | 서버가 비디오를 `cache/` 폴더에 저장하고 `/video/:hash`로 제공, 캐시 재사용 |
| [`streaming/`](streaming/README.md) | 스트리밍 재생 | 자동·반복 재생, 10분 주기 광고 교체, 듀얼 비디오 전환, AWS CloudWatch Logs 연동 |

모든 예제는 공통으로 다음 구조를 가집니다.

- `server.js`: VAST XML을 가져오는 프록시 서버 (`GET /vast`, CORS 문제 해결)
- `public/index.html`: VAST XML을 파싱해 광고를 재생하는 클라이언트 플레이어

## 실행 방법

각 폴더에서 개별로 실행합니다. 모든 서버는 **3000번 포트**를 사용하므로 한 번에 하나씩 실행하세요.

```bash
cd streaming        # 또는 blob_memory, download
npm install
npm start
```

브라우저에서 http://localhost:3000 에 접속합니다.

`streaming/`은 개발 모드(`npm run dev`, nodemon 자동 재시작)를 지원하며,
실행 전에 `.env.example`을 참고해 `.env` 파일을 만들어야 합니다. 자세한 설정은 [`streaming/README.md`](streaming/README.md)를 참고하세요.

## VAST 광고 소스

- `blob_memory/`, `download/`: Google IMA 샘플 VAST 태그
- `streaming/`: DOOH VAST 3.0 엔드포인트

## 기술 스택

- Node.js, Express
- axios (VAST XML 및 비디오 요청), cors
- aws-sdk, dotenv (`streaming/` 로그 기능)
