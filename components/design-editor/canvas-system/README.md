# Canvas System - Production Ready Implementation

A comprehensive, production-ready canvas system for creating interactive design editors with support for multiple rendering engines, advanced tools, and seamless integration with the artifact editor system.

## 🚀 Features

### Core Capabilities
- **Multi-Engine Support**: HTML5 Canvas, WebGL, SVG, Three.js, PixiJS, Fabric.js
- **Advanced Object Management**: Layers, groups, transforms, styling
- **Professional Tools**: Selection, drawing, text, shapes, transforms
- **Real-time Collaboration**: Event-driven architecture for multi-user editing
- **Performance Monitoring**: Built-in FPS tracking, memory usage, optimization suggestions
- **Undo/Redo System**: Comprehensive history management with grouping and compression
- **Export/Import**: Multiple formats (PNG, JPG, SVG, PDF, JSON)
- **Plugin Architecture**: Extensible system for custom tools and features

### Integration Features
- **Artifact System Integration**: Seamless rendering of particle systems, gradients, 3D models
- **TypeScript First**: Comprehensive type definitions for all components
- **React Hooks**: Modern React patterns with custom hooks
- **Responsive Design**: Mobile-friendly with touch support
- **Accessibility**: ARIA labels, keyboard navigation, screen reader support

## 📦 Installation

The canvas system is part of the design editor and doesn't require separate installation. Import components and hooks as needed:

```tsx
import { Canvas, useCanvas, useCanvasObjects } from '@/components/design-editor/canvas-system';
```

## 🎯 Quick Start

### Basic Canvas

```tsx
import React, { useRef } from 'react';
import { Canvas, CanvasInstance } from '@/components/design-editor/canvas-system';

function MyEditor() {
  const canvasRef = useRef<CanvasInstance>(null);

  const handleReady = (canvas: CanvasInstance) => {
    console.log('Canvas ready:', canvas);
    
    // Add a rectangle
    canvas.addObject({
      type: 'rectangle',
      name: 'My Rectangle',
      visible: true,
      locked: false,
      opacity: 1,
      blendMode: 'normal',
      transform: { x: 50, y: 50, rotation: 0, scaleX: 1, scaleY: 1, skewX: 0, skewY: 0, anchorX: 0.5, anchorY: 0.5 },
      bounds: { x: 0, y: 0, width: 100, height: 100 },
      style: {
        fill: { type: 'solid', color: '#ff0000', opacity: 1 },
        stroke: { color: '#000000', width: 2, opacity: 1, lineCap: 'butt', lineJoin: 'miter', dashOffset: 0 }
      },
      data: {},
      metadata: { created: new Date(), modified: new Date(), version: 1, tags: [] }
    });
  };

  return (
    <Canvas
      ref={canvasRef}
      className="w-full h-96"
      config={{
        engine: 'html5',
        width: 800,
        height: 600,
        backgroundColor: '#f0f0f0'
      }}
      onReady={handleReady}
    />
  );
}
```

### Canvas with Toolbar

```tsx
import { CanvasWithToolbar } from '@/components/design-editor/canvas-system';

function EditorWithToolbar() {
  return (
    <CanvasWithToolbar
      className="w-full h-screen"
      showToolbar={true}
      toolbarPosition="top"
      showGrid={true}
      showRulers={true}
      config={{
        engine: 'html5',
        grid: { enabled: true, size: 20, snap: true }
      }}
    />
  );
}
```

### Using Canvas Hooks

