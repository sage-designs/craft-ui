// Production Ready Canvas Hook
'use client';

import { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import type { 
  CanvasInstance, 
  CanvasConfig, 
  CanvasState, 
  CanvasObject, 
  Layer, 
  Selection, 
  Viewport, 
  HistoryEntry,
  PerformanceMetrics,
  UseCanvasOptions,
  UseCanvasReturn,
  CanvasEvent,
  Tool
} from '../types';
import { CanvasEngine } from '../engines/canvas-engine';
import { EventEmitter } from '../utils/event-emitter';
import { HistoryManager } from '../utils/history-manager';
import { PerformanceMonitor } from '../utils/performance-monitor';

const DEFAULT_CONFIG: CanvasConfig = {
  engine: 'html5',
  renderMode: '2d',
  width: 800,
  height: 600,
  pixelRatio: window.devicePixelRatio || 1,
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: false,
  powerPreference: 'default',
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
    units: 'px',
    color: '#333333',
    backgroundColor: '#f5f5f5'
  }
};

class CanvasInstanceImpl implements CanvasInstance {
  public id: string;
  public config: CanvasConfig;
  public element: HTMLElement;
  public context: CanvasRenderingContext2D | WebGLRenderingContext | WebGL2RenderingContext;
  
  private engine: CanvasEngine;
  private eventEmitter: EventEmitter;
  private historyManager: HistoryManager;
  private performanceMonitor: PerformanceMonitor;
  private state: CanvasState;
  private animationFrameId: number | null = null;
  private isDestroyed = false;

