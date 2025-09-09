import React, { forwardRef, useRef, useState, useImperativeHandle } from 'react';
import { Pie, Doughnut, PolarArea, Radar } from 'react-chartjs-2';
import { HEX, rgba, baseOptions } from '../../charts/common';

const PieLikeChart = forwardRef(function PieLikeChart({ variant = 'pie' }, ref) {
  const [data, setData] = useState({
    labels: ['A','B','C','D','E'],
    datasets: [{
      data: [12,19,8,15,10],
      backgroundColor: HEX.map((c)=>rgba(c,0.18)),
      borderColor: HEX,
      borderWidth: 2,
    }],
  });
  const chartRef = useRef(null);

  // 서버에서 전체 세트(categories, values) 들어오면 교체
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
    appendPoint: () => {}, // 비시계열에서는 사용 안 함 (호환용 no-op)
  }), []);

  const ChartCmp =
    variant === 'pie' ? Pie :
    variant === 'doughnut' ? Doughnut :
    variant === 'polarArea' ? PolarArea : Radar;

  return (
    <div style={{ position:'relative', width:'100%', height:'100%' }}>
      <ChartCmp ref={chartRef} data={data} options={baseOptions} style={{ width:'100%', height:'100%' }} resizeDelay={0} />
    </div>
  );
});

export default PieLikeChart;
