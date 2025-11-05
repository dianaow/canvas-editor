import React from 'react';
import { Tool } from '../types';

interface ToolbarProps {
  tools: Tool<any>[];
  selectedTool: Tool<any> | null;
  onSelectTool: (tool: Tool<any> | null) => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ tools, selectedTool, onSelectTool }) => {
  return (
    <div
      style={{
        display: 'flex',
        gap: '8px',
        padding: '12px 16px',
        backgroundColor: 'white',
        borderBottom: '1px solid #e0e0e0',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
      }}
    >
      {tools.map((tool) => (
        <button
          key={tool.config.id}
          onClick={() => onSelectTool(selectedTool?.config.id === tool.config.id ? null : tool)}
          style={{
            padding: '10px 16px',
            backgroundColor: selectedTool?.config.id === tool.config.id ? '#0088ff' : 'white',
            color: selectedTool?.config.id === tool.config.id ? 'white' : '#333',
            border: '1px solid #ddd',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            if (selectedTool?.config.id !== tool.config.id) {
              e.currentTarget.style.backgroundColor = '#f5f5f5';
            }
          }}
          onMouseLeave={(e) => {
            if (selectedTool?.config.id !== tool.config.id) {
              e.currentTarget.style.backgroundColor = 'white';
            }
          }}
        >
          <span style={{ fontSize: '18px' }}>{tool.config.icon}</span>
          <span>{tool.config.name}</span>
        </button>
      ))}
    </div>
  );
};

