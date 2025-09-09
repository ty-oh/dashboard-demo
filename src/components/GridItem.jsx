import React, { useState } from 'react';
import { Card, CardContent, CardHeader, IconButton, Typography, Box } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ChartRenderer from './ChartRenderer';

function GridItem({ id, onRemoveChart, chartName }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Card sx={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      position: 'relative',
    }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardHeader
        title={<Typography variant="subtitle2">{`Chart ${id.slice(0, 4)}`}</Typography>}
        className="draggable-handle"
        sx={{
          cursor: isHovered ? 'grab' : 'default',
          backgroundColor: isHovered ? '#ecf0f1' : 'transparent',
          padding: '4px 8px',
          transition: 'background-color 0.3s',
        }}
      />
      <Box 
        sx={{
          position: 'absolute',
          top: 0,
          right: 0,
          display: 'flex',
          alignItems: 'center',
          padding: '4px',
          opacity: isHovered ? 1 : 0,
          transition: 'opacity 0.3s',
        }}
      >
        <IconButton aria-label="menu" size="small" sx={{ padding: 0 }}>
          <MenuIcon fontSize="small" />
        </IconButton>
        <IconButton 
          aria-label="delete" 
          size="small" 
          sx={{ padding: 0 }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation(); // 이벤트 버블링 방지
            onRemoveChart(id);
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>
      <CardContent sx={{ 
        flex: 1,
        p: 1,
        display: 'flex',
        minHeight: 0, 
      }}>
        <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
          <ChartRenderer chartName={chartName} />
        </Box>
      </CardContent>
    </Card>
  );
}

export default GridItem;
