// src/components/ChartRenderer.jsx
import React, { useMemo, useRef, useEffect } from 'react';
import {
  Bar, Line, Pie, Doughnut, PolarArea, Radar, Scatter, Bubble
} from 'react-chartjs-2';

const HEX = ['#4F46E5', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#14B8A6', '#3B82F6', '#22C55E', '#E11D48'];
const rgba = (hex, a = 1) => {
  const v = hex.replace('#', '');
  const r = parseInt(v.slice(0, 2), 16);
  const g = parseInt(v.slice(2, 4), 16);
  const b = parseInt(v.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};
const fill = (i) => rgba(HEX[i % HEX.length], 0.18);
const stroke = (i) => rgba(HEX[i % HEX.length], 1);

const labels = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const rand = (n=100)=>Math.floor(Math.random()*n);
const randomArray = (len=labels.length,n=100)=>Array.from({length: len}, ()=>rand(n));

function makeData(type) {
  switch (type) {
    case 'pie':
    case 'doughnut':
    case 'polarArea': {
      const data = randomArray();
      return {
        labels,
        datasets: [{
          data,
          backgroundColor: data.map((_, i) => fill(i)),
          borderColor: data.map((_, i) => stroke(i)),
          borderWidth: 2,
        }]
      };
    }
    case 'radar':
      return {
        labels,
        datasets: [
          {
            label: 'Series A',
            data: randomArray(),
            backgroundColor: fill(0),
            borderColor: stroke(0),
            pointBackgroundColor: stroke(0),
            borderWidth: 2,
            pointRadius: 2,
            fill: true,
          },
          {
            label: 'Series B',
            data: randomArray(),
            backgroundColor: fill(1),
            borderColor: stroke(1),
            pointBackgroundColor: stroke(1),
            borderWidth: 2,
            pointRadius: 2,
            fill: true,
          },
        ],
      };
    case 'scatter':
      return {
        datasets: [{
          label: 'Scatter A',
          data: Array.from({ length: 20 }, () => ({ x: rand(100), y: rand(100) })),
          showLine: false,
          backgroundColor: fill(0),
          borderColor: stroke(0),
          pointBackgroundColor: stroke(0),
        }],
      };
    case 'bubble':
      return {
        datasets: [{
          label: 'Bubble A',
          data: Array.from({ length: 15 }, () => ({ x: rand(100), y: rand(100), r: Math.max(4, rand(12)) })),
          backgroundColor: fill(0),
          borderColor: stroke(0),
        }],
      };
    case 'stackedBar':
      return {
        labels,
        datasets: [
          { label: 'A', data: randomArray(), backgroundColor: fill(0), borderColor: stroke(0), borderWidth: 2 },
          { label: 'B', data: randomArray(), backgroundColor: fill(1), borderColor: stroke(1), borderWidth: 2 },
          { label: 'C', data: randomArray(), backgroundColor: fill(2), borderColor: stroke(2), borderWidth: 2 },
        ],
      };
    case 'mixed':
      return {
        labels,
        datasets: [
          { type: 'bar', label: 'Bar', data: randomArray(), backgroundColor: fill(0), borderColor: stroke(0), borderWidth: 2 },
          { type: 'line', label: 'Line', data: randomArray(), borderColor: stroke(1), backgroundColor: fill(1), borderWidth: 2, pointRadius: 2, yAxisID: 'y1' },
        ],
      };
    case 'hbar':
    case 'bar':
      return {
        labels,
        datasets: [
          { label: 'Series A', data: randomArray(), backgroundColor: fill(0), borderColor: stroke(0), borderWidth: 2 },
          { label: 'Series B', data: randomArray(), backgroundColor: fill(1), borderColor: stroke(1), borderWidth: 2 },
        ],
      };
    case 'area':
    case 'line':
    default:
      return {
        labels,
        datasets: [
          {
            label: 'Series A',
            data: randomArray(),
            borderColor: stroke(0),
            backgroundColor: fill(0), // area일 때 채우기 사용
            borderWidth: 2,
            pointRadius: 2,
            fill: type === 'area',
          },
          {
            label: 'Series B',
            data: randomArray(),
            borderColor: stroke(1),
            backgroundColor: fill(1),
            borderWidth: 2,
            pointRadius: 2,
            fill: type === 'area',
          },
        ],
      };
  }
}

const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: true, position: 'bottom' },
    tooltip: { enabled: true },
  },
};

