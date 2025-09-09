import React, { forwardRef, useRef, useState, useImperativeHandle, useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import { baseOptions, HEX, rgba } from '../../charts/common';

const HBarCategoryChart = forwardRef(function HBarCategoryChart(_props, ref) {
  const [data, setData] = useState(() => ({
    labels: ['A','B','C','D'],
    datasets: [
      {
        label: 'Series',
        data: [30, 50, 20, 40],
        backgroundColor: [0,1,2,3].map(i => rgba(HEX[i], 0.18)),
        borderColor: [0,1,2,3].map(i => HEX[i]),
        borderWidth: 2,
      },
    ],
  }));

  const options = useMemo(() => ({
    ...baseOptions,
    indexAxis: 'y',                 // ✅ 가로 막대
    scales: {
      x: { grid: { color: 'rgba(0,0,0,0.08)' } },
      y: { grid: { display: false } },
    },
  }), []);

  const chartRef = useRef(null);

  useImperativeHandle(ref, () => ({
    updateCategoriesValues: (categories, values) => {
      setData(prev => ({
        ...prev,
        labels: categories,
        datasets: [{
          ...prev.datasets[0],
          data: values,
          backgroundColor: values.map((_, i) => rgba(HEX[i % HEX.length], 0.18)),
          borderColor: values.map((_, i) => HEX[i % HEX.length]),
        }],
      }));
      chartRef.current?.update('none');
    },
    appendPoint: () => {},
  }), []);

  return (
    <div style={{ position:'relative', width:'100%', height:'100%' }}>
      <Bar ref={chartRef} data={data} options={options} style={{ width:'100%', height:'100%' }} resizeDelay={0} />
    </div>
  );
});

export default HBarCategoryChart;
