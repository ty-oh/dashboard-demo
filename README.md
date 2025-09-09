# Dashboard Demo (React + MUI + Chart.js + WebSocket)

실시간 스트림 데이터를 **차트**와 **데이터 그리드(DataGrid)** 로 모니터링하는 데모입니다.  
여러 종류의 아이템을 그리드에 배치·리사이즈하고, 레이아웃은 **localStorage**에 자동 저장됩니다.

---

## ✨ 주요 기능

- **아이템 추가(모달)**: Bar/Line/Area/Stacked/Mixed/Scatter/Bubble/Pie/Doughnut/Polar Area/Radar + **Data Grid**  
  (상단 **“아이템 추가”** 버튼 → 카드형 선택 UI)
- **그리드 배치**: 드래그/리사이즈(react-grid-layout) · 각 카드의 ✖ 버튼으로 제거
- **실시간 스트림**: WebSocket(`ws://localhost:4000/<type>`)  
  - **5초 간격** 업데이트, **최장 5분** 시계열 윈도우
  - 파이류/레이다/카테고리(HBar)는 `{categories, values}` 스트림
  - 시계열(Line/Area/Bar/Scatter/Bubble/Mixed 등)은 `{x, y, series?}` 포인트 스트림
- **DataGrid 실시간**: `/datagrid` WS로 `upsert / delete / replace` 반영
  - **Value** 컬럼은 “가로 막대 + 숫자”로 렌더링
  - 기본 정렬: **Value 내림차순**
  - 푸터(페이징) 숨김
- **반응형 리사이즈**: 카드 리사이즈 시 차트/그리드가 즉시 크기 재계산
- **레이아웃 저장**: `localStorage('dashboard.layout.v1')`로 저장/복원

---

## 🧱 기술 스택

- **React 18**, **Vite**(또는 CRA도 동작)
- **MUI v5**, **@mui/x-data-grid**
- **react-grid-layout**
- **Chart.js v4 + react-chartjs-2**
- **chartjs-adapter-date-fns** (time scale)
- **Node.js(WebSocket + HTTP)**: `ws`, `express`

---

## 🗂 프로젝트 구조(요약)

```
/server
  server.js               # WebSocket + 샘플 데이터 소스 (5초 간격)
/src
  /components
    TopBar.jsx
    Dashboard.jsx
    GridLayout.jsx
    GridItem.jsx
    ChartSelectionModal.jsx   # 카드+아이콘 선택 UI
    DataGridRenderer.jsx      # DataGrid + WS 반영 + 리사이즈
    ChartRenderer.jsx         # (또는 charts/* 세분화)
  /charts
    common.js                 # 팔레트, baseOptions, timeOptions, resize 훅, appendPoint 등
    ...                       # (분리한 차트 컴포넌트가 있다면 여기에)
  /hooks
    useWebSocketStream.js     # 자동 재연결/상태 관리 훅
  /streams
    mapChartToPath.js         # 차트명 → WS 경로 매핑
  /utils
    layoutStorage.js          # localStorage 저장/로드
```

---

## 🚀 실행 방법

### 0) 요구 사항
- **Node.js 18+** 권장
- 포트 **4000**(서버) 사용

### 1) 서버 실행
```bash
cd server
npm i
node server.js
# 콘솔: "WS server on ws://localhost:4000 (every 5000ms)"
```

> ⚠️ `EADDRINUSE: 4000` 오류가 나면  
> - 같은 포트의 기존 프로세스를 종료하세요.  
>   - Windows: `netstat -ano | findstr :4000` → PID 찾기 → 작업 관리자에서 종료  
>   - macOS/Linux: `lsof -i :4000` → `kill -9 <PID>`  
> - 또는 `server.js`의 포트를 변경하세요.

### 2) 프런트엔드 실행
```bash
# 루트(또는 프런트엔드 폴더)에서
npm i
npm run dev     # Vite 기본
# 또는 CRA라면
# npm start
```

브라우저에서 `http://localhost:5173`(Vite 기본) 또는 `http://localhost:3000`(CRA) 접속.

---

## 🔌 WebSocket 엔드포인트 & 페이로드

서버 주소: `ws://localhost:4000/<path>`

| 아이템 | 경로(path) | 페이로드 예시 |
|---|---|---|
| Line / Area | `/line`, `/area` | `{ "series": 0, "x": 1710000000000, "y": 42 }` |
| Bar(시계열) | `/bar` | `{ "series": 1, "x": 1710000000000, "y": 67 }` |
| Mixed(Bar+Line) | `/mixed` | 각 시리즈로 전송: `series: 0(bar)`, `series: 1(line)` |
| Scatter | `/scatter` | `{ "series": 0, "x": 1710000000000, "y": 55 }` |
| Bubble | `/bubble` | `{ "series": 1, "x": 1710000000000, "y": 23, "r": 12 }` |
| Horizontal Bar(카테고리) | `/hbar` | `{ "categories": ["A","B","C"], "values": [10,20,30] }` |
| Pie / Doughnut / Polar / Radar | `/pie`, `/doughnut`, `/polarArea`, `/radar` | `{ "categories": ["CPU","Mem","IO",...], "values": [62,41,73,...] }` |
| **Data Grid** | `/datagrid` | `{"op":"upsert","rows":[{"id":12,"name":"Row 12","value":83,"updatedAt":1710000000000}]}` / `{"op":"delete","ids":[12,15]}` / `{"op":"replace","rows":[...]}` |

> 시계열 차트는 **x에 epoch(ms)** 를 사용합니다.  
> 카테고리형은 `categories: string[]`, `values: number[]` (길이 동일).

---
