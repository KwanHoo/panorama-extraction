/**
 * 도로망 기반 상가 공실 분석용 거리뷰 수집기 - API 버전
 * Naver Street View Panorama Collector with Road Network Support (API Version)
 * 
 * ✅ 안정성: 네이버 지도 API 정식 인증 사용
 * ✅ 기능성: 도로망 기반 자동 수집 + 좌우 촬영
 * ✅ 신뢰성: 실제 파노라마 데이터 보장
 * ✅ 방향성: 4방향 + 자유 각도 모두 지원 (north/east/south/west/숫자)
 * 
 * 설치:
 * 1. set PUPPETEER_SKIP_DOWNLOAD=true
 * 2. npm install puppeteer
 * 
 * 실행:
 * node vacancy_analyzer_api.js
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// ==================== 설정 영역 ====================

// ⚠️ 중요: 네이버 클라우드 플랫폼에서 발급받은 Client ID
const CONFIG = {
  CLIENT_ID: 'ncp_iam_YOUR_API',  // ← 실제 API 키
  baseOutputDir: './street_view_data',
  screenshotWidth: 1920,
  screenshotHeight: 1080,
  
  defaultDelay: 2000,           // 각 촬영 간 딜레이
  roadTransitionDelay: 3000,    // 도로 전환 간 딜레이
  panoramaLoadWait: 5000,       // 파노라마 로딩 대기
  
  // POV 설정
  pov: {
    tilt: 0,
    fov: 90,
    zoom: 0
  },
  
  // 좌우 촬영 각도
  sideAngles: {
    left: -90,
    right: 90
  },
  
  // Chrome 경로 (자동 감지)
  chromePath: null
};

// ==================== 방향 정의 ====================

/**
 * 도로 진행 방향 설정
 * 
 * 4방향 문자열:
 * - 'north': 0도 (북쪽, ↑)
 * - 'east': 90도 (동쪽, →)
 * - 'south': 180도 (남쪽, ↓)
 * - 'west': 270도 (서쪽, ←)
 * 
 * 또는 직접 각도 입력:
 * - 45: 북동쪽 (↗)
 * - 135: 남동쪽 (↘)
 * - 225: 남서쪽 (↙)
 * - 315: 북서쪽 (↖)
 */
const DIRECTION_BEARINGS = {
  'north': 0,
  'east': 90,
  'south': 180,
  'west': 270
};

/**
 * 방향을 각도로 변환
 * @param {string|number} direction - 방향 문자열 또는 각도
 * @returns {number} 각도 (0-360)
 */
function getDirectionBearing(direction) {
  // 숫자(각도)가 직접 입력된 경우
  if (typeof direction === 'number') {
    return (direction + 360) % 360;
  }
  
  // 문자열인 경우
  if (typeof direction === 'string') {
    const bearing = DIRECTION_BEARINGS[direction.toLowerCase()];
    if (bearing !== undefined) {
      return bearing;
    }
  }
  
  // 기본값: 동쪽
  console.warn(`⚠️  알 수 없는 방향: ${direction}, 기본값 90도(동쪽) 사용`);
  return 90;
}

// ==================== 도로망 정의 ====================

