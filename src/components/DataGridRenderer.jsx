// src/components/DataGridRenderer.jsx
import * as React from 'react';
import { DataGrid, useGridApiRef } from '@mui/x-data-grid';
import { Box, Typography } from '@mui/material';

// ─── 유틸 ─────────────────────────────────────────────────────────────────────
const toMs = (v) => {
  // number(ms|sec) | string(ISO/epoch) | Date | null → ms 또는 null
  if (v == null) return null;
  if (v instanceof Date) return Number.isFinite(v.getTime()) ? v.getTime() : null;
  if (typeof v === 'number') {
    // 10자리(초)면 ms로 변환
    return v < 1e12 ? Math.round(v * 1000) : v;
  }
  if (typeof v === 'string') {
    // "1757436361057" 같은 숫자 문자열도 허용
    const n = Number(v);
    if (Number.isFinite(n)) return n < 1e12 ? Math.round(n * 1000) : n;
    const parsed = Date.parse(v);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(max, Number(n) || 0));

const formatTime = (input) => {
  const ms =
    typeof input === 'number'
      ? input
      : typeof input === 'string'
      ? Date.parse(input)
      : NaN;
  if (!Number.isFinite(ms)) return '-';
  return new Date(ms).toLocaleTimeString();
};

// ─── 커스텀 셀 ────────────────────────────────────────────────────────────────
function ValueBarCell({ value }) {
  const v = clamp(value);
  const colorKey = v < 35 ? 'error.main' : v < 70 ? 'warning.main' : 'success.main';
  return (
    <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box sx={{ position: 'relative', flex: 1, height: 8, bgcolor: 'action.hover', borderRadius: 9999, overflow: 'hidden' }}>
        <Box sx={{ position: 'absolute', inset: 0, width: `${v}%`, bgcolor: colorKey, transition: 'width 200ms linear' }} />
      </Box>
      <Typography variant="caption" sx={{ minWidth: 28, textAlign: 'right', color: 'text.secondary' }}>
        {v}
      </Typography>
    </Box>
  );
}

function UpdatedCell({ ts }) {
  return <Typography variant="body2" sx={{ color: 'text.secondary' }}>{formatTime(ts)}</Typography>;
}

// ─── 기본 컬럼/행 ─────────────────────────────────────────────────────────────
const defaultColumns = [
  { field: 'id', headerName: 'ID', width: 80 },
  { field: 'name', headerName: 'Name', flex: 1, minWidth: 120 },
  {
    field: 'value',
    headerName: 'Value',
    flex: 1,
    minWidth: 160,
    // 정렬 허용 + 숫자 정렬 보장
    sortable: true,
    sortComparator: (a, b) => (Number(a) || 0) - (Number(b) || 0),
    renderCell: (params) => <ValueBarCell value={params.value} />,
  },
  {
    field: 'updatedAt',
    headerName: 'Updated',
    width: 140,
    // 그리드 내부에서 사용할 "값"을 ms로 정규화
    valueGetter: (params) => toMs(params),
    // 화면에 보일 문자열
    valueFormatter: (arg) => {
        const v = (arg && typeof arg === 'object' && 'value' in arg) ? arg.value : arg;
        console.log(v);
        return formatTime(v);
    },    // (선택) 정렬 허용: 시간 최신순/과거순
    sortable: true,
    sortComparator: (a, b) => (Number(a) || 0) - (Number(b) || 0),
  },
];

const defaultRows = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  name: `Row ${i + 1}`,
  value: Math.floor(Math.random() * 100),
  updatedAt: Date.now() - Math.floor(Math.random() * 60_000),
}));

// ─── 업데이트 헬퍼 (WS 연동용) ────────────────────────────────────────────────
function upsertRows(prev, updates, maxRows = 200) {
  const map = new Map(prev.map((r) => [r.id, r]));
  updates.forEach((u) => {
    const merged = { ...(map.get(u.id) || {}), ...u };
    if (merged.updatedAt == null) merged.updatedAt = Date.now();
    map.set(u.id, merged);
  });
  const next = Array.from(map.values());
  // 정렬 상태는 DataGrid가 관리하지만, 내부 일관성을 위해 updatedAt 기준으로 한 번 정렬해 둡니다.
  next.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
  return next.slice(0, maxRows);
}

function deleteRows(prev, ids) {
  const set = new Set(ids);
  return prev.filter((r) => !set.has(r.id));
}

// ─── 컴포넌트 ────────────────────────────────────────────────────────────────
const DataGridRenderer = React.forwardRef(function DataGridRenderer(
  { columns = defaultColumns, initialRows = defaultRows },
  ref
) {
  const apiRef = useGridApiRef();
  const containerRef = React.useRef(null);
  const [rows, setRows] = React.useState(initialRows);

  // 리사이즈 대응
  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const safeResize = () => {
      requestAnimationFrame(() => {
        apiRef.current?.updateGridDimensions?.();
        apiRef.current?.resize?.();
      });
    };
    safeResize();
    const ro = new ResizeObserver(safeResize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [apiRef]);

  // 외부(WS 등)에서 호출할 수 있는 메서드
  React.useImperativeHandle(ref, () => ({
    replaceRows: (nextRows = []) => setRows(Array.isArray(nextRows) ? nextRows : []),
    upsertRows: (updates = []) => setRows((prev) => upsertRows(prev, updates)),
    deleteRows: (ids = []) =>
      setRows((prev) => deleteRows(prev, Array.isArray(ids) ? ids : [ids])),
    applyOps: (msg) => {
      if (!msg) return;
      if (msg.op === 'replace' && Array.isArray(msg.rows)) {
        setRows(msg.rows);
      } else if (msg.op === 'upsert' && Array.isArray(msg.rows)) {
        setRows((prev) => upsertRows(prev, msg.rows));
      } else if (msg.op === 'delete' && (Array.isArray(msg.ids) || typeof msg.id !== 'undefined')) {
        const ids = msg.ids ?? [msg.id];
        setRows((prev) => deleteRows(prev, ids));
      } else if (Array.isArray(msg.rows)) {
        setRows((prev) => upsertRows(prev, msg.rows));
      }
    },
  }), []);

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', height: '100%' }}>
      <DataGrid
        apiRef={apiRef}
        rows={rows}
        columns={columns}
        density="compact"
        disableRowSelectionOnClick
        // ✅ 기본 정렬: value 내림차순
        initialState={{
          sorting: { sortModel: [{ field: 'value', sort: 'desc' }] },
        }}
        hideFooter
        sx={{
          height: '100%',
          border: 'none',
          '& .MuiDataGrid-columnHeaders': { borderBottom: '1px solid rgba(0,0,0,0.12)' },
          '&.MuiDataGrid-root': { height: '100%' },
          '& .MuiDataGrid-main': { height: '100%' },
        }}
      />
    </div>
  );
});

export default DataGridRenderer;
