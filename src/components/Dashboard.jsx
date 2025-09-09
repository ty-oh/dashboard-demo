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
    
    const newItem = {
      i: newId,
      x: (layout.length * 2) % 12,
      y: Infinity,
      w: 2,
      h: 4,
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