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

const chartTypes = [
  { id: 'bar', label: 'Bar Chart' },
  { id: 'line', label: 'Line Chart' },
  { id: 'pie', label: 'Pie Chart' },
  { id: 'area', label: 'Area Chart' },
];

const ChartSelectionModal = ({ open, onClose, onSelectChart }) => {
  const [selectedChart, setSelectedChart] = useState('');

  const handleConfirm = () => {
    if (selectedChart) {
      onSelectChart(selectedChart);
      setSelectedChart('');
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>차트 선택</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2}>
          {chartTypes.map((chart) => (
            <Grid item xs={6} key={chart.id}>
              <Card
                variant="outlined"
                sx={{
                  border:
                    selectedChart === chart.label
                      ? '2px solid #3498db'
                      : '1px solid #ddd',
                  borderRadius: 2,
                  transition: '0.3s',
                }}
              >
                <CardActionArea onClick={() => setSelectedChart(chart.label)}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                      {chart.label}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>취소</Button>
        <Button
          onClick={handleConfirm}
          disabled={!selectedChart}
          sx={{
            backgroundColor: '#3498db',
            color: '#fff',
            '&:hover': { backgroundColor: '#2980b9' },
          }}
        >
          확인
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ChartSelectionModal;