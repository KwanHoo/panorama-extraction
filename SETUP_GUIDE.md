# 🛠️ 환경 설정 가이드 (처음부터 끝까지)

## 📦 전달받는 파일 목록

### 필수 파일
- ✅ `vacancy_analyzer_api.js` - 메인 프로그램
- ✅ `package.json` - 프로젝트 설정 파일
- ✅ `package-lock.json` - 의존성 버전 고정 파일

### 참고 문서
- 📄 `COORDINATE_GUIDE.md` - 상권 좌표 정보
- 📄 `QUICK_START.md` - 빠른 시작 가이드
- 📄 `SETUP_GUIDE.md` - 이 파일 (환경 설정)

---

## 🎯 package.json과 package-lock.json이 필요한 이유

### package.json
```json
{
  "dependencies": {
    "puppeteer": "^21.0.0"  // ← 이 프로젝트에 필요한 라이브러리
  }
}
```
- **역할**: 프로젝트에 필요한 라이브러리 목록
- **장점**: `npm install` 한 번으로 모든 라이브러리 자동 설치

### package-lock.json
```json
{
  "puppeteer": {
    "version": "21.0.0",  // ← 정확한 버전 고정
    "dependencies": {
      "@babel/code-frame": "7.27.1",  // ← 하위 의존성까지 버전 고정
      // ... 수십 개의 하위 라이브러리
    }
  }
}
```
- **역할**: 모든 라이브러리의 정확한 버전 고정
- **장점**: 어디서나 동일한 버전으로 설치 → 환경 차이로 인한 오류 방지


```
package.json + package-lock.json
        ↓
npm install
        ↓
동일한 환경 보장
        ↓
코드 오류 없이 실행
```

---

## 💻 환경 설정 단계별 가이드

### 📋 전체 흐름
```
1. Node.js 설치
2. 프로젝트 폴더 생성
3. 파일 복사
4. VSCode 열기
5. npm install 실행
6. API 키 설정
7. 실행!
```

---

## 1️⃣ Node.js 설치 (5분)

### Windows

#### 방법 1: 공식 사이트 (권장)
1. https://nodejs.org/ 접속
2. **LTS 버전** (왼쪽 버튼) 다운로드
3. 설치 파일 실행
4. 모두 "Next" 클릭 (기본 설정)

#### 방법 2: 직접 다운로드
- https://nodejs.org/dist/v20.11.0/node-v20.11.0-x64.msi

#### 설치 확인
```bash
# 명령 프롬프트(CMD) 또는 PowerShell 열기
# Windows 키 + R → cmd 입력 → Enter

node --version
# 출력 예: v20.11.0

npm --version
# 출력 예: 10.2.4
```

### Mac

#### 방법 1: Homebrew (권장)
```bash
# Terminal 열기 (Cmd + Space → "Terminal" 검색)

# Homebrew 설치 (없다면)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Node.js 설치
brew install node

# 확인
node --version
npm --version
```

#### 방법 2: 공식 설치 파일
1. https://nodejs.org/ 접속
2. LTS 버전 다운로드 (.pkg 파일)
3. 설치 파일 실행

### Linux (Ubuntu/Debian)

```bash
# Terminal 열기

# Node.js 20.x 설치
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 확인
node --version
npm --version
```

---

## 2️⃣ 프로젝트 폴더 생성 (1분)

### Windows
```bash
# 명령 프롬프트(CMD) 또는 PowerShell

# 원하는 위치로 이동 (예: 바탕화면)
cd Desktop

# 폴더 생성
mkdir vacancy-analyzer
cd vacancy-analyzer

# 현재 위치 확인
cd
# 출력 예: C:\Users\YourName\Desktop\vacancy-analyzer
```

### Mac/Linux
```bash
# Terminal

# 원하는 위치로 이동
cd ~/Desktop

# 폴더 생성
mkdir vacancy-analyzer
cd vacancy-analyzer

# 현재 위치 확인
pwd
# 출력 예: /Users/YourName/Desktop/vacancy-analyzer
```

---

## 3️⃣ 파일 복사 (1분)

### 전달받은 파일들을 프로젝트 폴더로 이동

