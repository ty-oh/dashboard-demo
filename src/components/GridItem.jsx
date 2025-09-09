// src/components/GridItem.jsx
import React, { useCallback, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, IconButton, Typography, Box } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ChartRenderer from './ChartRenderer';
import DataGridRenderer from './DataGridRenderer';
import useWebSocketStream from '../hooks/useWebSocketStream';
import mapChartToPath from '../streams/mapChartToPath';

function GridItem({ item, onRemoveChart }) {
  const { i: id, kind = 'chart', chartName, title } = item || {};
  const [isHovered, setIsHovered] = useState(false);
  const widgetRef = useRef(null); // 차트/그리드 공용 ref

  const isDataGrid = kind === 'datagrid' || chartName === 'Data Grid';

  const proto = typeof window !== 'undefined' && window.location?.protocol === 'https:' ? 'wss' : 'ws';
  const host = (typeof window !== 'undefined' && window.location?.hostname) || 'localhost';
  const port = 4000;

  // ✅ DataGrid면 /datagrid, 차트면 기존 경로
  const path = isDataGrid ? 'datagrid' : mapChartToPath(chartName);
  const streamUrl = `${proto}://${host}:${port}/${path}`;

  const isPieLike = ['Pie Chart','Doughnut','Polar Area','Radar'].includes(chartName);
  const isHBar = chartName === 'Horizontal Bar';
  const isCategorySet = isPieLike || isHBar;

  const handleMessage = useCallback((msg) => {
    if (isDataGrid) {
      // ✅ DataGrid 스트림: op(rows/ids) 적용
      widgetRef.current?.applyOps?.(msg);
      return;
    }

    // 차트 스트림 로직 (기존)
    if (isCategorySet && Array.isArray(msg?.categories) && Array.isArray(msg?.values)) {
      widgetRef.current?.updateCategoriesValues?.(msg.categories, msg.values);
      return;
    }

    const seriesIndex = Number.isInteger(msg?.series) ? msg.series : 0;
    const point = {};
    const tx = (typeof msg?.x !== 'undefined') ? msg.x : msg?.ts;
    if (typeof tx !== 'undefined') point.x = tx;
    if (typeof msg?.y !== 'undefined') point.y = msg.y;
    if (typeof msg?.r !== 'undefined') point.r = msg.r;

    if (typeof point.x !== 'undefined' || typeof point.y !== 'undefined') {
      widgetRef.current?.appendPoint?.(point, seriesIndex);
    }
  }, [isCategorySet, isDataGrid, chartName]);

  const { status } = useWebSocketStream(streamUrl, { onMessage: handleMessage, enabled: true });

  return (
    <Card
      sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardHeader
        title={
          <Typography variant="subtitle2">
            {title || chartName || `Item ${id?.slice?.(0, 4)}`}
          </Typography>
        }
        className="draggable-handle"
        sx={{
          cursor: isHovered ? 'grab' : 'default',
          backgroundColor: isHovered ? '#ecf0f1' : 'transparent',
          p: '4px 8px',
          transition: 'background-color 0.3s',
        }}
      />
      <Box sx={{ position: 'absolute', top: 0, right: 0, display: 'flex', alignItems: 'center', p: '4px', opacity: isHovered ? 1 : 0, transition: 'opacity 0.3s' }}>
        <IconButton aria-label="menu" size="small" sx={{ p: 0 }}>
          <MenuIcon fontSize="small" />
        </IconButton>
        <IconButton aria-label="delete" size="small" sx={{ p: 0 }} onClick={(e) => { e.preventDefault(); e.stopPropagation(); onRemoveChart(id); }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <CardContent sx={{ flex: 1, p: 1, '&:last-child': { pb: 1 }, display: 'flex', minHeight: 0 }}>
        <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
          {isDataGrid ? (
            <DataGridRenderer ref={widgetRef} />
          ) : (
            <ChartRenderer ref={widgetRef} chartName={chartName} />
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

export default GridItem;