```tsx
import { useCanvas, useCanvasObjects } from '@/components/design-editor/canvas-system';

function CanvasManager() {
  const { canvas, isReady, error, metrics } = useCanvas({
    config: { engine: 'html5', width: 800, height: 600 }
  });

  const {
    objects,
    selectedObjects,
    addObject,
    removeObject,
    selectObject,
    stats
  } = useCanvasObjects({ canvas });

  const handleAddRectangle = () => {
    addObject({
      type: 'rectangle',
      name: 'New Rectangle',
      visible: true,
      locked: false,
      opacity: 1,
      blendMode: 'normal',
      transform: { x: 100, y: 100, rotation: 0, scaleX: 1, scaleY: 1, skewX: 0, skewY: 0, anchorX: 0.5, anchorY: 0.5 },
      bounds: { x: 0, y: 0, width: 100, height: 100 },
      style: { fill: { type: 'solid', color: '#00ff00', opacity: 1 } },
      data: {}
    });
  };

  if (error) return <div>Error: {error.message}</div>;
  if (!isReady) return <div>Loading canvas...</div>;

  return (
    <div className="flex">
      <div className="w-64 p-4 bg-gray-100">
        <h3>Objects ({stats.totalObjects})</h3>
        <button onClick={handleAddRectangle} className="mb-2 px-3 py-1 bg-blue-500 text-white rounded">
          Add Rectangle
        </button>
        <ul>
          {objects.map(obj => (
            <li 
              key={obj.id}
              className={`cursor-pointer p-1 ${selectedObjects.includes(obj) ? 'bg-blue-200' : ''}`}
              onClick={() => selectObject(obj.id)}
            >
              {obj.name}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex-1">
        {/* Canvas would be rendered here */}
      </div>
    </div>
  );
}
```

## 🏗️ Architecture

### Core Components

```
canvas-system/
├── components/
│   └── canvas.tsx              # Main Canvas component
├── hooks/
│   ├── use-canvas.ts           # Core canvas hook
│   └── use-canvas-objects.ts   # Object management hook
├── engines/
│   └── canvas-engine.ts        # Multi-engine rendering system
├── tools/
│   └── selection-tool.ts       # Selection and manipulation tool
├── utils/
│   ├── event-emitter.ts        # Event management
│   ├── history-manager.ts      # Undo/redo system
│   └── performance-monitor.ts  # Performance tracking
├── types.ts                    # TypeScript definitions
└── index.ts                    # Main exports
```

### Engine Architecture

The canvas system supports multiple rendering engines:

- **HTML5 Canvas**: Default 2D rendering with excellent compatibility
- **WebGL**: Hardware-accelerated rendering for complex scenes
- **SVG**: Vector-based rendering with infinite zoom
- **Three.js**: 3D rendering and advanced effects
- **PixiJS**: High-performance 2D rendering
- **Fabric.js**: Interactive object manipulation

### Object System

All canvas objects follow a consistent structure:

```typescript
interface CanvasObject {
  id: string;                    // Unique identifier
  type: string;                  // Object type (rectangle, circle, text, etc.)
  name: string;                  // Display name
  visible: boolean;              // Visibility state
  locked: boolean;               // Lock state
  opacity: number;               // Opacity (0-1)
  blendMode: BlendMode;          // Blend mode
  transform: Transform;          // Position, rotation, scale
  bounds: Bounds;                // Bounding box
  style: CanvasObjectStyle;      // Visual styling
  data: any;                     // Object-specific data
  metadata: ObjectMetadata;      // Creation info, tags, etc.
}
```

## 🛠️ Advanced Usage

### Custom Tools

Create custom tools by implementing the `Tool` interface:

```typescript
import { Tool, CanvasInstance, CanvasEvent } from '@/components/design-editor/canvas-system';

class CustomDrawTool implements Tool {
  id = 'custom-draw';
  name = 'Custom Draw';
  icon = 'pencil';
  cursor = 'crosshair';
  category = 'draw';
  options = {};

  activate(canvas: CanvasInstance): void {
    canvas.on('mousedown', this.handleMouseDown.bind(this));
    canvas.on('mousemove', this.handleMouseMove.bind(this));
    canvas.on('mouseup', this.handleMouseUp.bind(this));
  }

  deactivate(): void {
    // Cleanup event listeners
  }

  private handleMouseDown(event: CanvasEvent): void {
    // Tool implementation
  }

  private handleMouseMove(event: CanvasEvent): void {
    // Tool implementation
  }

  private handleMouseUp(event: CanvasEvent): void {
    // Tool implementation
  }
}
```

