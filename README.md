# Picture Editor Web App

A picture editing web application built with React, TypeScript, and PixiJS v8. Create and manage layers, draw shapes, paint with brushes, and customize your artwork with an intuitive interface.

## Features

### Tools

- **Shape Tool**: Draw circles, rectangles, or lines by dragging on the canvas. Choose from color swatches and switch between shape types in the control panel.
- **Fill Tool**: Fill the entire canvas with a background color.
- **Brush Tool**: Draw freeform strokes with customizable color and brush size (2-20px). 

### Layers Management

The Layers Panel provides comprehensive layer management:

- **View Layers**: See all layers in reverse chronological order (most recent first)
- **Toggle Visibility**: Show or hide layers with a checkbox
- **Reorder Layers**: Drag and drop layers to change their z-order (rendering order)
- **Rename Layers**: Double-click any layer name to edit it inline
- **Delete Layers**: Press Delete or Backspace when a layer is selected to remove it

### Control Panel

Contextual controls that dynamically change based on the selected tool:
- **Shape Tool**: Choose between circle, rectangle, or line shapes and select colors
- **Fill Tool**: Pick a background color
- **Brush Tool**: Adjust brush size with a slider and select colors

## Getting Started

### Installation

```bash
npm install
```

### Running the Development Server

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:5173` (or the port shown in the terminal).

### Building for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

This will preview the production build locally before deployment.

## Project Structure

```
src/
├── components/          # React UI components
│   ├── Toolbar.tsx      # Top toolbar with tool buttons
│   ├── ControlPanel.tsx # Dynamic control panel for tool options
│   ├── LayersPanel.tsx  # Layers management panel
│   └── PixiCanvas.tsx   # Main canvas using PixiJS
├── tools/               # Tool implementations
│   ├── ShapeTool.tsx    # Shape drawing tool
│   ├── FillTool.tsx     # Background fill tool
│   └── BrushTool.tsx    # Freeform brush tool
├── utils/               # Utility functions
│   └── colorUtils.ts    # Color conversion utilities
├── types.ts             # TypeScript type definitions
├── App.tsx              # Main application component
├── main.tsx             # React entry point
└── index.css            # Global styles
```

## Architecture

### State Management

The application uses a clean state management pattern for tools:

- **Tool State Storage**: Each tool's temporary state (during drag operations) is stored in `context.toolState`, which is a `Map<string, any>` managed by the `PixiCanvas` component using React refs
- **State Isolation**: Each tool manages its own state using a unique key (typically the tool ID), preventing conflicts between tools
- **Lifecycle Management**: State is created on `onDragStart`, updated during `onDragMove`, and cleaned up on `onDragEnd`


## Extensibility

The application is designed to be easily extensible. To add a new tool:

1. Create a new tool file in `src/tools/` (e.g., `EraserTool.tsx`)
2. Define your tool's options type (extending `ToolOptions` from `src/types.ts`)
3. Define your tool's state interface (if you need to maintain state during drag operations)
4. Implement the `Tool` interface from `src/types.ts`
5. Add your tool to the `tools` array in `src/App.tsx`

### Tool Interface

The `Tool` interface supports various interaction methods:

- `onClick`: Handle single click events
- `onDragStart`: Initialize dragging (e.g., start drawing)
- `onDragMove`: Handle dragging movement (e.g., update shape as you drag)
- `onDragEnd`: Finalize dragging (e.g., complete the shape and create a layer)
- `onSelect` / `onDeselect`: Optional lifecycle hooks for tool activation/deactivation
- `renderControlPanel`: Return a React component for tool-specific controls
- `defaultOptions`: Define default settings for the tool

### ToolContext

The `ToolContext` provides access to:
- `app`: The PixiJS Application instance
- `currentLayer`: The current layer container
- `addLayer`: Function to add a new layer to the canvas
- `toolState`: A `Map<string, any>` for storing tool-specific state during operations

## Technologies Used

- **React 18**: UI framework
- **TypeScript 5**: Type-safe development
- **PixiJS 8**: High-performance 2D WebGL rendering
- **Vite**: Fast build tool and dev server

