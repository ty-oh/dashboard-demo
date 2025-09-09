import React, { forwardRef, useMemo, useRef, useState, useImperativeHandle } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  makeTimeSeries, fill, stroke, timeOptions,
  useResizeAware, makeAppendPoint, POINTS, STEP_MS,
} from '../../charts/common';

const TimeStackedBarChart = forwardRef(function TimeStackedBarChart(_props, ref) {
  const now = Date.now();
  const [data, setData] = useState(() => ({
    datasets: [
      { label: 'A', data: makeTimeSeries(POINTS, STEP_MS, now), backgroundColor: fill(0), borderColor: stroke(0), borderWidth: 2 },
      { label: 'B', data: makeTimeSeries(POINTS, STEP_MS, now), backgroundColor: fill(1), borderColor: stroke(1), borderWidth: 2 },
      { label: 'C', data: makeTimeSeries(POINTS, STEP_MS, now), backgroundColor: fill(2), borderColor: stroke(2), borderWidth: 2 },
    ],
  }));

  // ✅ timeOptions를 만든 뒤 필요한 옵션만 merge (tick 설정 유지)
  const options = useMemo(() => {
    const base = timeOptions();
    base.scales.x = { ...base.scales.x, stacked: true, grid: { display: false } };
    base.scales.y = { ...base.scales.y, stacked: true };
    return base;
  }, []);

  const chartRef = useRef(null);
  const containerRef = useRef(null);
  useResizeAware(containerRef, chartRef);

  useImperativeHandle(ref, () => ({
    appendPoint: makeAppendPoint({ type: 'stackedBar', chartRef, setData }),
  }), []);

  return (
    <div ref={containerRef} style={{ position:'relative', width:'100%', height:'100%' }}>
      <Bar ref={chartRef} data={data} options={options} style={{ width:'100%', height:'100%' }} resizeDelay={0} />
    </div>
  );
});

export default TimeStackedBarChart;
