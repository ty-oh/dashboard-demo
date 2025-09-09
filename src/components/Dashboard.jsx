import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Box } from '@mui/material';
import AppBar from './TopBar';
import GridLayout from './GridLayout';
import '../styles/dashboard.css';
import ChartSelectionModal from './ChartSelectionModal';

const initialLayout = [
  { i: 'a', x: 0, y: 0, w: 4, h: 20, chartName: 'Bar Chart' },
  { i: 'b', x: 4, y: 0, w: 4, h: 20, chartName: 'Line Chart' },
];

function Dashboard() {
  const [layout, setLayout] = useState(initialLayout);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const onLayoutChange = (newLayout) => {
    setLayout((prev) =>
      newLayout.map((item) => {
        const prevItem = prev.find((p) => p.i === item.i);
        return { ...item, chartName: prevItem?.chartName ?? '' };
      })
    );
  };

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleAddChart = (chartName) => {
    const newId = uuidv4();
    const COLS = 24;          // GridLayout의 lg 컬럼 수와 일치
    const DEFAULT_W = 6;      // 1/4 폭
    const DEFAULT_H = 24; 

    const newItem = {
      i: newId,
      x: (layout.length * DEFAULT_W) % COLS,
      y: Infinity,
      w: DEFAULT_W,
      h: DEFAULT_H,
      chartName: chartName,
    };
    setLayout([...layout, newItem]);
  };

  const removeChart = (id) => {
    setLayout(layout.filter((item) => item.i !== id));
  };

  return (
    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <AppBar onAddChart={handleOpenModal} />
      <GridLayout 
        layout={layout}
        onLayoutChange={onLayoutChange}
        onRemoveChart={removeChart}
      />
      <ChartSelectionModal 
        open={isModalOpen}
        onClose={handleCloseModal}
        onSelectChart={handleAddChart}
      />
    </Box>
  );
}

export default Dashboard;