import React, { useState, useEffect } from 'react';
import { Layer } from '../types';

interface LayersPanelProps {
  layers: Layer[];
  onToggleLayer: (id: string) => void;
  onReorderLayers: (fromIndex: number, toIndex: number) => void;
  onRenameDisplayName: (id: string, newDisplayName: string) => void;
  onDeleteLayer: (id: string) => void;
}

export const LayersPanel: React.FC<LayersPanelProps> = ({ layers, onToggleLayer, onReorderLayers, onRenameDisplayName, onDeleteLayer }) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState<string>('');
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', ''); // Required for Firefox
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== dropIndex) {
      onReorderLayers(draggedIndex, dropIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleStartEditing = (layer: Layer, index: number) => {
    setEditingLayerId(layer.id);
    // Always use displayName if it exists, otherwise use a fallback that won't change on reorder
    setEditingValue(layer.displayName || `Layer ${layers.length - index}`);
  };

  const handleFinishEditing = (layerId: string) => {
    // Allow empty displayName to revert to default
    onRenameDisplayName(layerId, editingValue.trim());
    setEditingLayerId(null);
    setEditingValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent, layerId: string) => {
    if (e.key === 'Enter') {
      handleFinishEditing(layerId);
    } else if (e.key === 'Escape') {
      setEditingLayerId(null);
      setEditingValue('');
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      if (!editingLayerId) {
        e.preventDefault();
        onDeleteLayer(layerId);
        setSelectedLayerId(null);
      }
    }
  };

  // Reverse layers for display (most recent first)
  const reversedLayers = [...layers].reverse();

  // Clear selection if the selected layer no longer exists
  useEffect(() => {
    if (selectedLayerId && !layers.find(layer => layer.id === selectedLayerId)) {
      setSelectedLayerId(null);
    }
  }, [layers, selectedLayerId]);

  return (
    <div
      style={{
        position: 'absolute',
        top: '80px',
        right: '16px',
        width: '240px',
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        maxHeight: 'calc(100vh - 100px)',
        overflow: 'auto',
        pointerEvents: 'auto',
        zIndex: 10,
      }}
    >
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #e0e0e0',
          fontWeight: '600',
          fontSize: '14px',
        }}
      >
        Layers
      </div>
      <div style={{ padding: '8px' }}>
        {reversedLayers.length === 0 ? (
          <div
            style={{
              padding: '16px',
              textAlign: 'center',
              color: '#999',
              fontSize: '13px',
            }}
          >
            No layers yet
          </div>
        ) : (
          reversedLayers.map((layer, reversedIndex) => {
            // Calculate original index for drag operations
            const originalIndex = layers.length - 1 - reversedIndex;
            const isSelected = selectedLayerId === layer.id;
            return (
            <div
              key={layer.id}
              draggable
              tabIndex={0}
              onDragStart={(e) => handleDragStart(e, originalIndex)}
              onDragOver={(e) => handleDragOver(e, originalIndex)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, originalIndex)}
              onDragEnd={handleDragEnd}
              onClick={() => setSelectedLayerId(layer.id)}
              onKeyDown={(e) => handleKeyDown(e, layer.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '10px 12px',
                marginBottom: '4px',
                backgroundColor: draggedIndex === originalIndex ? '#e0e0e0' : dragOverIndex === originalIndex ? '#e8f4f8' : isSelected ? '#e8f4f8' : '#f9f9f9',
                borderRadius: '6px',
                cursor: 'move',
                transition: 'background-color 0.2s',
                opacity: draggedIndex === originalIndex ? 0.5 : 1,
                outline: isSelected ? '2px solid #0088ff' : 'none',
                outlineOffset: '-2px',
              }}
              onMouseEnter={(e) => {
                if (draggedIndex !== originalIndex && dragOverIndex !== originalIndex && !isSelected) {
                  e.currentTarget.style.backgroundColor = '#f0f0f0';
                }
              }}
              onMouseLeave={(e) => {
                if (draggedIndex !== originalIndex && dragOverIndex !== originalIndex && !isSelected) {
                  e.currentTarget.style.backgroundColor = '#f9f9f9';
                }
              }}
            >
              <input
                type="checkbox"
                checked={layer.visible}
                onChange={() => onToggleLayer(layer.id)}
                onClick={(e) => e.stopPropagation()}
                style={{ marginRight: '10px', cursor: 'pointer', pointerEvents: 'auto' }}
              />
              <div style={{ flex: 1, fontSize: '13px', minWidth: 0 }}>
                {editingLayerId === layer.id ? (
                  <input
                    type="text"
                    value={editingValue}
                    onChange={(e) => setEditingValue(e.target.value)}
                    onBlur={() => handleFinishEditing(layer.id)}
                    onKeyDown={(e) => handleKeyDown(e, layer.id)}
                    autoFocus
                    style={{
                      width: '100%',
                      fontSize: '13px',
                      fontWeight: '500',
                      padding: '2px 4px',
                      border: '1px solid #0088ff',
                      borderRadius: '3px',
                      outline: 'none',
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <div
                    style={{
                      fontWeight: '500',
                      cursor: 'text',
                      padding: '2px 0',
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      handleStartEditing(layer, originalIndex);
                    }}
                  >
                    {layer.displayName || `Layer ${layers.length - originalIndex}`}
                  </div>
                )}
              </div>
            </div>
            );
          })
        )}
      </div>
    </div>
  );
};

