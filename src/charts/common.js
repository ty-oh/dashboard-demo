export const HEX = ['#4F46E5','#06B6D4','#10B981','#F59E0B','#EF4444','#8B5CF6','#14B8A6','#3B82F6','#22C55E','#E11D48'];

export const rgba = (hex, a=1) =>
  `rgba(${parseInt(hex.slice(1,3),16)},${parseInt(hex.slice(3,5),16)},${parseInt(hex.slice(5,7),16)},${a})`;

export const fill   = (i) => rgba(HEX[i % HEX.length], 0.18);
export const stroke = (i) => rgba(HEX[i % HEX.length], 1);

export const WINDOW_MS = 5 * 60 * 1000;      // 5분
export const STEP_MS   = 5000;               // 5초
export const POINTS    = Math.floor(WINDOW_MS / STEP_MS); // 60

export function makeTimeSeries(n=POINTS, stepMs=STEP_MS, base=Date.now()) {
  const start = base - (n - 1) * stepMs;
  return Array.from({ length: n }, (_, i) => ({
    x: start + i * stepMs,
    y: Math.floor(20 + Math.random() * 80),
  }));
}

export const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      position: 'bottom',
      labels: {
        usePointStyle: false,     // 작은 둥근 사각형
        boxWidth: 12,
        boxHeight: 12,
        borderRadius: 6,
        padding: 8,
      },
    },
    tooltip: { enabled: true },
  },
};

const fmtMMSS = (ts) => {
    const d = new Date(ts);
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return `${mm}:${ss}`;
};

export function timeOptions({ unit='second', xMin, xMax, extraScales, extra={} } = {}) {
    const isLast = (ctx) => (
        ctx?.type === 'data' &&
        ctx?.datasetIndex != null &&
        ctx?.dataIndex != null &&
        ctx.chart?.data?.datasets?.[ctx.datasetIndex]?.data &&
        ctx.dataIndex === ctx.chart.data.datasets[ctx.datasetIndex].data.length - 1
    );
  return {
    ...baseOptions,
    parsing: false,
    animations: {
        x: {
            duration: (ctx) => isLast(ctx) ? 350 : 0,
            // easing이나 from을 커스텀하고 싶으면 여기에 추가 가능
        },
        y: {
            duration: (ctx) => isLast(ctx) ? 350 : 0,
        },
        // 선 자체(라인 엘리먼트) 재계산 애니메이션 최소화
        tension: { duration: 0 },
        borderColor: { duration: 0 },
        borderWidth: { duration: 0 },
    },
    scales: {
      x: {
        type: 'time',
        time: {
          unit,
          // 5초 간격 스트림이므로 그리드/틱은 더 듬성듬성:
          stepSize: 10,                 // 10초 단위로 눈금(원하시면 15/30으로 조절)
          displayFormats: { second: 'mm:ss' },
        },
        min: xMin ?? (Date.now() - WINDOW_MS),
        max: xMax ?? Date.now(),
        grid: { display: false },
        ticks: {
            autoSkip: true,               // 너무 빽빽하면 자동 생략
            maxTicksLimit: 6,             // 최대 6개까지만 표시
            maxRotation: 0,               // 가로 글자 유지
            autoSkipPadding: 8,
            callback: (value) => fmtMMSS(value),
        },
      },
      y: { grid: { color: 'rgba(0,0,0,0.08)' } },
      ...extraScales,
    },
    ...extra,
  };
}


// 공통 appendPoint 구현 헬퍼
export function makeAppendPoint({ type, chartRef, setData }) {
  return (point, seriesIndex = 0) => {
    const nowTs = Date.now();
    const cutoff = nowTs - WINDOW_MS;
    const normPoint = { ...point };

    if (normPoint.x instanceof Date) normPoint.x = normPoint.x.getTime();
    else if (typeof normPoint.x === 'string') normPoint.x = Date.parse(normPoint.x);

    setData(prev => {
      if (!prev?.datasets?.length) return prev;
      const next = { ...prev, datasets: prev.datasets.map(ds => ({ ...ds })) };
      const target = next.datasets[seriesIndex];
      if (!target) return prev;

      const updated = [...(target.data || []), normPoint];
      target.data = updated.filter(p => (p.x >= cutoff));
      return next;
    });

    // 축 범위 업데이트
    if (chartRef.current) {
        chartRef.current.options.scales.x.min = cutoff;
        chartRef.current.options.scales.x.max = nowTs;
        chartRef.current.update();
    }
  };
}


// 공통 리사이즈 옵저버 훅
import { useEffect } from 'react';
export function useResizeAware(containerRef, chartRef) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => chartRef.current?.resize());
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef, chartRef]);
}

