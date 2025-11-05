import { Application, Container } from 'pixi.js';

export type ShapeType = 'circle' | 'rectangle' | 'line';

export type Color = string;

export interface Layer {
  id: string;
  name: string;
  displayName?: string;
  visible: boolean;
  container: Container;
}

export interface ToolConfig {
  id: string;
  name: string;
  icon: string;
}

export interface ShapeToolOptions {
  shape: ShapeType;
  color: Color;
}

export interface FillToolOptions {
  color: Color;
}

export interface BrushToolOptions {
  color: Color;
  size: number;
}

export type ToolOptions = ShapeToolOptions | FillToolOptions | BrushToolOptions | null;

export interface ToolContext {
  app: Application;
  currentLayer: Container;
  addLayer: (name: string, container: Container) => void;
  toolState: Map<string, any>;
}

export interface Tool<T extends ToolOptions = ToolOptions> {
  config: ToolConfig;
  defaultOptions: T;
  onSelect?: () => void;
  onDeselect?: () => void;
  onClick?: (x: number, y: number, context: ToolContext, options: T) => void;
  onDragStart?: (x: number, y: number, context: ToolContext, options: T) => void;
  onDragMove?: (x: number, y: number, context: ToolContext, options: T) => void;
  onDragEnd?: (x: number, y: number, context: ToolContext, options: T) => void;
  renderControlPanel?: (options: T, setOptions: (options: T) => void) => React.ReactNode;
}

