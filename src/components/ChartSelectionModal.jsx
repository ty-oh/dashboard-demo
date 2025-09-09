// src/components/ChartSelectionModal.jsx
import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Card,
  CardActionArea,
  CardContent,
  Typography,
} from '@mui/material';

// MUI 아이콘 import
import BarChartIcon from '@mui/icons-material/BarChart';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import PieChartIcon from '@mui/icons-material/PieChart';
import DonutLargeIcon from '@mui/icons-material/DonutLarge';
import BubbleChartIcon from '@mui/icons-material/BubbleChart';
import RadarIcon from '@mui/icons-material/TrackChanges'; // Radar 대체
import ScatterPlotIcon from '@mui/icons-material/ScatterPlot';
import StackedBarChartIcon from '@mui/icons-material/StackedBarChart';
import TimelineIcon from '@mui/icons-material/Timeline';
import HubIcon from '@mui/icons-material/Hub'; // Mixed 대체
import AcUnitIcon from '@mui/icons-material/AcUnit'; // Polar Area 대체
import TableChartIcon from '@mui/icons-material/TableChart'; // Data Grid 추가

// 아이템(차트 + 데이터) 목록
const itemTypes = [
  // Data
  { id: 'datagrid',  label: 'Data Grid',         icon: <TableChartIcon fontSize="large" /> },

  // Charts
  { id: 'bar',        label: 'Bar Chart',         icon: <BarChartIcon fontSize="large" /> },
  { id: 'hbar',       label: 'Horizontal Bar',    icon: <BarChartIcon fontSize="large" style={{ transform: 'rotate(90deg)' }} /> },
  { id: 'stackedBar', label: 'Stacked Bar',       icon: <StackedBarChartIcon fontSize="large" /> },
  { id: 'line',       label: 'Line Chart',        icon: <ShowChartIcon fontSize="large" /> },
  { id: 'area',       label: 'Area Chart',        icon: <TimelineIcon fontSize="large" /> },
  { id: 'scatter',    label: 'Scatter',           icon: <ScatterPlotIcon fontSize="large" /> },
//   { id: 'bubble',     label: 'Bubble',            icon: <BubbleChartIcon fontSize="large" /> },
  { id: 'mixed',      label: 'Mixed (Bar + Line)',icon: <HubIcon fontSize="large" /> },
  { id: 'pie',        label: 'Pie Chart',         icon: <PieChartIcon fontSize="large" /> },
  { id: 'doughnut',   label: 'Doughnut',          icon: <DonutLargeIcon fontSize="large" /> },
  { id: 'polarArea',  label: 'Polar Area',        icon: <AcUnitIcon fontSize="large" /> },
  { id: 'radar',      label: 'Radar',             icon: <RadarIcon fontSize="large" /> },
];

const ChartSelectionModal = ({ open, onClose, onSelectChart }) => {
  const [selected, setSelected] = useState('');

  const handleConfirm = () => {
    if (!selected) return;
    onSelectChart?.(selected); // 'Data Grid' 또는 각 차트 라벨 문자열
    setSelected('');
    onClose?.();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>아이템 선택</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2}>
          {itemTypes.map((item) => {
            const isActive = selected === item.label;
            return (
              <Grid item xs={6} sm={4} md={3} key={item.id}>
                <Card
                  variant="outlined"
                  sx={{
                    border: isActive ? '2px solid #3498db' : '1px solid #ddd',
                    borderRadius: 2,
                    transition: '0.2s',
                    boxShadow: isActive ? '0 0 0 2px rgba(52,152,219,0.15)' : 'none',
                  }}
                >
                  <CardActionArea onClick={() => setSelected(item.label)}>
                    <CardContent
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        py: 3,
                      }}
                    >
                      {item.icon}
                      <Typography variant="subtitle1" fontWeight={700} mt={1} align="center">
                        {item.label}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>취소</Button>
        <Button
          onClick={handleConfirm}
          disabled={!selected}
          variant="contained"
          sx={{ backgroundColor: '#3498db', '&:hover': { backgroundColor: '#2980b9' } }}
        >
          확인
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ChartSelectionModal;
