import React from 'react';
import { AppBar, Toolbar, Typography, Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

function TopBar({ onAddChart }) {
  return (
    <AppBar 
      position="static" 
      sx={{ 
        backgroundColor: '#2c3e50',
        boxShadow: 'none'
      }}
    >
      <Toolbar sx={{ minHeight: '64px' }}>
        <Typography 
          variant="h6" 
          component="div" 
          sx={{ flexGrow: 1, color: '#ecf0f1' }}
        >
          차트 모니터링 데모
        </Typography>
        <Button 
          variant="contained"
          sx={{ 
            backgroundColor: '#3498db',
            color: '#fff',
            '&:hover': {
              backgroundColor: '#2980b9',
            },
          }}
          startIcon={<AddIcon />}
          onClick={onAddChart}
        >
          차트 추가
        </Button>
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;