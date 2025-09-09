// src/charts/registerChartJS.js
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  TimeScale,           // (타임 스케일 쓸 때 필요, 실제 사용 시 date adapter도 설치하세요)
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  // Scales
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  TimeScale,

  // Elements
  BarElement,
  LineElement,
  PointElement,
  ArcElement,

  // Plugins
  Tooltip,
  Legend,
  Filler
);

// (선택) 타임 스케일 사용 시:
// npm i chartjs-adapter-date-fns
// import 'chartjs-adapter-date-fns';