```
vacancy-analyzer/
├── vacancy_analyzer_api.js      ← 메인 프로그램
├── package.json                  ← 프로젝트 설정
├── package-lock.json             ← 의존성 버전 고정
├── COORDINATE_GUIDE.md           ← 좌표 가이드
├── QUICK_START.md                ← 빠른 시작
└── SETUP_GUIDE.md                ← 환경 설정 (이 파일)
```

### 방법
1. **탐색기/Finder**로 폴더 열기
2. 전달받은 파일들을 **드래그 앤 드롭**
3. 또는 복사 → 붙여넣기

---

## 4️⃣ VSCode 설치 및 열기 (5분)

### VSCode 설치 (선택사항 - 없다면)

#### Windows/Mac/Linux
1. https://code.visualstudio.com/ 접속
2. 운영체제에 맞는 버전 다운로드
3. 설치 실행

### VSCode에서 프로젝트 열기

#### 방법 1: VSCode 내부에서
```
1. VSCode 실행
2. File → Open Folder (또는 Ctrl+K Ctrl+O)
3. vacancy-analyzer 폴더 선택
4. "신뢰하시겠습니까?" → "예, 작성자를 신뢰합니다"
```

#### 방법 2: 명령줄에서
```bash
# 프로젝트 폴더로 이동
cd Desktop/vacancy-analyzer

# VSCode 열기
code .
```

---

## 5️⃣ npm install 실행 (2-5분)

### VSCode 터미널 열기
```
상단 메뉴: Terminal → New Terminal
또는 단축키: Ctrl + ` (백틱)
```

### 의존성 설치
```bash
npm install
```

### 실행 과정 (정상)
```
npm install

added 87 packages, and audited 88 packages in 15s

12 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
```

### 설치 완료 후 확인
```bash
# node_modules 폴더 생성 확인
ls
# 또는 Windows CMD: dir

# 출력 예:
# node_modules/           ← 새로 생성됨 (라이브러리들)
# package.json
# package-lock.json
# vacancy_analyzer_api.js
# ...
```

---

## 6️⃣ 네이버 클라우드 API 키 발급 (10분)

### 1. 네이버 클라우드 플랫폼 가입
https://www.ncloud.com/

```
1. 회원가입 (이메일 또는 네이버 계정)
2. 휴대폰 인증
3. 로그인
```

### 2. 콘솔 접속
https://console.ncloud.com/

### 3. Application 등록

#### 단계별 진행
```
1. 콘솔 상단 메뉴: Services → AI·NAVER API → AI·NAVER API
   
2. "Application 등록" 버튼 클릭

3. Application 정보 입력:
   - Application 이름: "부산대학가-상권분석" (또는 원하는 이름)
   - Service 선택: "Maps" 체크
   - Web 동적 지도: 체크 ✓
   - 기타 필요한 서비스: 체크하지 않음
   
4. 등록 완료
```

### 4. API 인증키 secret key 확인 및 복사

```
1. Application 목록에서 방금 만든 항목 클릭

2. 인증 정보 탭

3. secret key 복사 
   예: ncp_iam_XXXXXXXXXXXXXXXXXXXXXXX
```

---

## 7️⃣ API 키 설정 (1분)

### vacancy_analyzer_api.js 파일 수정

#### VSCode에서
```
1. 왼쪽 파일 목록에서 vacancy_analyzer_api.js 클릭

2. 19번 줄 찾기 (Ctrl+G → 19 입력)

3. CLIENT_ID 값 변경:
```

```javascript

// ✅ 새로운 키 입력 (따옴표 안에 붙여넣기)
CLIENT_ID: 'ncp_iam_여기에_발급받은_키_붙여넣기',
```

#### 예시
```javascript
const CONFIG = {
  CLIENT_ID: 'ncp_iam_ABCDEFGHIJKLMNOPQRSTUVWXYZ123456',  // ← 여기!
  
  baseOutputDir: './street_view_data',
  // ...
};
```

### 저장
```
Ctrl + S (Windows/Linux)
Cmd + S (Mac)
```

---

## 8️⃣ 실행 및 테스트 (1분)

### 테스트 실행

#### VSCode 터미널에서
```bash
node vacancy_analyzer_api.js
```

### 정상 작동 시 출력
```
🚀 도로망 기반 거리뷰 수집기 - API 버전

🌐 브라우저 시작...

