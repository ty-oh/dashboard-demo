import React, { forwardRef, useMemo, useRef, useState, useImperativeHandle } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  makeTimeSeries, fill, stroke, timeOptions,
  useResizeAware, makeAppendPoint, POINTS, STEP_MS,
} from '../../charts/common';

const MixedBarLineChart = forwardRef(function MixedBarLineChart(_props, ref) {
  const now = Date.now();
  const [data, setData] = useState(() => ({
    datasets: [
      { type: 'bar',  label: 'Bar',  data: makeTimeSeries(POINTS, STEP_MS, now), backgroundColor: fill(0), borderColor: stroke(0), borderWidth: 2 },
      { type: 'line', label: 'Line', data: makeTimeSeries(POINTS, STEP_MS, now), borderColor: stroke(1), backgroundColor: fill(1), borderWidth: 2, pointRadius: 0, yAxisID: 'y1' },
    ],
  }));

  // ✅ timeOptions 기반으로 y, y1만 추가 (tick 설정 유지)
  const options = useMemo(() => {
    const base = timeOptions();
    base.scales.x = { ...base.scales.x, grid: { display: false } };
    base.scales.y  = { ...base.scales.y, position: 'left' };
    base.scales.y1 = { position: 'right', grid: { drawOnChartArea: false } };
    return base;
  }, []);

  const chartRef = useRef(null);
  const containerRef = useRef(null);
  useResizeAware(containerRef, chartRef);

  useImperativeHandle(ref, () => ({
    appendPoint: makeAppendPoint({ type: 'mixed', chartRef, setData }),
  }), []);

  return (
    <div ref={containerRef} style={{ position:'relative', width:'100%', height:'100%' }}>
      <Bar ref={chartRef} data={data} options={options} style={{ width:'100%', height:'100%' }} resizeDelay={0} />
    </div>
  );
});

export default MixedBarLineChart;
