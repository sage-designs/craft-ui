// Canvas System - Production Ready Implementation
// Main exports for the canvas system

// Core Components
export { Canvas, CanvasWithToolbar } from './components/canvas';

// Hooks
export { useCanvas } from './hooks/use-canvas';
export { useCanvasObjects } from './hooks/use-canvas-objects';

// Types
export type {
  // Core Types
  CanvasEngine,
  RenderMode,
  InteractionMode,
  CanvasConfig,
  CanvasObject,
  CanvasInstance,
  CanvasProps,
  CanvasState,
  
  // Transform and Geometry
  Transform,
  Bounds,
  Point,
  Vector3,
  
  // Visual Styling
  CanvasObjectStyle,
  Fill,
  Stroke,
  Shadow,
  Filter,
  Mask,
  BlendMode,
  
  // Gradients and Patterns
  GradientFill,
  GradientStop,
  PatternFill,
  TextureFill,
  
  // Layers and Selection
  Layer,
  Selection,
  SelectionHandle,
  
  // Tools and Interaction
  Tool,
  ToolOptions,
  CanvasEvent,
  
  // History and Animation
  HistoryEntry,
  Animation,
  AnimationTrack,
  Keyframe,
  
  // Viewport and Camera
  Viewport,
  
  // Import/Export
  ExportOptions,
  ImportOptions,
  
  // Performance
  PerformanceMetrics,
  
  // Plugins
  CanvasPlugin,
  
  // Hook Types
  UseCanvasOptions,
  UseCanvasReturn,
  
  // Integration
  ArtifactCanvasObject,
  
  // Tools and Utilities
  ToolCategory,
  SnapSettings,
  MeasurementSystem
} from './types';

// Tools
export { SelectionTool } from './tools/selection-tool';

// Engines
export { CanvasEngine } from './engines/canvas-engine';

// Utilities
export { EventEmitter } from './utils/event-emitter';
export { HistoryManager } from './utils/history-manager';
export { PerformanceMonitor, PerformanceProfiler, createPerformanceMonitor } from './utils/performance-monitor';

// Constants and Defaults
export const CANVAS_DEFAULTS = {
  CONFIG: {
    engine: 'html5' as const,
    renderMode: '2d' as const,
    width: 800,
    height: 600,
    pixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: false,
    powerPreference: 'default' as const,
    backgroundColor: '#ffffff',
    grid: {
      enabled: true,
      size: 20,
      color: '#e0e0e0',
      opacity: 0.5,
      snap: true
    },
    guides: {
      enabled: true,
      color: '#00ff00',
      opacity: 0.8,
      magnetic: true,
      threshold: 5
    },
    rulers: {
      enabled: true,
      units: 'px' as const,
      color: '#333333',
      backgroundColor: '#f5f5f5'
    }
  },
  
  OBJECT: {
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: 'normal' as const,
    transform: {
      x: 0,
      y: 0,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      skewX: 0,
      skewY: 0,
      anchorX: 0.5,
      anchorY: 0.5
    }
  },
  
  LAYER: {
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: 'normal' as const,
    expanded: true,
    type: 'normal' as const
  }
};

// Utility Functions
export const CanvasUtils = {
  // Geometry utilities
  pointInBounds: (point: Point, bounds: Bounds): boolean => {
    return (
      point.x >= bounds.x &&
      point.x <= bounds.x + bounds.width &&
      point.y >= bounds.y &&
      point.y <= bounds.y + bounds.height
    );
  },
  
  boundsIntersect: (a: Bounds, b: Bounds): boolean => {
    return !(
      a.x + a.width < b.x ||
      b.x + b.width < a.x ||
      a.y + a.height < b.y ||
      b.y + b.height < a.y
    );
  },
  
  distance: (a: Point, b: Point): number => {
    return Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2));
  },
  
  // Transform utilities
  applyTransform: (point: Point, transform: Transform): Point => {
    const cos = Math.cos(transform.rotation * Math.PI / 180);
    const sin = Math.sin(transform.rotation * Math.PI / 180);
    
    // Apply scale
    let x = point.x * transform.scaleX;
    let y = point.y * transform.scaleY;
    
    // Apply rotation
    const rotatedX = x * cos - y * sin;
    const rotatedY = x * sin + y * cos;
    
    // Apply translation
    return {
      x: rotatedX + transform.x,
      y: rotatedY + transform.y
    };
  },
  
  // Color utilities
  hexToRgb: (hex: string): { r: number; g: number; b: number } | null => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  },
  
  rgbToHex: (r: number, g: number, b: number): string => {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  },
  
  // Validation utilities
  isValidCanvasObject: (obj: any): obj is CanvasObject => {
    return (
      obj &&
      typeof obj.id === 'string' &&
      typeof obj.type === 'string' &&
      typeof obj.name === 'string' &&
      typeof obj.visible === 'boolean' &&
      typeof obj.locked === 'boolean' &&
      typeof obj.opacity === 'number' &&
      obj.transform &&
      obj.bounds &&
      obj.style
    );
  },
  
  // ID generation
  generateId: (prefix = 'canvas'): string => {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  },
  
  // Bounds calculation
  calculateBounds: (objects: CanvasObject[]): Bounds => {
    if (objects.length === 0) {
      return { x: 0, y: 0, width: 0, height: 0 };
    }
    
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    
    objects.forEach(obj => {
      const bounds = obj.bounds;
      const transform = obj.transform;
      
      minX = Math.min(minX, transform.x);
      minY = Math.min(minY, transform.y);
      maxX = Math.max(maxX, transform.x + bounds.width);
      maxY = Math.max(maxY, transform.y + bounds.height);
    });
    
    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY
    };
  }
};

// Factory Functions
export const createCanvasObject = (
  type: string,
  overrides: Partial<CanvasObject> = {}
): Omit<CanvasObject, 'id'> => {
  return {
    type,
    name: `${type.charAt(0).toUpperCase() + type.slice(1)} Object`,
    ...CANVAS_DEFAULTS.OBJECT,
    bounds: { x: 0, y: 0, width: 100, height: 100 },
    style: {},
    data: {},
    metadata: {
      created: new Date(),
      modified: new Date(),
      version: 1,
      tags: []
    },
    ...overrides
  };
};

export const createLayer = (
  name: string,
  overrides: Partial<Layer> = {}
): Omit<Layer, 'id'> => {
  return {
    name,
    objects: [],
    children: [],
    ...CANVAS_DEFAULTS.LAYER,
    ...overrides
  };
};

// Integration helpers for artifact system
export const createArtifactCanvasObject = (
  artifact: any,
  position: Point = { x: 0, y: 0 }
): Omit<ArtifactCanvasObject, 'id'> => {
  return {
    ...createCanvasObject('artifact', {
      name: artifact.metadata.name,
      transform: {
        ...CANVAS_DEFAULTS.OBJECT.transform,
        x: position.x,
        y: position.y
      }
    }),
    artifactId: artifact.id,
    artifact,
    renderData: null // Will be populated by the rendering engine
  };
};