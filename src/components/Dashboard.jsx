import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Box } from '@mui/material';
import AppBar from './TopBar';
import GridLayout from './GridLayout';
import '../styles/dashboard.css';

const initialLayout = [
  { i: 'a', x: 0, y: 0, w: 4, h: 3 },
  { i: 'b', x: 2, y: 0, w: 4, h: 3 },
];

function Dashboard() {
  const [layout, setLayout] = useState(initialLayout);

  const onLayoutChange = (newLayout) => {
    setLayout(newLayout);
  };

  const addChart = () => {
    const newId = uuidv4();
    const newItem = {
      i: newId,
      x: (layout.length * 2) % 12,
      y: Infinity,
      w: 2,
      h: 4,
    };
    setLayout([...layout, newItem]);
  };

  const removeChart = (id) => {
    console.log("hello");
    setLayout(layout.filter((item) => item.i !== id));
  };

  return (
    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <AppBar onAddChart={addChart} />
      <GridLayout 
        layout={layout}
        onLayoutChange={onLayoutChange}
        onRemoveChart={removeChart}
      />
    </Box>
  );
}

export default Dashboard;