### Performance Monitoring

```typescript
import { PerformanceMonitor } from '@/components/design-editor/canvas-system';

const monitor = new PerformanceMonitor({
  sampleSize: 60,
  alertThreshold: 30,
  enableGPUMetrics: true
});

monitor.onAlert((metrics) => {
  console.warn('Performance alert:', metrics);
  
  // Get optimization suggestions
  const suggestions = monitor.getOptimizationSuggestions();
  suggestions.forEach(suggestion => {
    console.log('Suggestion:', suggestion);
  });
});

// In render loop
monitor.startFrame();
// ... rendering code ...
monitor.endFrame();

// Get current metrics
const metrics = monitor.getMetrics();
console.log(`FPS: ${metrics.fps}, Frame Time: ${metrics.frameTime}ms`);
```

### History Management

```typescript
import { HistoryManager } from '@/components/design-editor/canvas-system';

const history = new HistoryManager({
  maxEntries: 100,
  groupTimeout: 1000,
  enableCompression: true
});

// Add history entry
history.addEntry({
  id: 'move-object',
  timestamp: new Date(),
  action: 'move',
  description: 'Move rectangle',
  data: {
    before: { x: 0, y: 0 },
    after: { x: 100, y: 100 }
  },
  objects: ['object-1']
});

// Undo/Redo
if (history.canUndo()) {
  const entry = history.undo();
  // Apply undo operation
}

if (history.canRedo()) {
  const entry = history.redo();
  // Apply redo operation
}
```

### Artifact Integration

Seamlessly integrate with the artifact editor system:

```tsx
import { createArtifactCanvasObject } from '@/components/design-editor/canvas-system';
import { ParticleSystemEditor } from '@/components/design-editor/artifact-editors';

function ArtifactCanvas() {
  const { canvas } = useCanvas();
  const [selectedArtifact, setSelectedArtifact] = useState(null);

  const handleArtifactCreated = (artifact) => {
    if (!canvas) return;

    // Create canvas object from artifact
    const canvasObject = createArtifactCanvasObject(artifact, { x: 100, y: 100 });
    const id = canvas.addObject(canvasObject);
    
    // Select the new object
    canvas.select([id]);
  };

  return (
    <div className="flex">
      <div className="w-1/3">
        <ParticleSystemEditor
          artifactId="particle-system"
          artifactType="particle-system"
          value={selectedArtifact?.config}
          onChange={(config) => {
            // Update artifact and canvas object
          }}
        />
      </div>
      <div className="flex-1">
        <Canvas
          onReady={(canvas) => {
            // Canvas ready
          }}
          onObjectSelect={(objects) => {
            const artifactObject = objects.find(obj => obj.type === 'artifact');
            if (artifactObject) {
              setSelectedArtifact(artifactObject.artifact);
            }
          }}
        />
      </div>
    </div>
  );
}
```

## 🎨 Styling and Theming

The canvas system supports comprehensive styling:

### Fill Types

```typescript
// Solid fill
const solidFill: Fill = {
  type: 'solid',
  color: '#ff0000',
  opacity: 1
};

// Gradient fill
const gradientFill: Fill = {
  type: 'gradient',
  gradient: {
    type: 'linear',
    stops: [
      { offset: 0, color: '#ff0000', opacity: 1 },
      { offset: 1, color: '#0000ff', opacity: 1 }
    ],
    angle: 45
  },
  opacity: 1
};

// Pattern fill
const patternFill: Fill = {
  type: 'pattern',
  pattern: {
    image: patternImage,
    repeat: 'repeat',
    offsetX: 0,
    offsetY: 0,
    scaleX: 1,
    scaleY: 1,
    rotation: 0
  },
  opacity: 1
};
```

