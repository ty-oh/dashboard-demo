import React, { forwardRef, useMemo, useRef, useState, useImperativeHandle } from 'react';
import { Bar } from 'react-chartjs-2';
import { makeTimeSeries, fill, stroke, timeOptions, useResizeAware, makeAppendPoint, POINTS, STEP_MS } from '../../charts/common';

const TimeBarChart = forwardRef(function TimeBarChart(_props, ref) {
  const now = Date.now();
  const [data, setData] = useState(() => ({
    datasets: [
      { label: 'Series A', data: makeTimeSeries(POINTS, STEP_MS, now), backgroundColor: fill(0), borderColor: stroke(0), borderWidth: 2 },
      { label: 'Series B', data: makeTimeSeries(POINTS, STEP_MS, now), backgroundColor: fill(1), borderColor: stroke(1), borderWidth: 2 },
    ],
  }));
  const options = useMemo(() => timeOptions(), []);
  const chartRef = useRef(null);
  const containerRef = useRef(null);
  useResizeAware(containerRef, chartRef);

  useImperativeHandle(ref, () => ({ appendPoint: makeAppendPoint({ type: 'bar', chartRef, setData }) }), []);

  return (
    <div ref={containerRef} style={{ position:'relative', width:'100%', height:'100%' }}>
      <Bar ref={chartRef} data={data} options={options} style={{ width:'100%', height:'100%' }} resizeDelay={0} />
    </div>
  );
});

export default TimeBarChart;
