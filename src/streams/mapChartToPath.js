// src/streams/mapChartToPath.js
export default function mapChartToPath(chartName) {
  switch (chartName) {
    case 'Line Chart':           return 'line';
    case 'Area Chart':           return 'area';
    case 'Bar Chart':            return 'bar';
    case 'Horizontal Bar':       return 'hbar';
    case 'Stacked Bar':          return 'stackedBar';
    case 'Mixed (Bar + Line)':   return 'mixed';
    case 'Scatter':              return 'scatter';
    case 'Bubble':               return 'bubble';
    case 'Pie Chart':            return 'pie';
    case 'Doughnut':             return 'doughnut';
    case 'Polar Area':           return 'polarArea';
    case 'Radar':                return 'radar';
    default:                     return 'line';
  }
}