function optionsFor(type) {
  if (type === 'scatter' || type === 'bubble') {
    return {
      ...baseOptions,
      parsing: false,
      scales: {
        x: { type: 'linear', grid: { display: false } },
        y: { grid: { color: 'rgba(0,0,0,0.08)' } },
      },
    };
  }
  if (type === 'radar' || type === 'polarArea') return { ...baseOptions };
  if (type === 'stackedBar') {
    return {
      ...baseOptions,
      scales: {
        x: { stacked: true, grid: { display: false } },
        y: { stacked: true, grid: { color: 'rgba(0,0,0,0.08)' } },
      },
    };
  }
  if (type === 'mixed') {
    return {
      ...baseOptions,
      scales: {
        x: { grid: { display: false } },
        y:  { position: 'left',  grid: { color: 'rgba(0,0,0,0.08)' } },
        y1: { position: 'right', grid: { drawOnChartArea: false } },
      },
    };
  }
  if (type === 'hbar') {
    return {
      ...baseOptions,
      indexAxis: 'y',
      scales: {
        x: { grid: { color: 'rgba(0,0,0,0.08)' } },
        y: { grid: { display: false } },
      },
    };
  }
  return {
    ...baseOptions,
    scales: {
      x: { grid: { display: false } },
      y: { grid: { color: 'rgba(0,0,0,0.08)' } },
    },
  };
}

export default function ChartRenderer({ chartName }) {
  const type = useMemo(() => {
    switch (chartName) {
      case 'Bar Chart': return 'bar';
      case 'Horizontal Bar': return 'hbar';
      case 'Stacked Bar': return 'stackedBar';
      case 'Line Chart': return 'line';
      case 'Area Chart': return 'area';
      case 'Pie Chart': return 'pie';
      case 'Doughnut': return 'doughnut';
      case 'Polar Area': return 'polarArea';
      case 'Radar': return 'radar';
      case 'Scatter': return 'scatter';
      case 'Bubble': return 'bubble';
      case 'Mixed (Bar + Line)': return 'mixed';
      default: return 'bar';
    }
  }, [chartName]);

  const data = useMemo(() => makeData(type), [type]);
  const options = useMemo(() => optionsFor(type), [type]);

  // 리사이즈 대응(선택)
  const containerRef = useRef(null);
  const chartRef = useRef(null);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => chartRef.current?.resize());
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const chartProps = {
    ref: chartRef,
    data,
    options,
    style: { width: '100%', height: '100%' },
    resizeDelay: 0,
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', height: '100%' }}>
      {type === 'pie' && <Pie {...chartProps} />}
      {type === 'doughnut' && <Doughnut {...chartProps} />}
      {type === 'polarArea' && <PolarArea {...chartProps} />}
      {type === 'radar' && <Radar {...chartProps} />}
      {type === 'scatter' && <Scatter {...chartProps} />}
      {type === 'bubble' && <Bubble {...chartProps} />}
      {type === 'line' && <Line {...chartProps} />}
      {type === 'area' && <Line {...chartProps} />} {/* fill: true로 영역 */}
      {type === 'stackedBar' && <Bar {...chartProps} />}
      {type === 'mixed' && <Bar {...chartProps} />}  {/* datasets 내부에서 type 혼합 */}
      {['bar', 'hbar'].includes(type) && <Bar {...chartProps} />}
    </div>
  );
}
