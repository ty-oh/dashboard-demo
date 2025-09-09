import React, { forwardRef, useMemo, useRef, useState, useImperativeHandle } from 'react';
import { Line } from 'react-chartjs-2';
import { makeTimeSeries, fill, stroke, timeOptions, useResizeAware, makeAppendPoint, POINTS, STEP_MS } from '../../charts/common';

const TimeLineAreaChart = forwardRef(function TimeLineAreaChart({ variant = 'line' }, ref) {
  const isArea = variant === 'area';
  const now = Date.now();
  const [data, setData] = useState(() => ({
    datasets: [
      { label: 'Series A', data: makeTimeSeries(POINTS, STEP_MS, now), borderColor: stroke(0), backgroundColor: fill(0), borderWidth: 2, pointRadius: 0, fill: isArea },
      { label: 'Series B', data: makeTimeSeries(POINTS, STEP_MS, now), borderColor: stroke(1), backgroundColor: fill(1), borderWidth: 2, pointRadius: 0, fill: isArea },
    ],
  }));
  const options = useMemo(() => timeOptions(), []);
  const chartRef = useRef(null);
  const containerRef = useRef(null);
  useResizeAware(containerRef, chartRef);

  useImperativeHandle(ref, () => ({ appendPoint: makeAppendPoint({ type: 'line', chartRef, setData }) }), []);

  return (
    <div ref={containerRef} style={{ position:'relative', width:'100%', height:'100%' }}>
      <Line 
        ref={chartRef} 
        data={data} 
        options={options} 
        style={{ width:'100%', height:'100%' }} 
         />
    </div>
  );
});

export default TimeLineAreaChart;
