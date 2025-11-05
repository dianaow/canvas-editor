import { useState } from 'react';
import { Toolbar } from './components/Toolbar';
import { ControlPanel } from './components/ControlPanel';
import { LayersPanel } from './components/LayersPanel';
import { PixiCanvas } from './components/PixiCanvas';
import { ShapeTool } from './tools/ShapeTool';
import { FillTool } from './tools/FillTool';
import { BrushTool } from './tools/BrushTool';
import { Tool, Layer, ToolOptions } from './types';

// Define tools as a constant array - use any to allow different tool option types
const tools: Tool<any>[] = [ShapeTool, FillTool, BrushTool];

function App() {
  const [selectedTool, setSelectedTool] = useState<Tool<any> | null>(null);
  const [layers, setLayers] = useState<Layer[]>([]);
  
  // Store tool options in a map with tool ID as key
  const [toolOptions, setToolOptions] = useState<Record<string, ToolOptions>>(() => {
    const initialOptions: Record<string, ToolOptions> = {};
    tools.forEach(tool => {
      initialOptions[tool.config.id] = tool.defaultOptions;
    });
    return initialOptions;
  });

  const handleAddLayer = (layer: Layer) => {
    setLayers((prev) => {
      // Set a stable displayName based on the current layer count
      const layerNumber = prev.length + 1;
      const layerWithDisplayName = {
        ...layer,
        displayName: layer.displayName || `Layer ${layerNumber}`,
      };
      return [...prev, layerWithDisplayName];
    });
  };

  const handleToggleLayer = (id: string) => {
    setLayers((prev) =>
      prev.map((layer) => {
        if (layer.id === id) {
          layer.container.visible = !layer.visible;
          return { ...layer, visible: !layer.visible };
        }
        return layer;
      })
    );
  };

  const handleReorderLayers = (fromIndex: number, toIndex: number) => {
    setLayers((prev) => {
      const newLayers = [...prev];
      const [movedLayer] = newLayers.splice(fromIndex, 1);
      newLayers.splice(toIndex, 0, movedLayer);
      
      // Ensure all layers have a stable displayName (don't recalculate based on new index)
      // Preserve existing displayName, only set if missing
      const newLayersWithStableNames = newLayers.map((layer, index) => {
        if (!layer.displayName) {
          // For layers without displayName, use a stable identifier based on layer id
          // This ensures the name doesn't change when reordered
          const originalIndex = prev.findIndex(l => l.id === layer.id);
          const layerNumber = originalIndex !== -1 ? prev.length - originalIndex : index + 1;
          return { ...layer, displayName: `Layer ${layerNumber}` };
        }
        return layer;
      });
      
      // Update PixiJS container z-order
      // Layers array order determines z-order: later indices = higher z-order
      const mainContainer = movedLayer.container.parent;
      if (mainContainer) {
        // Reorder containers to match the new array order
        newLayersWithStableNames.forEach((layer, index) => {
          const currentIndex = mainContainer.children.indexOf(layer.container);
          if (currentIndex !== -1) {
            mainContainer.setChildIndex(layer.container, index);
          }
        });
      }
      
      return newLayersWithStableNames;
    });
  };

  const handleRenameDisplayName = (id: string, newDisplayName: string) => {
    setLayers((prev) =>
      prev.map((layer) => {
        if (layer.id === id) {
          return { ...layer, displayName: newDisplayName || undefined };
        }
        return layer;
      })
    );
  };

  const handleDeleteLayer = (id: string) => {
    setLayers((prev) => {
      const layerToDelete = prev.find(layer => layer.id === id);
      if (layerToDelete) {
        // Remove container from its parent and destroy it
        const parent = layerToDelete.container.parent;
        if (parent) {
          parent.removeChild(layerToDelete.container);
        }
        layerToDelete.container.destroy({ children: true });
      }
      return prev.filter(layer => layer.id !== id);
    });
  };

  const handleSelectTool = (tool: Tool<any> | null) => {
    if (selectedTool?.onDeselect) {
      selectedTool.onDeselect();
    }
    setSelectedTool(tool);
    if (tool?.onSelect) {
      tool.onSelect();
    }
  };

  const handleUpdateToolOptions = (toolId: string, options: ToolOptions) => {
    setToolOptions(prev => ({
      ...prev,
      [toolId]: options,
    }));
  };

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <Toolbar tools={tools} selectedTool={selectedTool} onSelectTool={handleSelectTool} />
      
      <div style={{ flex: 1, position: 'relative', backgroundColor: '#f5f5f5' }}>
        <PixiCanvas 
          selectedTool={selectedTool} 
          toolOptions={selectedTool ? toolOptions[selectedTool.config.id] : null}
          onAddLayer={handleAddLayer} 
        />
        <ControlPanel 
          selectedTool={selectedTool} 
          toolOptions={selectedTool ? toolOptions[selectedTool.config.id] : null}
          onUpdateOptions={handleUpdateToolOptions}
        />
        <LayersPanel 
          layers={layers} 
          onToggleLayer={handleToggleLayer}
          onReorderLayers={handleReorderLayers}
          onRenameDisplayName={handleRenameDisplayName}
          onDeleteLayer={handleDeleteLayer}
        />
      </div>
    </div>
  );
}

export default App;