████████████████████████████████████████████████████████████
🏙️  부산대 상권 수집
████████████████████████████████████████████████████████████

============================================================
📍 부산대 - 메인거리_북측
   부산대역 → 정문 메인도로 북측
   우선순위: 1 | 간격: 10m
============================================================

📊 총 45개 수집 포인트

[1/45] (35.231628, 129.084364)
   도로 방향: 90.5°
   ⬅️  왼쪽 (0.5°)
   ✅ 0000_left.png
   ➡️  오른쪽 (180.5°)
   ✅ 0000_right.png

...

✅ 메인거리_북측 완료: 성공 90, 실패 0
```

### 결과 확인
```
vacancy-analyzer/
├── street_view_data/        ← 새로 생성됨!
│   ├── 부산대/
│   │   ├── 메인거리_북측/
│   │   │   ├── left/
│   │   │   │   ├── 0000_left.png
│   │   │   │   ├── 0000_left_meta.json
│   │   │   │   └── ...
│   │   │   └── right/
│   │   └── ...
│   └── 부경대_경성대/
└── ...
```

---

## 🔧 문제 해결 (Troubleshooting)

### 문제 1: "node: command not found"

#### 원인
Node.js가 설치되지 않았거나 PATH 설정 안 됨

#### 해결
```bash
# 1. Node.js 재설치
# → 위의 "1️⃣ Node.js 설치" 참고

# 2. 터미널 재시작
# VSCode 터미널 닫고 다시 열기

# 3. 확인
node --version
```

---

### 문제 2: "npm install" 오류

#### 오류 A: "EACCES: permission denied"
```bash
# Mac/Linux
sudo npm install

# 또는 권한 수정
sudo chown -R $USER ~/.npm
npm install
```

#### 오류 B: "network timeout"
```bash
# npm 레지스트리 변경 (한국 미러)
npm config set registry https://registry.npmjs.org/
npm install

# 또는 재시도
npm install --verbose
```

#### 오류 C: "Cannot find module 'puppeteer'"
```bash
# node_modules 삭제 후 재설치
rm -rf node_modules package-lock.json  # Mac/Linux
# rmdir /s node_modules & del package-lock.json  # Windows

npm install
```

---

### 문제 3: "API 키가 유효하지 않습니다"

#### 원인
- CLIENT_ID가 잘못 입력됨
- 따옴표 누락
- 공백 포함

#### 확인 사항
```javascript
// ❌ 잘못된 예
CLIENT_ID: ncp_iam_ABCD,  // 따옴표 없음
CLIENT_ID: ' ncp_iam_ABCD ',  // 공백 포함
CLIENT_ID: 'ncp_iam_ABCD,  // 따옴표 짝 안 맞음

// ✅ 올바른 예
CLIENT_ID: 'ncp_iam_ABCDEFGHIJKLMNOPQRSTUVWXYZ123456',
```

#### 해결
1. 네이버 클라우드 콘솔에서 키 재확인
2. 복사 → 붙여넣기 (수동 입력 X)
3. 저장 (Ctrl+S)
4. 재실행

---

### 문제 4: Chrome을 찾을 수 없습니다

#### 오류 메시지
```
❌ 오류: Chrome을 찾을 수 없습니다!
```

#### 해결 - 방법 1: Chrome 설치
```
Windows: https://www.google.com/chrome/
Mac: https://www.google.com/chrome/
Linux: sudo apt-get install google-chrome-stable
```

#### 해결 - 방법 2: 경로 직접 지정
vacancy_analyzer_api.js 파일 수정:

```javascript
// 37번 줄 부근
const CONFIG = {
  // ...
  
  // Windows
  chromePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  
  // Mac
  // chromePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  
  // Linux
  // chromePath: '/usr/bin/google-chrome',
};
```

---

### 문제 5: "일일 한도 초과"

#### 오류 메시지
```
❌ 오류: API 일일 호출 한도를 초과했습니다
```

#### 원인
- 하루 25,000건 초과

#### 해결
1. **다음 날까지 대기** (자정에 리셋)
2. 또는 네이버 클라우드 콘솔에서 **유료 전환**

---

### 문제 6: 실행 중 멈춤

#### 증상
```
[15/45] (35.231000, 129.087000)
   도로 방향: 90.5°
   ⬅️  왼쪽 (0.5°)
   