### Stroke Styles

```typescript
const stroke: Stroke = {
  color: '#000000',
  width: 2,
  opacity: 1,
  lineCap: 'round',
  lineJoin: 'round',
  dashArray: [5, 5],
  dashOffset: 0
};
```

### Filters and Effects

```typescript
const filters: Filter[] = [
  { type: 'blur', value: 5 },
  { type: 'brightness', value: 1.2 },
  { type: 'contrast', value: 1.1 }
];

const shadow: Shadow = {
  color: '#000000',
  offsetX: 5,
  offsetY: 5,
  blur: 10,
  spread: 0,
  inset: false
};
```

## 📊 Performance Optimization

### Best Practices

1. **Object Pooling**: Reuse objects instead of creating new ones
2. **Batch Operations**: Group multiple changes into single updates
3. **Viewport Culling**: Only render visible objects
4. **Level of Detail**: Use simplified versions for distant objects
5. **Texture Atlasing**: Combine multiple textures into single atlas

### Performance Monitoring

```typescript
// Enable performance monitoring
const { metrics } = useCanvas({
  config: {
    // ... other config
  }
});

// Monitor performance in real-time
useEffect(() => {
  if (metrics) {
    console.log(`FPS: ${metrics.fps}`);
    console.log(`Memory: ${metrics.memory.used / 1024 / 1024}MB`);
    
    if (metrics.fps < 30) {
      console.warn('Low FPS detected');
    }
  }
}, [metrics]);
```

## 🔧 Configuration

### Canvas Configuration

```typescript
const config: CanvasConfig = {
  engine: 'html5',              // Rendering engine
  renderMode: '2d',             // 2d, 3d, or mixed
  width: 1920,                  // Canvas width
  height: 1080,                 // Canvas height
  pixelRatio: 2,                // Device pixel ratio
  antialias: true,              // Enable antialiasing
  alpha: true,                  // Enable transparency
  preserveDrawingBuffer: false, // Preserve buffer for screenshots
  powerPreference: 'high-performance', // GPU preference
  backgroundColor: '#ffffff',   // Background color
  
  // Grid settings
  grid: {
    enabled: true,
    size: 20,
    color: '#e0e0e0',
    opacity: 0.5,
    snap: true
  },
  
  // Guide settings
  guides: {
    enabled: true,
    color: '#00ff00',
    opacity: 0.8,
    magnetic: true,
    threshold: 5
  },
  
  // Ruler settings
  rulers: {
    enabled: true,
    units: 'px',
    color: '#333333',
    backgroundColor: '#f5f5f5'
  }
};
```

## 🧪 Testing

### Unit Tests

```typescript
import { CanvasUtils, createCanvasObject } from '@/components/design-editor/canvas-system';

describe('Canvas Utils', () => {
  test('pointInBounds', () => {
    const point = { x: 50, y: 50 };
    const bounds = { x: 0, y: 0, width: 100, height: 100 };
    expect(CanvasUtils.pointInBounds(point, bounds)).toBe(true);
  });

  test('createCanvasObject', () => {
    const obj = createCanvasObject('rectangle', { name: 'Test Rectangle' });
    expect(obj.type).toBe('rectangle');
    expect(obj.name).toBe('Test Rectangle');
    expect(obj.visible).toBe(true);
  });
});
```

### Integration Tests

```typescript
import { render, screen } from '@testing-library/react';
import { Canvas } from '@/components/design-editor/canvas-system';

describe('Canvas Component', () => {
  test('renders canvas element', () => {
    render(<Canvas />);
    const canvas = screen.getByRole('img'); // Canvas has img role
    expect(canvas).toBeInTheDocument();
  });

  test('handles object creation', async () => {
    const onReady = jest.fn();
    render(<Canvas onReady={onReady} />);
    
    await waitFor(() => {
      expect(onReady).toHaveBeenCalled();
    });
  });
});
```

