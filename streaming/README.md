# VAST 광고 플레이어

Node.js 기반 VAST 광고 재생 웹 애플리케이션 (CloudWatch Logs 통합)

## 실행 방법

```bash
npm install
npm start
```

**개발 모드 (자동 재시작):**

```bash
npm run dev
```

서버: http://localhost:3000

## 환경 설정

### 로컬 개발환경

`.env` 파일 생성:

```
LOG_GROUP=/aws/ec2/vast-player
AWS_PROFILE=your-profile-name
AWS_REGION=ap-northeast-2
```

### EC2 운영환경

환경변수 설정:

```bash
export NODE_ENV=production
export LOG_GROUP=/aws/ec2/vast-player
export AWS_REGION=ap-northeast-2
```

**필요한 IAM 권한:**

```json
{
  "Effect": "Allow",
  "Action": [
    "logs:CreateLogGroup",
    "logs:CreateLogStream",
    "logs:PutLogEvents"
  ],
  "Resource": "*"
}
```

## 사용법

페이지 로딩과 동시에 VAST 광고가 자동으로 재생됩니다.

- 자동재생은 음소거 상태로 시작됩니다
- 광고가 끝나면 자동으로 반복 재생됩니다
- 10분마다 새로운 광고를 자동으로 불러와서 교체됩니다
- 동영상이 브라우저 전체 화면에 표시됩니다 (가로세로 비율 유지)
- 사용자 제어 버튼(재생/일시정지, 볼륨 등)이 비활성화됩니다
- **오전 2시-5시 동안은 새로운 광고 요청이 제한됩니다**
- **듀얼 비디오 시스템으로 깜빡임 없는 부드러운 광고 전환**

## 구조

- `server.js`: VAST XML 프록시 서버 및 로그 API
- `logger.js`: CloudWatch Logs 통합 모듈
- `public/index.html`: 클라이언트 광고 플레이어

## 기능

### 광고 재생

- 페이지 로딩 시 자동 광고 재생
- CORS 문제 해결을 위한 서버 프록시
- VAST XML 파싱 및 비디오 URL 추출 (MP4 우선)
- 브라우저 자동재생 정책 준수 (음소거 재생)
- VAST tracking 이벤트 처리 (start 이벤트)
- 캐시 방지를 위한 correlator 파라미터 적용
- **듀얼 비디오 엘리먼트로 깜빡임 없는 전환**
- **이벤트 리스너 중복 등록 방지**

### 로그 시스템

- AWS CloudWatch Logs 통합
- 환경별 로그 분리: `{local|dev|prod}/YYYY-MM-DD`
- 서버/클라이언트 통합 로깅
- 실시간 로그 전송 (append 방식)
- JSON 형식 구조화된 로그

**로그 이벤트:**

- 서버 시작/종료
- VAST 광고 요청/응답
- 클라이언트 페이지 로드
- 광고 재생 시작/완료
- VAST tracking 이벤트 성공/실패
- 서비스 제한 시간 요청 차단
- 에러 및 예외 상황

### 최적화 기능

- **자동 광고 교체 중단**: VAST tracking URL 중 하나라도 성공하면 10분 간격 광고 교체를 자동으로 중단
- **부드러운 전환**: 두 개의 비디오 엘리먼트를 번갈아 사용하여 깜빡임 없는 광고 교체
- **메모리 최적화**: 이벤트 리스너 중복 등록 방지 및 적절한 정리
