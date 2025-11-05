import React from 'react';
import { Graphics, Container } from 'pixi.js';
import { Tool, BrushToolOptions, ToolContext, Color } from '../types';
import { hexToNumber } from '../utils/colorUtils';

interface BrushState {
  currentGraphics: Graphics;
  lastX: number;
  lastY: number;
}

const TOOL_ID = 'brush';

const getState = (context: ToolContext): BrushState | null => {
  return context.toolState.get(TOOL_ID) || null;
};

const setState = (context: ToolContext, state: BrushState | null) => {
  if (state === null) {
    context.toolState.delete(TOOL_ID);
  } else {
    context.toolState.set(TOOL_ID, state);
  }
};

export const BrushTool: Tool<BrushToolOptions> = {
  config: {
    id: TOOL_ID,
    name: 'Brush',
    icon: '',
  },
  defaultOptions: {
    color: '#000000',
    size: 5,
  },
  onDragStart: (x: number, y: number, context: ToolContext, options: BrushToolOptions) => {
    const currentGraphics = new Graphics();
    context.currentLayer.addChild(currentGraphics);

    const state: BrushState = {
      currentGraphics,
      lastX: x,
      lastY: y,
    };
    setState(context, state);

    // Draw initial point
    const colorNumber = hexToNumber(options.color);
    currentGraphics.circle(x, y, options.size / 2);
    currentGraphics.fill(colorNumber);
  },
  onDragMove: (x: number, y: number, context: ToolContext, options: BrushToolOptions) => {
    const state = getState(context);
    if (!state) return;

    // Draw line from last position to current position
    const colorNumber = hexToNumber(options.color);
    state.currentGraphics.moveTo(state.lastX, state.lastY);
    state.currentGraphics.lineTo(x, y);
    state.currentGraphics.stroke({ width: options.size, color: colorNumber, cap: 'round', join: 'round' });

    // Update state
    state.lastX = x;
    state.lastY = y;
    setState(context, state);
  },
  onDragEnd: (_x: number, _y: number, context: ToolContext, _options: BrushToolOptions) => {
    const state = getState(context);
    if (!state) return;

    const layerContainer = new Container();
    layerContainer.addChild(state.currentGraphics);
    context.currentLayer.addChild(layerContainer);
    context.addLayer('Brush Stroke', layerContainer);
    
    // Clear state
    setState(context, null);
  },
  renderControlPanel: (options: BrushToolOptions, setOptions: (options: BrushToolOptions) => void) => {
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

    return (
      <div style={{ padding: '16px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <h3 style={{ marginBottom: '12px', fontSize: '14px', fontWeight: '600' }}>Brush Tool</h3>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', fontWeight: '500', color: '#666' }}>
            Color
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <ColorButton
              color="#000000"
              selected={options.color === '#000000'}
              onClick={() => setOptions({ ...options, color: '#000000' })}
            />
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
          </div>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', fontWeight: '500', color: '#666' }}>
            Size: {options.size}px
          </label>
          <input
            type="range"
            min="2"
            max="20"
            value={options.size}
            onChange={(e) => setOptions({ ...options, size: parseInt(e.target.value) })}
            style={{ width: '100%' }}
          />
        </div>
      </div>
    );
  },
};
