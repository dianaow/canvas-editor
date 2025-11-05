import React from 'react';
import { Graphics, Container } from 'pixi.js';
import { Tool, FillToolOptions, ToolContext, Color } from '../types';
import { hexToNumber } from '../utils/colorUtils';

export const FillTool: Tool<FillToolOptions> = {
  config: {
    id: 'fill',
    name: 'Fill',
    icon: '',
  },
  defaultOptions: {
    color: '#ffffff',
  },
  onClick: (_x: number, _y: number, context: ToolContext, options: FillToolOptions) => {
    const layerContainer = new Container();
    const graphics = new Graphics();

    // Create a background rectangle that covers the entire canvas
    const colorNumber = hexToNumber(options.color);
    graphics.rect(0, 0, context.app.screen.width, context.app.screen.height);
    graphics.fill(colorNumber);

    layerContainer.addChild(graphics);
    context.currentLayer.addChild(layerContainer);
    context.addLayer('Background Fill', layerContainer);
  },
  renderControlPanel: (options: FillToolOptions, setOptions: (options: FillToolOptions) => void) => {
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
        <h3 style={{ marginBottom: '12px', fontSize: '14px', fontWeight: '600' }}>Fill Tool</h3>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', fontWeight: '500', color: '#666' }}>
            Color
          </label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <ColorButton
              color="#ffffff"
              selected={options.color === '#ffffff'}
              onClick={() => setOptions({ color: '#ffffff' })}
            />
            <ColorButton
              color="#f0f0f0"
              selected={options.color === '#f0f0f0'}
              onClick={() => setOptions({ color: '#f0f0f0' })}
            />
            <ColorButton
              color="#ff6b6b"
              selected={options.color === '#ff6b6b'}
              onClick={() => setOptions({ color: '#ff6b6b' })}
            />
            <ColorButton
              color="#4ecdc4"
              selected={options.color === '#4ecdc4'}
              onClick={() => setOptions({ color: '#4ecdc4' })}
            />
            <ColorButton
              color="#0088ff"
              selected={options.color === '#0088ff'}
              onClick={() => setOptions({ color: '#0088ff' })}
            />
            <ColorButton
              color="#ffd93d"
              selected={options.color === '#ffd93d'}
              onClick={() => setOptions({ color: '#ffd93d' })}
            />
          </div>
        </div>
      </div>
    );
  },
};
