import React from 'react';
import { Responsive, WidthProvider } from 'react-grid-layout';
import GridItem from './GridItem';
import { Box } from '@mui/material';
import 'react-grid-layout/css/styles.css';

const ResponsiveGridLayout = WidthProvider(Responsive);

function GridLayout({ layout, onLayoutChange, onRemoveChart }) {
  return (
    <Box sx={{ flexGrow: 1 }}>
      <ResponsiveGridLayout
        className="layout"
        layouts={{ lg: layout }}
        breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
        cols={{ lg: 24, md: 10, sm: 6, xs: 4, xxs: 2 }}
        rowHeight={10}
        onLayoutChange={onLayoutChange}
        compactType="vertical"
        isResizable
        // dragHandleClassName="draggable-handle"
        draggableHandle=".draggable-handle"
      >
        {layout.map(({i, chartName}) => (
          <div key={i}>
            <GridItem 
              id={i} 
              onRemoveChart={onRemoveChart} 
              chartName={chartName}
            />
          </div>
        ))}
      </ResponsiveGridLayout>
    </Box>
  );
}

export default GridLayout;