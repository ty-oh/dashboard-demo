import React, { useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Box } from '@mui/material';
import TopBar from './TopBar';
import GridLayout from './GridLayout';
import '../styles/dashboard.css';
import ChartSelectionModal from './ChartSelectionModal';
import { loadLayout, saveLayout } from '../util/layoutStorage';

const initialLayout = [
  { i: 'a', x: 0,  y: 0,  w: 8, h: 24, kind: 'chart', chartName: 'Bar Chart' },
  { i: 'b', x: 8,  y: 0,  w: 8, h: 24, kind: 'chart', chartName: 'Line Chart' },
];

function Dashboard() {
  const [layout, setLayout] = useState(() => loadLayout(initialLayout));
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => { saveLayout(layout); }, [layout]);

  // RGL 변경사항 병합 (커스텀 필드 유지)
  const onLayoutChange = (rglLayout) => {
    setLayout((prev) => {
      const map = new Map(prev.map((it) => [it.i, it]));
      return rglLayout.map((it) => ({ ...(map.get(it.i) || {}), ...it }));
    });
  };

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  // 모달에서 선택된 라벨로 분기
  const handleAddItem = (selected) => {
    const id = uuidv4();
    const common = { i: id, x: (layout.length * 6) % 24, y: Infinity };

    if (selected === 'Data Grid') {
      setLayout((prev) => [
        ...prev,
        { ...common, w: 10, h: 28, kind: 'datagrid', title: 'Data Grid' },
      ]);
    } else {
      setLayout((prev) => [
        ...prev,
        { ...common, w: 8, h: 22, kind: 'chart', chartName: selected },
      ]);
    }
    setIsModalOpen(false);
  };

  const removeItem = (id) => setLayout((prev) => prev.filter((it) => it.i !== id));

  return (
    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <TopBar onAddItem={handleOpenModal} />
      <GridLayout layout={layout} onLayoutChange={onLayoutChange} onRemoveChart={removeItem} />
      <ChartSelectionModal open={isModalOpen} onClose={handleCloseModal} onSelectChart={handleAddItem} />
    </Box>
  );
}

export default Dashboard;
