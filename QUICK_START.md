# 🚀 빠른 시작 가이드

## 📦 다운로드한 파일

### 1. vacancy_analyzer_api.js
**도로망 기반 거리뷰 수집기** - 메인 프로그램

### 2. COORDINATE_GUIDE.md
**좌표 가이드** - 부산대/부경대/경성대 상권 좌표 수정 방법 가이드

---

## ⚡ 즉시 실행하기

### 1단계: API 키 설정 (필수!)

**vacancy_analyzer_api.js** 파일의 **26번 줄**을 수정:

```javascript
const CONFIG = {
  CLIENT_ID: 'YOUR_API_KEY_HERE',  // ← 여기에 발급받은 API 키 입력
  // ...
};
```

### 2단계: 설치 (처음 1회만)
**SETUP_GUIDE.md 의 환결설정 작업 진행하기 권장**

```bash
# Node.js 설치 확인
node --version
npm --version

# 의존성 설치
npm install puppeteer
```

### 3단계: 실행

```bash
node vacancy_analyzer_api.js
```

---

## 📍 수집 대상

### ✅ 자동 수집됨 (코드에 이미 포함)

#### 부산대 상권 (2개 도로)
1. **메인거리 정문-역** - 정문 → 부산대역 3번출구
2. **부산대 정문 거리** - 제과점 → 노스 커피


#### 부경대/경성대 상권 (2개 도로)
1. **1번출구-부경대** - 1번출구 → 부경대
2. **경성대-부경대** - 경성대정문 → 부경대정문


---

## 📊 수집 결과

### 저장 위치
```
street_view_data/
├── 부산대/
│   ├── 메인거리_정문-역/
│   │   ├── left/   (왼쪽 상가)
│   │   │   ├── 0000_left.png
│   │   │   ├── 0000_left_meta.json
│   │   │   ├── 0001_left.png
│   │   │   └── ...
│   │   └── right/  (오른쪽 상가)
│   │       ├── 0000_right.png
│   │       ├── 0000_right_meta.json
│   │       └── ...
│   ├── 부산대_정문거리/
└── 부경대_경성대/
    ├── 1번출구-부경대/
    └── 경성대-부경대/
```

---

## 🔧 좌표 수정하기

### 방법 1: 코드에서 직접 수정

**vacancy_analyzer_api.js** 파일의 **51번 줄**부터 `ROAD_NETWORKS` 객체 수정:

```javascript
const ROAD_NETWORKS = {
  '부산대': {
    roads: [
      {
        name: '메인거리_북측',
        description: '부산대역 → 정문 메인도로 북측',
        priority: 1,
        waypoints: [
          { lat: 35.231628, lng: 129.084364, description: '부산대역 2번 출구' },
          { lat: 35.231400, lng: 129.085500, description: 'NC백화점 앞' },     
          { lat: 35.231000, lng: 129.087000, description: '중앙' },            
          { lat: 35.230352, lng: 129.089011, description: '부산대 정문' }
        ],
        direction: 'east',
        captureInterval: 10  // ← 이 값을 조정하면 수집 밀도 변경 (단위: 미터)
      },
      // ...
    ]
  }
};
```

### 방법 2: 좌표 찾는 법

#### 네이버 지도
1. 네이버 지도 → 원하는 위치 우클릭
2. "이곳이 궁금해요" 클릭
3. 주소 옆 화살표 클릭 → 위도/경도 복사
4. 코드에 붙여넣기

#### Google Maps
1. Google Maps → 원하는 위치 우클릭
2. 좌표 클릭 (예: 35.231628, 129.084364)
3. 자동 복사됨
4. 코드에 붙여넣기 (lat, lng 순서 주의!)

---

## 🎯 다음 단계 (Phase 2)

### ChatGPT Vision API 연동 준비

수집된 이미지를 ChatGPT Vision API로 분석:

```javascript
// 1. 이미지 로드
const fs = require('fs');
const images = fs.readdirSync('./street_view_data/부산대/메인거리_북측/left/');

// 2. ChatGPT에 전송 (12개 조건)
const analysis = await analyzeStoreWithGPT(imagePath);

// 3. 결과 예시
{
  store_name: "카페ABC",
  status: "영업중" | "영업종료" | "임대",
  floor: 1,
  position: { x: 512, y: 384 },
  confidence: 0.95,
  evidence: ["간판 보임", "조명 켜져있음"]
}
```

