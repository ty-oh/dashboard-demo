// src/components/ChartRenderer.jsx
import React, { forwardRef } from 'react';
import TimeLineAreaChart from './charts/TimeLineAreaChart';
import TimeBarChart from './charts/TimeBarChart';
import TimeStackedBarChart from './charts/TimeStackedBarChart';
import MixedBarLineChart from './charts/MixedBarLineChart';
import ScatterChartTS from './charts/ScatterChartTS';
import BubbleChartTS from './charts/BubbleChartTS';
import PieLikeChart from './charts/PieLikeChart';
import HBarCategoryChart from './charts/HBarCategoryChart';

const ChartRenderer = forwardRef(function ChartRenderer({ chartName }, ref) {
  switch (chartName) {
    case 'Line Chart':           return <TimeLineAreaChart ref={ref} variant="line" />;
    case 'Area Chart':           return <TimeLineAreaChart ref={ref} variant="area" />;
    case 'Bar Chart':            return <TimeBarChart ref={ref} />;
    case 'Stacked Bar':          return <TimeStackedBarChart ref={ref} />;
    case 'Horizontal Bar':       return <HBarCategoryChart ref={ref} />;
    case 'Mixed (Bar + Line)':   return <MixedBarLineChart ref={ref} />;
    case 'Scatter':              return <ScatterChartTS ref={ref} />;
    case 'Bubble':               return <BubbleChartTS ref={ref} />;
    case 'Pie Chart':            return <PieLikeChart ref={ref} variant="pie" />;
    case 'Doughnut':             return <PieLikeChart ref={ref} variant="doughnut" />;
    case 'Polar Area':           return <PieLikeChart ref={ref} variant="polarArea" />;
    case 'Radar':                return <PieLikeChart ref={ref} variant="radar" />;
    default:                     return <TimeBarChart ref={ref} />; // fallback
  }
});

export default ChartRenderer;