## 🚀 Deployment

### Production Build

The canvas system is optimized for production:

- **Tree Shaking**: Only used components are included
- **Code Splitting**: Engines loaded on demand
- **Minification**: Optimized bundle size
- **Performance**: 60fps rendering target

### Browser Support

- **Modern Browsers**: Chrome 80+, Firefox 75+, Safari 13+, Edge 80+
- **Mobile**: iOS Safari 13+, Chrome Mobile 80+
- **WebGL**: Fallback to Canvas 2D if not supported
- **Touch**: Full touch and gesture support

## 📚 API Reference

### Canvas Component Props

```typescript
interface CanvasProps {
  id?: string;
  className?: string;
  style?: React.CSSProperties;
  config?: Partial<CanvasConfig>;
  objects?: CanvasObject[];
  layers?: Layer[];
  tools?: Tool[];
  plugins?: CanvasPlugin[];
  onReady?: (canvas: CanvasInstance) => void;
  onObjectSelect?: (objects: CanvasObject[]) => void;
  onObjectUpdate?: (object: CanvasObject) => void;
  onViewportChange?: (viewport: Viewport) => void;
  onError?: (error: Error) => void;
}
```

### Canvas Instance Methods

```typescript
interface CanvasInstance {
  // Object Management
  addObject(object: CanvasObject): void;
  removeObject(id: string): void;
  updateObject(id: string, updates: Partial<CanvasObject>): void;
  getObject(id: string): CanvasObject | undefined;
  getAllObjects(): CanvasObject[];
  
  // Selection
  select(ids: string[]): void;
  deselect(): void;
  getSelection(): Selection;
  
  // Viewport
  setViewport(viewport: Partial<Viewport>): void;
  getViewport(): Viewport;
  fitToScreen(): void;
  zoomToFit(bounds?: Bounds): void;
  
  // Rendering
  render(): void;
  clear(): void;
  resize(width: number, height: number): void;
  
  // History
  undo(): void;
  redo(): void;
  
  // Export/Import
  export(options: ExportOptions): Promise<Blob | string>;
  import(data: any, options: ImportOptions): Promise<void>;
  
  // Events
  on(event: string, handler: Function): void;
  off(event: string, handler: Function): void;
  emit(event: string, data: any): void;
}
```

## 🤝 Contributing

When contributing to the canvas system:

1. **Follow TypeScript**: Use strict typing for all new code
2. **Performance First**: Consider performance impact of changes
3. **Test Coverage**: Add tests for new features
4. **Documentation**: Update README and inline docs
5. **Backward Compatibility**: Maintain API compatibility

### Development Setup

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run development server
npm run dev

# Build for production
npm run build
```

## 📄 License

This canvas system is part of the larger design editor project and follows the same licensing terms.

---

## 🎉 What's New in Production Version

### ✨ New Features
- **Multi-Engine Support**: HTML5, WebGL, SVG rendering engines
- **Advanced Tools**: Professional selection, drawing, and manipulation tools
- **Performance Monitoring**: Real-time FPS and memory tracking
- **History System**: Comprehensive undo/redo with compression
- **Artifact Integration**: Seamless rendering of particle systems, gradients, 3D models

### 🔧 Enhanced Capabilities
- **Touch Support**: Full mobile and tablet compatibility
- **Accessibility**: ARIA labels and keyboard navigation
- **Export Options**: PNG, JPG, SVG, PDF, JSON formats
- **Plugin Architecture**: Extensible system for custom features
- **TypeScript**: Complete type definitions for all APIs

### 🚀 Performance Improvements
- **Viewport Culling**: Only render visible objects
- **Object Pooling**: Efficient memory management
- **Batch Operations**: Optimized update cycles
- **Hardware Acceleration**: WebGL support for complex scenes

This production-grade canvas system provides a complete foundation for building professional design editors and creative tools.