### 12개 분석 조건
1. ✅ 영업 중 - 간판, 조명, 메뉴판 확인
2. ❌ 영업 종료 - 텅 빈 간판, 철거 흔적
3. 📋 임대 - "임대" 표지판
4. 🏗️ 공사 중 - 가림막, 공사 표지판
5. ... (나머지 조건)

---

## 📚 전체 문서 목록

| 파일 | 설명 |
|------|------|
| `vacancy_analyzer_api.js` | 메인 프로그램 (API 버전) |
| `COORDINATE_GUIDE.md` | 전체 좌표 가이드 + 수정 방법 |
| `QUICK_START.md` | 빠른 시작 가이드 (이 파일) |
| `SETUP_GUIDE.md` | 상세 환경 설정 가이드 |
| `README.md` | 프로젝트 전체 개요 |

---

## ❓ FAQ (자주 묻는 질문)

### Q1: API 키를 어디서 발급받나요?

**A:** 네이버 클라우드 플랫폼에서 발급:
1. https://www.ncloud.com/ 가입
2. Console → AI·NAVER API → Application 등록
3. Maps (Web Dynamic Map) 사용 설정
4. Client ID 복사
5. 코드 23번 줄에 붙여넣기

**무료**: 하루 25,000건 (이 프로젝트는 428건만 사용)

---

### Q2: SSL 오류가 나요

**A:** 
```bash
set PUPPETEER_SKIP_DOWNLOAD=true
npm install puppeteer
```

---

### Q3: Chrome을 찾을 수 없어요

**A:** 코드 **449번 줄** 근처에서 수정:

```javascript
const browser = await puppeteer.launch({
  headless: true,
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',  // ← 여기
  args: ['--no-sandbox', '--disable-setuid-sandbox']
});
```

**Mac**: `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
**Linux**: `/usr/bin/google-chrome`

---

### Q4: 좌표가 다른 곳으로 이동해요

**A:** 정상입니다!
- 네이버 API가 **가장 가까운 파노라마 촬영 지점**으로 자동 이동
- 메타데이터 JSON 파일에 실제 위치 기록됨:

```json
{
  "requestedPosition": { "lat": 35.231628, "lng": 129.084364 },
  "actualPosition": { "lat": 35.231650, "lng": 129.084390 },
  "positionDifference": {
    "distance": 3.2  // 약 3.2m 차이
  }
}
```

---

### Q5: 특정 도로만 수집하고 싶어요

**A:** 코드에서 해당 도로만 남기고 나머지 **주석 처리**:

```javascript
const ROAD_NETWORKS = {
  '부산대': {
    roads: [
      // 이 도로만 수집
      {
        name: '메인거리_북측',
        description: '부산대역 → 정문 메인도로 북측',
        priority: 1,
        waypoints: [ /* ... */ ]
      },
      
      // 나머지는 주석 처리
      // {
      //   name: '메인거리_남측',
      //   ...
      // },
    ]
  }
};
```

---

### Q6: 수집 밀도를 조정하고 싶어요

**A:** `captureInterval` 값 수정 (단위: 미터):

```javascript
{
  name: '메인거리_북측',
  waypoints: [ /* ... */ ],
  captureInterval: 5  // ← 5m마다 촬영 (더 조밀)
  // captureInterval: 20  // ← 20m마다 촬영 (더 성김)
}
```

**권장값**:
- 메인거리: 10m
- 골목: 8m
- 좁은 골목: 5m

---

### Q7: 실행 시 "panoramaData is null" 오류

**A:** 해당 위치에 파노라마가 없는 경우:
1. COORDINATE_GUIDE.md에서 가까운 다른 좌표 사용
2. `panoramaLoadWait` 값 증가 (코드 28번 줄):

```javascript
const CONFIG = {
  panoramaLoadWait: 8000,  // 5000 → 8000으로 증가
  // ...
};
```

---
---

## 📞 문제 해결

위 FAQ로 해결되지 않는 문제는:
1. `_meta.json` 파일 확인 (오류 내용 기록됨)
2. `stats.json` 파일 확인 (전체 통계)
3. 터미널 로그 확인

---

**버전**: 1.1 (2025-11-12 업데이트)
**제작**: 부산 대학가 상권 공실 분석 프로젝트