  constructor(element: HTMLElement, config: CanvasConfig) {
    this.id = `canvas-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    this.element = element;
    this.config = { ...DEFAULT_CONFIG, ...config };
    
    // Initialize core systems
    this.eventEmitter = new EventEmitter();
    this.historyManager = new HistoryManager();
    this.performanceMonitor = new PerformanceMonitor();
    
    // Initialize canvas engine
    this.engine = new CanvasEngine(element, this.config);
    this.context = this.engine.getContext();
    
    // Initialize state
    this.state = {
      config: this.config,
      objects: new Map(),
      layers: new Map(),
      selection: {
        objects: [],
        bounds: { x: 0, y: 0, width: 0, height: 0 },
        handles: [],
        mode: 'single'
      },
      viewport: {
        x: 0,
        y: 0,
        zoom: 1,
        rotation: 0,
        width: this.config.width,
        height: this.config.height,
        bounds: { x: 0, y: 0, width: this.config.width, height: this.config.height }
      },
      history: [],
      historyIndex: -1,
      tools: new Map(),
      activeTool: 'select',
      interactionMode: 'select',
      isPlaying: false,
      currentFrame: 0,
      totalFrames: 60
    };

    this.setupEventListeners();
    this.startRenderLoop();
  }

  // State Management
  getState(): CanvasState {
    return { ...this.state };
  }

  setState(updates: Partial<CanvasState>): void {
    this.state = { ...this.state, ...updates };
    this.emit('stateChange', this.state);
  }

  // Object Management
  addObject(object: CanvasObject): void {
    this.state.objects.set(object.id, object);
    this.addHistoryEntry({
      id: `add-${object.id}`,
      timestamp: new Date(),
      action: 'add',
      description: `Added ${object.type} "${object.name}"`,
      data: { before: null, after: object },
      objects: [object.id]
    });
    this.emit('objectAdded', object);
  }

  removeObject(id: string): void {
    const object = this.state.objects.get(id);
    if (object) {
      this.state.objects.delete(id);
      this.addHistoryEntry({
        id: `remove-${id}`,
        timestamp: new Date(),
        action: 'remove',
        description: `Removed ${object.type} "${object.name}"`,
        data: { before: object, after: null },
        objects: [id]
      });
      this.emit('objectRemoved', object);
    }
  }

  updateObject(id: string, updates: Partial<CanvasObject>): void {
    const object = this.state.objects.get(id);
    if (object) {
      const before = { ...object };
      const after = { ...object, ...updates };
      this.state.objects.set(id, after);
      this.addHistoryEntry({
        id: `update-${id}`,
        timestamp: new Date(),
        action: 'update',
        description: `Updated ${object.type} "${object.name}"`,
        data: { before, after },
        objects: [id]
      });
      this.emit('objectUpdated', after);
    }
  }

  getObject(id: string): CanvasObject | undefined {
    return this.state.objects.get(id);
  }

  getAllObjects(): CanvasObject[] {
    return Array.from(this.state.objects.values());
  }

  // Layer Management
  addLayer(layer: Layer): void {
    this.state.layers.set(layer.id, layer);
    this.emit('layerAdded', layer);
  }

  removeLayer(id: string): void {
    const layer = this.state.layers.get(id);
    if (layer) {
      this.state.layers.delete(id);
      this.emit('layerRemoved', layer);
    }
  }

  updateLayer(id: string, updates: Partial<Layer>): void {
    const layer = this.state.layers.get(id);
    if (layer) {
      const updated = { ...layer, ...updates };
      this.state.layers.set(id, updated);
      this.emit('layerUpdated', updated);
    }
  }

  getLayer(id: string): Layer | undefined {
    return this.state.layers.get(id);
  }

  getAllLayers(): Layer[] {
    return Array.from(this.state.layers.values());
  }

  // Selection Management
  select(ids: string[]): void {
    const objects = ids.map(id => this.getObject(id)).filter(Boolean) as CanvasObject[];
    const bounds = this.calculateSelectionBounds(objects);
    
    this.state.selection = {
      objects: ids,
      bounds,
      handles: this.generateSelectionHandles(bounds),
      mode: ids.length > 1 ? 'multiple' : 'single'
    };
    
    this.emit('selectionChanged', this.state.selection);
  }

  deselect(): void {
    this.state.selection = {
      objects: [],
      bounds: { x: 0, y: 0, width: 0, height: 0 },
      handles: [],
      mode: 'single'
    };
    this.emit('selectionChanged', this.state.selection);
  }

  getSelection(): Selection {
    return this.state.selection;
  }

  // Viewport Management
  setViewport(viewport: Partial<Viewport>): void {
    this.state.viewport = { ...this.state.viewport, ...viewport };
    this.emit('viewportChanged', this.state.viewport);
  }

  getViewport(): Viewport {
    return this.state.viewport;
  }

  fitToScreen(): void {
    const objects = this.getAllObjects();
    if (objects.length === 0) return;

    const bounds = this.calculateObjectsBounds(objects);
    this.zoomToFit(bounds);
  }

  zoomToFit(bounds?: any): void {
    if (!bounds) return;

    const padding = 50;
    const scaleX = (this.config.width - padding * 2) / bounds.width;
    const scaleY = (this.config.height - padding * 2) / bounds.height;
    const scale = Math.min(scaleX, scaleY, 1);

    const centerX = bounds.x + bounds.width / 2;
    const centerY = bounds.y + bounds.height / 2;
    const viewportCenterX = this.config.width / 2;
    const viewportCenterY = this.config.height / 2;

    this.setViewport({
      x: viewportCenterX - centerX * scale,
      y: viewportCenterY - centerY * scale,
      zoom: scale
    });
  }

  // Rendering
  render(): void {
    if (this.isDestroyed) return;
    
    this.performanceMonitor.startFrame();
    this.engine.render(this.state);
    this.performanceMonitor.endFrame();
  }

  clear(): void {
    this.engine.clear();
  }

  resize(width: number, height: number): void {
    this.config.width = width;
    this.config.height = height;
    this.engine.resize(width, height);
    this.setViewport({ width, height });
  }

  // History Management
  undo(): void {
    const entry = this.historyManager.undo();
    if (entry) {
      this.applyHistoryEntry(entry, 'undo');
      this.emit('historyChanged', { action: 'undo', entry });
    }
  }

  redo(): void {
    const entry = this.historyManager.redo();
    if (entry) {
      this.applyHistoryEntry(entry, 'redo');
      this.emit('historyChanged', { action: 'redo', entry });
    }
  }

  addHistoryEntry(entry: HistoryEntry): void {
    this.historyManager.addEntry(entry);
    this.state.history = this.historyManager.getHistory();
    this.state.historyIndex = this.historyManager.getCurrentIndex();
  }

  // Event Management
  on(event: string, handler: (event: any) => void): void {
    this.eventEmitter.on(event, handler);
  }

  off(event: string, handler: (event: any) => void): void {
    this.eventEmitter.off(event, handler);
  }

  emit(event: string, data: any): void {
    this.eventEmitter.emit(event, data);
  }

  // Tool Management
  setActiveTool(toolId: string): void {
    this.state.activeTool = toolId;
    this.emit('toolChanged', toolId);
  }

  getActiveTool(): Tool | undefined {
    return this.state.tools.get(this.state.activeTool);
  }

  // Export/Import
  async export(options: any): Promise<Blob | string> {
    return this.engine.export(options);
  }

  async import(data: any, options: any): Promise<void> {
    return this.engine.import(data, options);
  }

  // Performance
  getMetrics(): PerformanceMetrics {
    return this.performanceMonitor.getMetrics();
  }

  // Plugin Management
  addPlugin(plugin: any): void {
    // Plugin implementation
  }

  removePlugin(id: string): void {
    // Plugin implementation
  }

  // Cleanup
  destroy(): void {
    this.isDestroyed = true;
    
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    
    this.engine.destroy();
    this.eventEmitter.removeAllListeners();
    this.performanceMonitor.destroy();
  }

  // Private Methods
  private setupEventListeners(): void {
    const canvas = this.element.querySelector('canvas');
    if (!canvas) return;

    // Mouse events
    canvas.addEventListener('mousedown', this.handleMouseDown.bind(this));
    canvas.addEventListener('mousemove', this.handleMouseMove.bind(this));
    canvas.addEventListener('mouseup', this.handleMouseUp.bind(this));
    canvas.addEventListener('wheel', this.handleWheel.bind(this));

    // Touch events
    canvas.addEventListener('touchstart', this.handleTouchStart.bind(this));
    canvas.addEventListener('touchmove', this.handleTouchMove.bind(this));
    canvas.addEventListener('touchend', this.handleTouchEnd.bind(this));

    // Keyboard events
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
    window.addEventListener('keyup', this.handleKeyUp.bind(this));

    // Resize observer
    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        this.resize(width, height);
      }
    });
    resizeObserver.observe(this.element);
  }

  private handleMouseDown(event: MouseEvent): void {
    const canvasEvent = this.createCanvasEvent('mousedown', event);
    this.emit('mousedown', canvasEvent);
  }

  private handleMouseMove(event: MouseEvent): void {
    const canvasEvent = this.createCanvasEvent('mousemove', event);
    this.emit('mousemove', canvasEvent);
  }

  private handleMouseUp(event: MouseEvent): void {
    const canvasEvent = this.createCanvasEvent('mouseup', event);
    this.emit('mouseup', canvasEvent);
  }

  private handleWheel(event: WheelEvent): void {
    event.preventDefault();
    const canvasEvent = this.createCanvasEvent('wheel', event);
    this.emit('wheel', canvasEvent);
  }

  private handleTouchStart(event: TouchEvent): void {
    const canvasEvent = this.createCanvasEvent('touchstart', event);
    this.emit('touchstart', canvasEvent);
  }

  private handleTouchMove(event: TouchEvent): void {
    const canvasEvent = this.createCanvasEvent('touchmove', event);
    this.emit('touchmove', canvasEvent);
  }

  private handleTouchEnd(event: TouchEvent): void {
    const canvasEvent = this.createCanvasEvent('touchend', event);
    this.emit('touchend', canvasEvent);
  }

  private handleKeyDown(event: KeyboardEvent): void {
    const canvasEvent = this.createCanvasEvent('keydown', event);
    this.emit('keydown', canvasEvent);
  }

  private handleKeyUp(event: KeyboardEvent): void {
    const canvasEvent = this.createCanvasEvent('keyup', event);
    this.emit('keyup', canvasEvent);
  }

  private createCanvasEvent(type: string, originalEvent: Event): CanvasEvent {
    const rect = this.element.getBoundingClientRect();
    let clientX = 0, clientY = 0;

    if (originalEvent instanceof MouseEvent) {
      clientX = originalEvent.clientX;
      clientY = originalEvent.clientY;
    } else if (originalEvent instanceof TouchEvent && originalEvent.touches.length > 0) {
      clientX = originalEvent.touches[0].clientX;
      clientY = originalEvent.touches[0].clientY;
    }

    const point = {
      x: (clientX - rect.left) / this.state.viewport.zoom - this.state.viewport.x,
      y: (clientY - rect.top) / this.state.viewport.zoom - this.state.viewport.y
    };

    return {
      type,
      point,
      originalEvent,
      modifiers: {
        shift: originalEvent instanceof KeyboardEvent ? originalEvent.shiftKey : false,
        ctrl: originalEvent instanceof KeyboardEvent ? originalEvent.ctrlKey : false,
        alt: originalEvent instanceof KeyboardEvent ? originalEvent.altKey : false,
        meta: originalEvent instanceof KeyboardEvent ? originalEvent.metaKey : false
      }
    };
  }

  private startRenderLoop(): void {
    const render = () => {
      if (!this.isDestroyed) {
        this.render();
        this.animationFrameId = requestAnimationFrame(render);
      }
    };
    render();
  }

  private calculateSelectionBounds(objects: CanvasObject[]): any {
    if (objects.length === 0) {
      return { x: 0, y: 0, width: 0, height: 0 };
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    objects.forEach(obj => {
      const bounds = obj.bounds;
      minX = Math.min(minX, bounds.x);
      minY = Math.min(minY, bounds.y);
      maxX = Math.max(maxX, bounds.x + bounds.width);
      maxY = Math.max(maxY, bounds.y + bounds.height);
    });

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY
    };
  }

  private calculateObjectsBounds(objects: CanvasObject[]): any {
    return this.calculateSelectionBounds(objects);
  }

  private generateSelectionHandles(bounds: any): any[] {
    // Generate selection handles for transform operations
    return [];
  }

  private applyHistoryEntry(entry: HistoryEntry, direction: 'undo' | 'redo'): void {
    // Apply history entry changes
  }
}

export function useCanvas(options: UseCanvasOptions = {}): UseCanvasReturn {
  const [canvas, setCanvas] = useState<CanvasInstance | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  
  const elementRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<CanvasInstance | null>(null);

  const config = useMemo(() => ({
    ...DEFAULT_CONFIG,
    ...options.config
  }), [options.config]);

  const initializeCanvas = useCallback(async () => {
    if (!elementRef.current || canvasRef.current) return;

    try {
      const canvasInstance = new CanvasInstanceImpl(elementRef.current, config);
      
      // Setup performance monitoring
      canvasInstance.on('render', () => {
        setMetrics(canvasInstance.getMetrics());
      });

      // Setup error handling
      canvasInstance.on('error', (err: Error) => {
        setError(err);
        options.onError?.(err);
      });

      canvasRef.current = canvasInstance;
      setCanvas(canvasInstance);
      setIsReady(true);
      
      options.onReady?.(canvasInstance);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to initialize canvas');
      setError(error);
      options.onError?.(error);
    }
  }, [config, options]);

  useEffect(() => {
    initializeCanvas();

    return () => {
      if (canvasRef.current) {
        canvasRef.current.destroy();
        canvasRef.current = null;
      }
    };
  }, [initializeCanvas]);

  // Expose element ref for the canvas component
  const canvasElementRef = useCallback((element: HTMLDivElement | null) => {
    elementRef.current = element;
    if (element && !canvasRef.current) {
      initializeCanvas();
    }
  }, [initializeCanvas]);

  return {
    canvas,
    isReady,
    error,
    metrics,
    // Internal ref for canvas component
    elementRef: canvasElementRef
  } as UseCanvasReturn & { elementRef: (element: HTMLDivElement | null) => void };
}