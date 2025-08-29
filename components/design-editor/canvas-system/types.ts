// Canvas System Types - Production Ready Implementation
import type { Artifact } from '../artifact-editors/types';

// Core Canvas Types
export type CanvasEngine = 'html5' | 'webgl' | 'webgpu' | 'svg' | 'three' | 'pixi' | 'fabric';
export type RenderMode = '2d' | '3d' | 'mixed';
export type InteractionMode = 'select' | 'pan' | 'zoom' | 'draw' | 'edit' | 'transform';

// Canvas Configuration
export interface CanvasConfig {
  engine: CanvasEngine;
  renderMode: RenderMode;
  width: number;
  height: number;
  pixelRatio: number;
  antialias: boolean;
  alpha: boolean;
  preserveDrawingBuffer: boolean;
  powerPreference: 'default' | 'high-performance' | 'low-power';
  backgroundColor: string;
  grid: {
    enabled: boolean;
    size: number;
    color: string;
    opacity: number;
    snap: boolean;
  };
  guides: {
    enabled: boolean;
    color: string;
    opacity: number;
    magnetic: boolean;
    threshold: number;
  };
  rulers: {
    enabled: boolean;
    units: 'px' | 'mm' | 'cm' | 'in' | '%';
    color: string;
    backgroundColor: string;
  };
}

// Canvas Object Types
export interface CanvasObject {
  id: string;
  type: string;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
  blendMode: BlendMode;
  transform: Transform;
  bounds: Bounds;
  style: CanvasObjectStyle;
  data: any; // Object-specific data
  metadata: {
    created: Date;
    modified: Date;
    version: number;
    tags: string[];
  };
}

// Transform Properties
export interface Transform {
  x: number;
  y: number;
  z?: number;
  rotation: number;
  rotationX?: number;
  rotationY?: number;
  scaleX: number;
  scaleY: number;
  scaleZ?: number;
  skewX: number;
  skewY: number;
  anchorX: number;
  anchorY: number;
  matrix?: number[]; // Transformation matrix
}

// Bounds and Geometry
export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

// Visual Styling
export interface CanvasObjectStyle {
  fill?: Fill;
  stroke?: Stroke;
  shadow?: Shadow;
  filters?: Filter[];
  mask?: Mask;
}

export interface Fill {
  type: 'solid' | 'gradient' | 'pattern' | 'texture';
  color?: string;
  gradient?: GradientFill;
  pattern?: PatternFill;
  texture?: TextureFill;
  opacity: number;
}

export interface Stroke {
  color: string;
  width: number;
  opacity: number;
  lineCap: 'butt' | 'round' | 'square';
  lineJoin: 'miter' | 'round' | 'bevel';
  dashArray?: number[];
  dashOffset: number;
}

export interface Shadow {
  color: string;
  offsetX: number;
  offsetY: number;
  blur: number;
  spread: number;
  inset: boolean;
}

export interface Filter {
  type: 'blur' | 'brightness' | 'contrast' | 'saturate' | 'hue-rotate' | 'invert' | 'sepia' | 'grayscale';
  value: number;
  unit?: string;
}

export interface Mask {
  type: 'alpha' | 'luminance' | 'clip';
  source: string | CanvasObject;
  invert: boolean;
}

// Gradient and Pattern Types
export interface GradientFill {
  type: 'linear' | 'radial' | 'conic';
  stops: GradientStop[];
  angle?: number;
  centerX?: number;
  centerY?: number;
  radiusX?: number;
  radiusY?: number;
}

export interface GradientStop {
  offset: number;
  color: string;
  opacity: number;
}

export interface PatternFill {
  image: string | HTMLImageElement | HTMLCanvasElement;
  repeat: 'repeat' | 'repeat-x' | 'repeat-y' | 'no-repeat';
  offsetX: number;
  offsetY: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
}

export interface TextureFill {
  source: string | HTMLImageElement | HTMLCanvasElement;
  wrapS: 'repeat' | 'clamp' | 'mirror';
  wrapT: 'repeat' | 'clamp' | 'mirror';
  filterMin: 'nearest' | 'linear' | 'mipmap';
  filterMag: 'nearest' | 'linear';
  offsetX: number;
  offsetY: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
}

// Blend Modes
export type BlendMode = 
  | 'normal' | 'multiply' | 'screen' | 'overlay' | 'soft-light' | 'hard-light'
  | 'color-dodge' | 'color-burn' | 'darken' | 'lighten' | 'difference'
  | 'exclusion' | 'hue' | 'saturation' | 'color' | 'luminosity';

// Layer System
export interface Layer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
  blendMode: BlendMode;
  objects: CanvasObject[];
  parent?: string;
  children: string[];
  expanded: boolean;
  type: 'normal' | 'group' | 'adjustment' | 'mask';
}

// Selection and Interaction
export interface Selection {
  objects: string[];
  bounds: Bounds;
  handles: SelectionHandle[];
  mode: 'single' | 'multiple' | 'group';
}

export interface SelectionHandle {
  id: string;
  type: 'corner' | 'edge' | 'center' | 'rotation' | 'anchor';
  position: Point;
  cursor: string;
  visible: boolean;
}

// Tools and Interactions
export interface Tool {
  id: string;
  name: string;
  icon: string;
  cursor: string;
  shortcut?: string;
  category: 'select' | 'draw' | 'shape' | 'text' | 'transform' | 'view';
  options: ToolOptions;
}

export interface ToolOptions {
  [key: string]: any;
}

