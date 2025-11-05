import React, { useEffect, useRef, useState } from 'react';
import { Application, Container } from 'pixi.js';
import { Tool, Layer, ToolOptions } from '../types';

interface PixiCanvasProps {
  selectedTool: Tool<any> | null;
  toolOptions: ToolOptions | null;
  onAddLayer: (layer: Layer) => void;
}

export const PixiCanvas: React.FC<PixiCanvasProps> = ({ selectedTool, toolOptions, onAddLayer }) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const mainContainerRef = useRef<Container | null>(null);
  const isInitializingRef = useRef(false);
  const toolStateRef = useRef<Map<string, any>>(new Map());
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;
    
    // Prevent double initialization - check both app and initialization flag
    if (appRef.current || isInitializingRef.current) return;

    // Check if canvas already exists in DOM (React Strict Mode protection)
    const existingCanvases = canvasRef.current.querySelectorAll('canvas');
    if (existingCanvases.length > 0) {
      // Canvas already exists, don't initialize again
      return;
    }

    // Set flag synchronously to prevent race condition
    isInitializingRef.current = true;

    const initPixi = async () => {
      // Double-check canvasRef is still valid and no canvas exists
      if (!canvasRef.current) {
        isInitializingRef.current = false;
        return;
      }

      // Check again if canvas was added during async wait
      const existingCanvases = canvasRef.current.querySelectorAll('canvas');
      if (existingCanvases.length > 0 || appRef.current) {
        isInitializingRef.current = false;
        return;
      }

      try {
        const app = new Application();
        await app.init({
          background: '#ffffff',
          resizeTo: canvasRef.current,
          antialias: true,
        });

        // Final check before appending - ensure we're still the only one
        if (!canvasRef.current || appRef.current) {
          app.destroy(true, { children: true });
          isInitializingRef.current = false;
          return;
        }

        // Remove any existing canvas elements (final safety check)
        const finalCheck = canvasRef.current.querySelectorAll('canvas');
        finalCheck.forEach(canvas => canvas.remove());

        canvasRef.current.appendChild(app.canvas);
        appRef.current = app;

        const mainContainer = new Container();
        app.stage.addChild(mainContainer);
        mainContainerRef.current = mainContainer;
        
        console.log('PixiJS initialized:', {
          canvasWidth: app.canvas.width,
          canvasHeight: app.canvas.height,
          screenWidth: app.screen.width,
          screenHeight: app.screen.height,
          stageChildren: app.stage.children.length,
        });
      } catch (error) {
        console.error('Failed to initialize PixiJS:', error);
        isInitializingRef.current = false;
      }
    };

    initPixi();

    return () => {
      // Only cleanup if this is a real unmount (not just React Strict Mode)
      if (appRef.current) {
        // Remove the canvas element from DOM before destroying
        const canvas = appRef.current.canvas;
        if (canvas && canvas.parentNode) {
          canvas.parentNode.removeChild(canvas);
        }
        appRef.current.destroy(true, { children: true });
        appRef.current = null;
        mainContainerRef.current = null;
      }
      // Reset flag after cleanup
      isInitializingRef.current = false;
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!selectedTool || !toolOptions || !appRef.current || !mainContainerRef.current) return;

    const rect = canvasRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    console.log('Canvas clicked at:', x, y, 'Tool:', selectedTool.config.name, 'Options:', toolOptions);

    const context = {
      app: appRef.current,
      currentLayer: mainContainerRef.current,
      addLayer: (name: string, container: Container) => {
        const layer: Layer = {
          id: `layer-${Date.now()}-${Math.random()}`,
          name,
          visible: true,
          container,
        };
        console.log('Adding layer:', name, layer.id);
        onAddLayer(layer);
      },
      toolState: toolStateRef.current,
    };

    if (selectedTool.onClick) {
      selectedTool.onClick(x, y, context, toolOptions);
      console.log('onClick executed');
    } else if (selectedTool.onDragStart) {
      setIsDragging(true);
      selectedTool.onDragStart(x, y, context, toolOptions);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !selectedTool || !toolOptions || !appRef.current || !mainContainerRef.current) return;

    const rect = canvasRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const context = {
      app: appRef.current,
      currentLayer: mainContainerRef.current,
      addLayer: (name: string, container: Container) => {
        const layer: Layer = {
          id: `layer-${Date.now()}-${Math.random()}`,
          name,
          visible: true,
          container,
        };
        onAddLayer(layer);
      },
      toolState: toolStateRef.current,
    };

    if (selectedTool.onDragMove) {
      selectedTool.onDragMove(x, y, context, toolOptions);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !selectedTool || !toolOptions || !appRef.current || !mainContainerRef.current) return;

    const rect = canvasRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const context = {
      app: appRef.current,
      currentLayer: mainContainerRef.current,
      addLayer: (name: string, container: Container) => {
        const layer: Layer = {
          id: `layer-${Date.now()}-${Math.random()}`,
          name,
          visible: true,
          container,
        };
        onAddLayer(layer);
      },
      toolState: toolStateRef.current,
    };

    if (selectedTool.onDragEnd) {
      selectedTool.onDragEnd(x, y, context, toolOptions);
    }

    setIsDragging(false);
  };

  return (
    <div
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      style={{
        width: '100%',
        height: '100%',
        cursor: selectedTool ? 'crosshair' : 'default',
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 1,
      }}
    />
  );
};