const ROAD_NETWORKS = {
  '부산대': {
    roads: [
      {
        name: '메인거리_정문-역',
        description: '부산대 정문 → 부산대역 메인도로 남측',
        priority: 1,
        waypoints: [
          { lat: 35.230352, lng: 129.089011, description: '부산대 정문' },
          { lat: 35.231000, lng: 129.087000, description: '중간1' },
          { lat: 35.231400, lng: 129.085500, description: '중간2' },
          { lat: 35.231628, lng: 129.084364, description: '부산대역 3번 출구' }
        ],
        direction: 'west',  // 서쪽으로 진행
        captureInterval: 10
      },      
      // {
      //   name: '메인거리_북측',
      //   description: '부산대역 → 부산대 정문 (역방향)',
      //   priority: 1,
      //   waypoints: [
      //     { lat: 35.231628, lng: 129.084364, description: '부산대역 3번 출구' },
      //     { lat: 35.231400, lng: 129.085500, description: '중간2' },
      //     { lat: 35.231000, lng: 129.087000, description: '중간1' },
      //     { lat: 35.230352, lng: 129.089011, description: '부산대 정문' }
      //   ],
      //   direction: 'east',  // 동쪽으로 진행
      //   captureInterval: 10
      // },
      {
        name: '부산대 정문 거리',
        description: '이흥용과자점 → 번아웃 커피',
        priority: 1,
        waypoints: [
          { lat: 35.230493, lng: 129.083963, description: '이흥용과자점' },
          { lat: 35.231625, lng: 129.084235, description: '부산대정문' },
          { lat: 35.232527, lng: 129.084496, description: '중간1' },
          { lat: 35.233369, lng: 129.084745, description: '번아웃 커피' }
        ],
        direction: 'north',  // 북쪽으로 진행
        captureInterval: 10
      }
    ]
  },
  '부경대_경성대': {
    roads: [
      {
        name: '1번출구-부경대',
        description: '경성대부경대역 1번출구 → 부경대',
        priority: 1,
        waypoints: [
          { lat: 35.137769, lng: 129.101192, description: '경성대부경대역 1번출구' },
          { lat: 35.137204, lng: 129.101519, description: '용소로7번길' },
          { lat: 35.136285, lng: 129.102166, description: '용소로19번길' },
          { lat: 35.135599, lng: 129.102627, description: '용소로21번길 부경대 쪽' }
        ],
        direction: 135,  // 남동쪽 (각도 직접 입력 예시)
        captureInterval: 10
      },
      {
        name: '경성대-부경대',
        description: '경성대 정문 → 부경대 정문',
        priority: 1,
        waypoints: [
          { lat: 35.137208, lng: 129.099970, description: '경성대 입구' },
          { lat: 35.136222, lng: 129.100690, description: '용소로13번길' },
          { lat: 35.133424, lng: 129.101074, description: '부경대 정문' },
          { lat: 35.131795, lng: 129.101256, description: '부경대 모서리' }
        ],
        direction: 'south',  // 남쪽으로 진행
        captureInterval: 10
      }
    ]
  }
};

// ==================== 유틸리티 함수 ====================

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

function calculateBearing(lat1, lon1, lat2, lon2) {
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) -
            Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

  const θ = Math.atan2(y, x);
  return (θ * 180 / Math.PI + 360) % 360;
}

function generateIntermediatePoints(start, end, intervalMeters) {
  const distance = calculateDistance(start.lat, start.lng, end.lat, end.lng);
  const numPoints = Math.floor(distance / intervalMeters);
  const points = [];
  
  for (let i = 0; i <= numPoints; i++) {
    const fraction = i / (numPoints || 1);
    const lat = start.lat + (end.lat - start.lat) * fraction;
    const lng = start.lng + (end.lng - start.lng) * fraction;
    points.push({ lat, lng });
  }
  
  return points;
}

function generateRoadPoints(road) {
  const allPoints = [];
  
  for (let i = 0; i < road.waypoints.length - 1; i++) {
    const start = road.waypoints[i];
    const end = road.waypoints[i + 1];
    const segmentPoints = generateIntermediatePoints(start, end, road.captureInterval);
    const pointsToAdd = (i === road.waypoints.length - 2) 
      ? segmentPoints 
      : segmentPoints.slice(0, -1);
    allPoints.push(...pointsToAdd);
  }
  
  return allPoints;
}