// Events
export interface CanvasEvent {
  type: string;
  target?: CanvasObject;
  point: Point;
  originalEvent: Event;
  delta?: Point;
  modifiers: {
    shift: boolean;
    ctrl: boolean;
    alt: boolean;
    meta: boolean;
  };
}

// History and Undo/Redo
export interface HistoryEntry {
  id: string;
  timestamp: Date;
  action: string;
  description: string;
  data: {
    before: any;
    after: any;
  };
  objects: string[];
}

// Canvas State
export interface CanvasState {
  config: CanvasConfig;
  objects: Map<string, CanvasObject>;
  layers: Map<string, Layer>;
  selection: Selection;
  viewport: Viewport;
  history: HistoryEntry[];
  historyIndex: number;
  tools: Map<string, Tool>;
  activeTool: string;
  interactionMode: InteractionMode;
  isPlaying: boolean;
  currentFrame: number;
  totalFrames: number;
}

// Viewport and Camera
export interface Viewport {
  x: number;
  y: number;
  zoom: number;
  rotation: number;
  width: number;
  height: number;
  bounds: Bounds;
}

// Animation and Timeline
export interface Animation {
  id: string;
  name: string;
  duration: number;
  fps: number;
  loop: boolean;
  autoPlay: boolean;
  tracks: AnimationTrack[];
}

export interface AnimationTrack {
  id: string;
  objectId: string;
  property: string;
  keyframes: Keyframe[];
  interpolation: 'linear' | 'bezier' | 'step';
}

export interface Keyframe {
  time: number;
  value: any;
  easing?: string;
  handles?: {
    in: Point;
    out: Point;
  };
}

// Export and Import
export interface ExportOptions {
  format: 'png' | 'jpg' | 'svg' | 'pdf' | 'json' | 'html' | 'css';
  quality: number;
  scale: number;
  bounds?: Bounds;
  layers?: string[];
  transparent: boolean;
  embedFonts: boolean;
  optimized: boolean;
}

export interface ImportOptions {
  format: 'json' | 'svg' | 'image' | 'font';
  preserveAspectRatio: boolean;
  scale: number;
  position: Point;
  layer?: string;
}

// Performance and Optimization
export interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  drawCalls: number;
  triangles: number;
  memory: {
    used: number;
    total: number;
    textures: number;
    geometries: number;
  };
  gpu: {
    vendor: string;
    renderer: string;
    version: string;
  };
}

// Plugin and Extension System
export interface CanvasPlugin {
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;
  dependencies: string[];
  initialize: (canvas: CanvasInstance) => void;
  destroy: () => void;
  tools?: Tool[];
  filters?: Filter[];
  exporters?: ExportOptions[];
}

// Canvas Instance Interface
export interface CanvasInstance {
  // Core Properties
  id: string;
  config: CanvasConfig;
  element: HTMLElement;
  context: CanvasRenderingContext2D | WebGLRenderingContext | WebGL2RenderingContext;
  
  // State Management
  getState(): CanvasState;
  setState(state: Partial<CanvasState>): void;
  
  // Object Management
  addObject(object: CanvasObject): void;
  removeObject(id: string): void;
  updateObject(id: string, updates: Partial<CanvasObject>): void;
  getObject(id: string): CanvasObject | undefined;
  getAllObjects(): CanvasObject[];
  
  // Layer Management
  addLayer(layer: Layer): void;
  removeLayer(id: string): void;
  updateLayer(id: string, updates: Partial<Layer>): void;
  getLayer(id: string): Layer | undefined;
  getAllLayers(): Layer[];
  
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
  addHistoryEntry(entry: HistoryEntry): void;
  
  // Events
  on(event: string, handler: (event: CanvasEvent) => void): void;
  off(event: string, handler: (event: CanvasEvent) => void): void;
  emit(event: string, data: any): void;
  
  // Tools
  setActiveTool(toolId: string): void;
  getActiveTool(): Tool | undefined;
  
  // Export/Import
  export(options: ExportOptions): Promise<Blob | string>;
  import(data: any, options: ImportOptions): Promise<void>;
  
  // Performance
  getMetrics(): PerformanceMetrics;
  
  // Plugins
  addPlugin(plugin: CanvasPlugin): void;
  removePlugin(id: string): void;
  
  // Cleanup
  destroy(): void;
}

// Hook Types
export interface UseCanvasOptions {
  config?: Partial<CanvasConfig>;
  plugins?: CanvasPlugin[];
  onReady?: (canvas: CanvasInstance) => void;
  onError?: (error: Error) => void;
}

export interface UseCanvasReturn {
  canvas: CanvasInstance | null;
  isReady: boolean;
  error: Error | null;
  metrics: PerformanceMetrics | null;
}

// Component Props
export interface CanvasProps {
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

// Integration with Artifact System
export interface ArtifactCanvasObject extends CanvasObject {
  artifactId: string;
  artifact: Artifact;
  renderData: any; // Rendered representation of the artifact
}

// Canvas Tool Categories
export interface ToolCategory {
  id: string;
  name: string;
  icon: string;
  tools: Tool[];
  expanded: boolean;
}

// Snapping and Alignment
export interface SnapSettings {
  enabled: boolean;
  threshold: number;
  snapToGrid: boolean;
  snapToObjects: boolean;
  snapToGuides: boolean;
  snapToPixels: boolean;
  showSnapLines: boolean;
}

// Measurement and Units
export interface MeasurementSystem {
  unit: 'px' | 'mm' | 'cm' | 'in' | 'pt' | '%';
  dpi: number;
  precision: number;
  showMeasurements: boolean;
}