// src/components/ChartRenderer.jsx
import React, { useMemo, useRef, useEffect } from 'react';
import { Bar, Line, Pie } from 'react-chartjs-2';

const labels = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

function makeData({ type = 'bar' }) {
  const base = Array.from({ length: labels.length }, () => Math.floor(Math.random() * 100));
  if (type === 'pie') {
    return { labels, datasets: [{ data: base }] };
  }
  return {
    labels,
    datasets: [{ label: 'Series A', data: base, fill: type === 'area', borderWidth: 2, pointRadius: 2 }],
  };
}

const commonOptions = {
  responsive: true,
  maintainAspectRatio: false, // 부모 높이에 맞추기 위해 반드시 false
  plugins: { legend: { display: true, position: 'bottom' }, tooltip: { enabled: true } },
  scales: { x: { grid: { display: false } }, y: { grid: { color: 'rgba(0,0,0,0.08)' } } },
};

export default function ChartRenderer({ chartName }) {
  const type = useMemo(() => {
    switch (chartName) {
      case 'Bar Chart': return 'bar';
      case 'Line Chart': return 'line';
      case 'Pie Chart': return 'pie';
      case 'Area Chart': return 'area';
      default: return 'bar';
    }
  }, [chartName]);

  const data = useMemo(() => makeData({ type }), [type]);

  const containerRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const ro = new ResizeObserver(() => {
      // react-chartjs-2 v5: ref.current는 ChartJS 인스턴스
      chartRef.current?.resize();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const chartProps = {
    ref: chartRef,
    data,
    options: commonOptions,
    style: { width: '100%', height: '100%' },
    resizeDelay: 0,
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', height: '100%' }}>
      {type === 'pie' ? (
        <Pie {...chartProps} />
      ) : type === 'line' || type === 'area' ? (
        <Line {...chartProps} />
      ) : (
        <Bar {...chartProps} />
      )}
    </div>
  );
}
