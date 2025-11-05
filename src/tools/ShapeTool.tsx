import React from 'react';
import { Graphics, Container } from 'pixi.js';
import { Tool, ShapeToolOptions, ToolContext, ShapeType, Color } from '../types';
import { hexToNumber } from '../utils/colorUtils';

interface ShapeState {
  currentGraphics: Graphics;
  startX: number;
  startY: number;
}

const TOOL_ID = 'shape';

const getState = (context: ToolContext): ShapeState | null => {
  return context.toolState.get(TOOL_ID) || null;
};

const setState = (context: ToolContext, state: ShapeState | null) => {
  if (state === null) {
    context.toolState.delete(TOOL_ID);
  } else {
    context.toolState.set(TOOL_ID, state);
  }
};

const drawShape = (
  graphics: Graphics,
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  options: ShapeToolOptions
) => {
  const colorNumber = hexToNumber(options.color);
  
  switch (options.shape) {
    case 'circle': {
      // Calculate radius as distance from start to current position
      const dx = endX - startX;
      const dy = endY - startY;
      const radius = Math.sqrt(dx * dx + dy * dy);
      
      graphics.circle(startX, startY, radius);
      graphics.fill(colorNumber);
      break;
    }
    case 'rectangle': {
      // Calculate width and height from start and end positions
      const minX = Math.min(startX, endX);
      const minY = Math.min(startY, endY);
      const maxX = Math.max(startX, endX);
      const maxY = Math.max(startY, endY);
      const width = maxX - minX;
      const height = maxY - minY;
      
      graphics.rect(minX, minY, width, height);
      graphics.fill(colorNumber);
      break;
    }
    case 'line': {
      // Draw line from start to end position
      graphics.moveTo(startX, startY);
      graphics.lineTo(endX, endY);
      graphics.stroke({ width: 4, color: colorNumber });
      break;
    }
  }
};

export const ShapeTool: Tool<ShapeToolOptions> = {
  config: {
    id: TOOL_ID,
    name: 'Shape',
    icon: '',
  },
  defaultOptions: {
    shape: 'circle',
    color: '#0088ff',
  },
  onDragStart: (x: number, y: number, context: ToolContext, options: ShapeToolOptions) => {
    const currentGraphics = new Graphics();
    context.currentLayer.addChild(currentGraphics);
    
    const state: ShapeState = {
      currentGraphics,
      startX: x,
      startY: y,
    };
    setState(context, state);
    
    // Draw initial shape at starting position
    drawShape(currentGraphics, x, y, x, y, options);
  },
  onDragMove: (x: number, y: number, context: ToolContext, options: ShapeToolOptions) => {
    const state = getState(context);
    if (!state) return;
    
    // Clear and redraw shape with new size
    state.currentGraphics.clear();
    drawShape(state.currentGraphics, state.startX, state.startY, x, y, options);
  },
  onDragEnd: (_x: number, _y: number, context: ToolContext, options: ShapeToolOptions) => {
    const state = getState(context);
    if (!state) return;

    const layerContainer = new Container();
    layerContainer.addChild(state.currentGraphics);
    context.currentLayer.addChild(layerContainer);
    context.addLayer(`${options.shape}`, layerContainer);
    
    // Clear state
    setState(context, null);
  },
  renderControlPanel: (options: ShapeToolOptions, setOptions: (options: ShapeToolOptions) => void) => {

    const ColorButton: React.FC<{ color: Color; selected: boolean; onClick: () => void }> = ({
      color,
      selected,
      onClick,
    }) => (
      <button
        onClick={onClick}
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '4px',
          backgroundColor: color,
          border: selected ? '3px solid #333' : '2px solid #ccc',
          cursor: 'pointer',
          transition: 'all 0.2s',
        }}
      />
    );

    const ShapeButton: React.FC<{
      shape: ShapeType;
      selected: boolean;
      onClick: () => void;
    }> = ({ shape, selected, onClick }) => (
      <button
        onClick={onClick}
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '4px',
          backgroundColor: selected ? '#e0e0e0' : 'white',
          border: selected ? '2px solid #333' : '1px solid #ccc',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '20px',
          transition: 'all 0.2s',
        }}
      >
        {shape === 'circle' && '●'}
        {shape === 'rectangle' && '■'}
        {shape === 'line' && '╱'}
      </button>
    );

    return (
      <div style={{ padding: '16px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <h3 style={{ marginBottom: '12px', fontSize: '14px', fontWeight: '600' }}>Shape Tool</h3>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', fontWeight: '500', color: '#666' }}>
            Color
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <ColorButton
              color="#ff6b6b"
              selected={options.color === '#ff6b6b'}
              onClick={() => setOptions({ ...options, color: '#ff6b6b' })}
            />
            <ColorButton
              color="#4ecdc4"
              selected={options.color === '#4ecdc4'}
              onClick={() => setOptions({ ...options, color: '#4ecdc4' })}
            />
            <ColorButton
              color="#0088ff"
              selected={options.color === '#0088ff'}
              onClick={() => setOptions({ ...options, color: '#0088ff' })}
            />
            <ColorButton
              color="#ffd93d"
              selected={options.color === '#ffd93d'}
              onClick={() => setOptions({ ...options, color: '#ffd93d' })}
            />
          </div>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', fontWeight: '500', color: '#666' }}>
            Shape
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <ShapeButton
              shape="circle"
              selected={options.shape === 'circle'}
              onClick={() => setOptions({ ...options, shape: 'circle' })}
            />
            <ShapeButton
              shape="rectangle"
              selected={options.shape === 'rectangle'}
              onClick={() => setOptions({ ...options, shape: 'rectangle' })}
            />
            <ShapeButton
              shape="line"
              selected={options.shape === 'line'}
              onClick={() => setOptions({ ...options, shape: 'line' })}
            />
          </div>
        </div>
      </div>
    );
  },
};

