import React from 'react';
import { Tool, ToolOptions } from '../types';

interface ControlPanelProps {
  selectedTool: Tool<any> | null;
  toolOptions: ToolOptions | null;
  onUpdateOptions: (toolId: string, options: ToolOptions) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ selectedTool, toolOptions, onUpdateOptions }) => {
  if (!selectedTool || !selectedTool.renderControlPanel || !toolOptions) {
    return null;
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: '80px',
        left: '16px',
        zIndex: 10,
        maxWidth: '280px',
        pointerEvents: 'auto',
      }}
    >
      {selectedTool.renderControlPanel(toolOptions, (newOptions) => {
        onUpdateOptions(selectedTool.config.id, newOptions);
      })}
    </div>
  );
};