← 여기서 멈춤 (5분 이상)
```

#### 원인
- 네트워크 불안정
- 특정 좌표에 파노라마 없음

#### 해결
```bash
# 1. Ctrl + C로 중단

# 2. 대기 시간 증가 (vacancy_analyzer_api.js 수정)
const CONFIG = {
  panoramaLoadWait: 10000,  // 5000 → 10000 (10초)
  // ...
};

# 3. 재실행
node vacancy_analyzer_api.js
```

---

## 📊 예상 소요 시간

| 단계 | 소요 시간 |
|------|-----------|
| Node.js 설치 | 5분 |
| 프로젝트 폴더 생성 | 1분 |
| 파일 복사 | 1분 |
| VSCode 설치 (선택) | 5분 |
| npm install | 2-5분 |
| API 키 발급 | 10분 |
| API 키 설정 | 1분 |
| 테스트 실행 | 1분 |
| **전체** | **약 25-30분** |

| 데이터 수집 | 소요 시간 |
|------------|-----------|
| 부산대 상권 (224장) | 15-20분 |
| 부경대/경성대 상권 (204장) | 15-20분 |
| **전체 수집** | **30-40분** |

---

## 🎓 수집 후 다음 단계

### Phase 2: ChatGPT Vision API 연동
```
1. OpenAI API 키 발급
2. 이미지 → ChatGPT 전송
3. 12개 조건으로 점포 분석
4. 결과 DB 저장
5. 공실률 통계 생성
```

### 분석 항목 (12개 조건)
1. 가로 좌우측 사진 촬영
2. 여러 점포 포함 시 각각 분석
3. 교차로 너머 점포는 제외
4. 2층 간판은 1층 점포에서 제외
5. 점포명 (간판 기준, 불가 시 'unknown')
6. 운영상태: 영업중/영업종료/임대
7. "임대" = 임대 문구 또는 내부 텅빔
8. 영업중 정의
9. 영업종료 정의
10. 판단 기준 제시
11. 층수 제시
12. 중심픽셀 좌표 ({width} × {height} 기준)

---

## 📞 지원 및 문의

### 공식 문서
- **Node.js**: https://nodejs.org/docs/
- **npm**: https://docs.npmjs.com/
- **Puppeteer**: https://pptr.dev/
- **네이버 Maps API**: https://navermaps.github.io/maps.js.ncp/docs/

### 네이버 클라우드 고객센터
- **웹**: https://www.ncloud.com/support/question
- **이메일**: support@ncloud.com
- **전화**: 1544-3688

---

## 📝 체크리스트

실행 전 최종 확인:

- [ ] Node.js 설치됨 (`node --version` 확인)
- [ ] 프로젝트 폴더 생성됨
- [ ] 6개 파일 모두 복사됨
  - [ ] vacancy_analyzer_api.js
  - [ ] package.json
  - [ ] package-lock.json
  - [ ] COORDINATE_GUIDE.md
  - [ ] QUICK_START.md
  - [ ] SETUP_GUIDE.md
- [ ] VSCode 설치 및 프로젝트 열림
- [ ] `npm install` 실행 완료
- [ ] node_modules 폴더 생성 확인
- [ ] 네이버 클라우드 API 키 발급
- [ ] CLIENT_ID 수정 및 저장
- [ ] Chrome 브라우저 설치됨
- [ ] 인터넷 연결 안정
- [ ] 디스크 여유 공간 (500MB 이상)

실행:
- [ ] `node vacancy_analyzer_api.js` 실행
- [ ] street_view_data 폴더 생성 확인
- [ ] 이미지 파일 확인 (실제 거리뷰)
- [ ] 메타데이터 확인 (actualPosition 있음)

---

## 🎉 완료!

모든 설정이 끝났습니다!

```bash
# 최종 실행
node vacancy_analyzer_api.js
```

수집이 완료되면:
```
💾 위치: C:\Users\...\vacancy-analyzer\street_view_data
📸 총 이미지: 428장
📊 통계: stats.json
```

**연구에 행운을 빕니다!** 🍀

---

**버전**: 1.1  
**작성일**: 2025-11-12  
**제작**: 부산 대학가 상권 공실 분석 프로젝트