function ensureDirectoryExists(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function saveMetadata(filePath, data) {
  const metaPath = filePath.replace('.png', '_meta.json');
  fs.writeFileSync(metaPath, JSON.stringify(data, null, 2));
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function findChromePath() {
  const paths = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium'
  ];
  
  for (const p of paths) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

// ==================== HTML 생성 (API 사용) ====================

function generatePanoramaHTML(lat, lng, pan, tilt, fov, zoom) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { margin: 0; padding: 0; overflow: hidden; }
    #pano { width: ${CONFIG.screenshotWidth}px; height: ${CONFIG.screenshotHeight}px; }
  </style>
</head>
<body>
  <div id="pano"></div>
  <script src="https://oapi.map.naver.com/openapi/v3/maps.js?ncpClientId=${CONFIG.CLIENT_ID}&submodules=panorama"></script>
  <script>
    window.panoramaReady = false;
    window.panoramaData = null;
    
    var pano = new naver.maps.Panorama("pano", {
      position: new naver.maps.LatLng(${lat}, ${lng}),
      pov: {
        pan: ${pan},
        tilt: ${tilt},
        fov: ${fov}
      },
      zoom: ${zoom},
      visible: false
    });
    
    naver.maps.Event.addListener(pano, "init", function() {
      console.log("✅ Panorama initialized");
      pano.setVisible(true);
    });
    
    naver.maps.Event.addListener(pano, "pano_changed", function() {
      var location = pano.getLocation();
      var pov = pano.getPov();
      var position = pano.getPosition();
      
      window.panoramaData = {
        panoId: pano.getPanoId(),
        position: {
          lat: position.y,
          lng: position.x
        },
        title: location.title,
        address: location.address,
        photodate: location.photodate,
        pov: {
          pan: pov.pan,
          tilt: pov.tilt,
          fov: pov.fov
        },
        zoom: pano.getZoom()
      };
      
      window.panoramaReady = true;
      console.log("✅ Panorama data ready:", window.panoramaData);
    });
  </script>
</body>
</html>
  `;
}

// ==================== 파노라마 캡처 ====================

async function capturePanorama(browser, lat, lng, pan, tilt, fov, zoom, outputPath) {
  const page = await browser.newPage();
  
  try {
    await page.setViewport({
      width: CONFIG.screenshotWidth,
      height: CONFIG.screenshotHeight
    });
    
    const html = generatePanoramaHTML(lat, lng, pan, tilt, fov, zoom);
    await page.setContent(html, { waitUntil: 'networkidle0' });
    
    // 파노라마 로딩 대기
    await delay(CONFIG.panoramaLoadWait);
    
    // 파노라마 준비 확인
    const isReady = await page.evaluate(() => window.panoramaReady);
    
    if (!isReady) {
      console.log('   ⚠️  파노라마 로딩 미완료 (추가 대기)');
      await delay(3000);
    }
    
    // 파노라마 데이터 가져오기
    const panoramaData = await page.evaluate(() => window.panoramaData);
    
    if (!panoramaData) {
      throw new Error('파노라마 데이터를 가져올 수 없습니다');
    }
    
    // 스크린샷 캡처
    const screenshot = await page.screenshot({
      type: 'png',
      fullPage: false
    });
    
    fs.writeFileSync(outputPath, screenshot);
    
    // 메타데이터 저장
    const metadata = {
      requestedPosition: { lat, lng },
      actualPosition: panoramaData.position,
      positionDifference: {
        lat: Math.abs(panoramaData.position.lat - lat),
        lng: Math.abs(panoramaData.position.lng - lng),
        distance: calculateDistance(lat, lng, panoramaData.position.lat, panoramaData.position.lng)
      },
      pov: { pan, tilt, fov, zoom },
      panoId: panoramaData.panoId,
      title: panoramaData.title,
      address: panoramaData.address,
      photodate: panoramaData.photodate,
      timestamp: new Date().toISOString(),
      filename: path.basename(outputPath)
    };
    
    saveMetadata(outputPath, metadata);
    
    await page.close();
    
    return {
      success: true,
      actualPosition: panoramaData.position,
      metadata
    };
    
  } catch (error) {
    console.error(`   ❌ 캡처 실패: ${error.message}`);
    await page.close();
    return {
      success: false,
      error: error.message
    };
  }
}

// ==================== 도로 수집 ====================

async function collectRoad(browser, region, road) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`📍 ${region} - ${road.name}`);
  console.log(`   ${road.description}`);
  console.log(`   우선순위: ${road.priority} | 간격: ${road.captureInterval}m`);
  console.log(`   진행 방향: ${road.direction} (${getDirectionBearing(road.direction)}°)`);
  console.log(`${'='.repeat(60)}`);

  const roadDir = path.join(CONFIG.baseOutputDir, region, road.name);
  const leftDir = path.join(roadDir, 'left');
  const rightDir = path.join(roadDir, 'right');
  
  ensureDirectoryExists(leftDir);
  ensureDirectoryExists(rightDir);

  const points = generateRoadPoints(road);
  console.log(`\n📊 총 ${points.length}개 수집 포인트`);

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < points.length; i++) {
    const point = points[i];
    const nextPoint = points[i + 1];

    let bearing;
    if (nextPoint) {
      // 다음 지점이 있으면 실제 방향 계산
      bearing = calculateBearing(point.lat, point.lng, nextPoint.lat, nextPoint.lng);
    } else if (i > 0) {
      // 마지막 지점이면 이전 방향 유지
      const prevPoint = points[i - 1];
      bearing = calculateBearing(prevPoint.lat, prevPoint.lng, point.lat, point.lng);
    } else {
      // 단일 포인트면 설정된 방향 사용 (개선됨!)
      bearing = getDirectionBearing(road.direction);
    }

    console.log(`\n[${i + 1}/${points.length}] (${point.lat.toFixed(6)}, ${point.lng.toFixed(6)})`);
    console.log(`   도로 방향: ${bearing.toFixed(1)}°`);

    const leftAngle = (bearing + CONFIG.sideAngles.left + 360) % 360;
    const rightAngle = (bearing + CONFIG.sideAngles.right + 360) % 360;

    const pointIndex = String(i).padStart(4, '0');
    const leftFile = path.join(leftDir, `${pointIndex}_left.png`);
    const rightFile = path.join(rightDir, `${pointIndex}_right.png`);

    // 좌측 촬영
    console.log(`   ⬅️  왼쪽 (${leftAngle.toFixed(1)}°)`);
    const leftResult = await capturePanorama(
      browser, point.lat, point.lng,
      leftAngle, CONFIG.pov.tilt, CONFIG.pov.fov, CONFIG.pov.zoom,
      leftFile
    );

    if (leftResult.success) {
      successCount++;
      console.log(`   ✅ ${path.basename(leftFile)}`);
    } else {
      failCount++;
    }

    await delay(CONFIG.defaultDelay);

    // 우측 촬영
    console.log(`   ➡️  오른쪽 (${rightAngle.toFixed(1)}°)`);
    const rightResult = await capturePanorama(
      browser, point.lat, point.lng,
      rightAngle, CONFIG.pov.tilt, CONFIG.pov.fov, CONFIG.pov.zoom,
      rightFile
    );

    if (rightResult.success) {
      successCount++;
      console.log(`   ✅ ${path.basename(rightFile)}`);
    } else {
      failCount++;
    }

    await delay(CONFIG.defaultDelay);
  }

  console.log(`\n✅ ${road.name} 완료: 성공 ${successCount}, 실패 ${failCount}`);
  return { successCount, failCount };
}

async function collectRegion(browser, regionName, regionData) {
  console.log(`\n${'█'.repeat(60)}`);
  console.log(`🏙️  ${regionName} 상권 수집`);
  console.log(`${'█'.repeat(60)}`);

  const sortedRoads = [...regionData.roads].sort((a, b) => a.priority - b.priority);

  let totalSuccess = 0;
  let totalFail = 0;

  for (const road of sortedRoads) {
    const result = await collectRoad(browser, regionName, road);
    totalSuccess += result.successCount;
    totalFail += result.failCount;
    await delay(CONFIG.roadTransitionDelay);
  }

  console.log(`\n🏁 ${regionName} 완료: 성공 ${totalSuccess}, 실패 ${totalFail}`);
  return { totalSuccess, totalFail };
}

// ==================== 메인 ====================

async function main() {
  console.log('\n🚀 도로망 기반 거리뷰 수집기 - API 버전 (4방향 지원)\n');
  
  if (CONFIG.CLIENT_ID === 'YOUR_API_KEY_HERE') {
    console.error('❌ CLIENT_ID를 설정해주세요!');
    process.exit(1);
  }

  let chromePath = CONFIG.chromePath || findChromePath();
  if (!chromePath) {
    console.error('❌ Chrome을 찾을 수 없습니다!');
    process.exit(1);
  }

  ensureDirectoryExists(CONFIG.baseOutputDir);

  console.log('🌐 브라우저 시작...');
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const stats = { regions: {}, totalSuccess: 0, totalFail: 0 };

  for (const [regionName, regionData] of Object.entries(ROAD_NETWORKS)) {
    const result = await collectRegion(browser, regionName, regionData);
    stats.regions[regionName] = result;
    stats.totalSuccess += result.totalSuccess;
    stats.totalFail += result.totalFail;
  }

  await browser.close();

  console.log(`\n${'█'.repeat(60)}`);
  console.log('📊 전체 완료');
  console.log(`✅ 성공: ${stats.totalSuccess}`);
  console.log(`❌ 실패: ${stats.totalFail}`);
  console.log(`💾 위치: ${path.resolve(CONFIG.baseOutputDir)}`);
  console.log(`${'█'.repeat(60)}\n`);

  const statsPath = path.join(CONFIG.baseOutputDir, 'stats.json');
  fs.writeFileSync(statsPath, JSON.stringify(stats, null, 2));
}

if (require.main === module) {
  main().catch(console.error);
}
