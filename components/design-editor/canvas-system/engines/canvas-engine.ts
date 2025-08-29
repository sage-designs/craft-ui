// Production Ready Canvas Engine - Multi-Backend Support
'use client';

import type { 
  CanvasConfig, 
  CanvasState, 
  CanvasObject, 
  CanvasEngine as CanvasEngineType,
  ExportOptions,
  ImportOptions,
  PerformanceMetrics
} from '../types';

// Base Engine Interface
export interface ICanvasEngine {
  initialize(): Promise<void>;
  render(state: CanvasState): void;
  clear(): void;
  resize(width: number, height: number): void;
  getContext(): CanvasRenderingContext2D | WebGLRenderingContext | WebGL2RenderingContext;
  export(options: ExportOptions): Promise<Blob | string>;
  import(data: any, options: ImportOptions): Promise<void>;
  destroy(): void;
}

// HTML5 Canvas 2D Engine
class HTML5CanvasEngine implements ICanvasEngine {
  private canvas: HTMLCanvasElement;
  private context: CanvasRenderingContext2D;
  private config: CanvasConfig;

  constructor(element: HTMLElement, config: CanvasConfig) {
    this.config = config;
    this.canvas = document.createElement('canvas');
    this.canvas.width = config.width * config.pixelRatio;
    this.canvas.height = config.height * config.pixelRatio;
    this.canvas.style.width = `${config.width}px`;
    this.canvas.style.height = `${config.height}px`;
    
    element.appendChild(this.canvas);
    
    const ctx = this.canvas.getContext('2d', {
      alpha: config.alpha,
      desynchronized: true
    });
    
    if (!ctx) {
      throw new Error('Failed to get 2D rendering context');
    }
    
    this.context = ctx;
    this.context.scale(config.pixelRatio, config.pixelRatio);
  }

  async initialize(): Promise<void> {
    // HTML5 Canvas is ready immediately
  }

  render(state: CanvasState): void {
    this.clear();
    
    // Apply viewport transformation
    this.context.save();
    this.context.translate(state.viewport.x, state.viewport.y);
    this.context.scale(state.viewport.zoom, state.viewport.zoom);
    this.context.rotate(state.viewport.rotation);

    // Render grid if enabled
    if (state.config.grid.enabled) {
      this.renderGrid(state);
    }

    // Render objects by layers
    const layers = Array.from(state.layers.values())
      .sort((a, b) => a.objects.length - b.objects.length); // Simple layer ordering

    layers.forEach(layer => {
      if (!layer.visible) return;
      
      this.context.save();
      this.context.globalAlpha = layer.opacity;
      this.context.globalCompositeOperation = this.getBlendMode(layer.blendMode);
      
      layer.objects.forEach(objectId => {
        const object = state.objects.get(objectId);
        if (object && object.visible) {
          this.renderObject(object);
        }
      });
      
      this.context.restore();
    });

    // Render selection
    if (state.selection.objects.length > 0) {
      this.renderSelection(state.selection);
    }

    // Render guides if enabled
    if (state.config.guides.enabled) {
      this.renderGuides(state);
    }

    this.context.restore();
  }

  clear(): void {
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Fill background
    if (this.config.backgroundColor !== 'transparent') {
      this.context.fillStyle = this.config.backgroundColor;
      this.context.fillRect(0, 0, this.config.width, this.config.height);
    }
  }

  resize(width: number, height: number): void {
    this.config.width = width;
    this.config.height = height;
    this.canvas.width = width * this.config.pixelRatio;
    this.canvas.height = height * this.config.pixelRatio;
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.context.scale(this.config.pixelRatio, this.config.pixelRatio);
  }

  getContext(): CanvasRenderingContext2D {
    return this.context;
  }

  async export(options: ExportOptions): Promise<Blob | string> {
    switch (options.format) {
      case 'png':
      case 'jpg':
        return new Promise((resolve) => {
          this.canvas.toBlob((blob) => {
            resolve(blob!);
          }, `image/${options.format}`, options.quality);
        });
      
      case 'svg':
        // Convert canvas to SVG (simplified)
        return this.exportToSVG();
      
      case 'json':
        // Export canvas state as JSON
        return JSON.stringify({
          width: this.config.width,
          height: this.config.height,
          objects: [], // Would include serialized objects
        });
      
      default:
        throw new Error(`Unsupported export format: ${options.format}`);
    }
  }

  async import(data: any, options: ImportOptions): Promise<void> {
    // Import implementation
  }

  destroy(): void {
    this.canvas.remove();
  }

  private renderGrid(state: CanvasState): void {
    const { grid } = state.config;
    const { viewport } = state;
    
    this.context.save();
    this.context.strokeStyle = grid.color;
    this.context.globalAlpha = grid.opacity;
    this.context.lineWidth = 1 / viewport.zoom;
    
    const startX = Math.floor(-viewport.x / grid.size) * grid.size;
    const startY = Math.floor(-viewport.y / grid.size) * grid.size;
    const endX = startX + (viewport.width / viewport.zoom) + grid.size;
    const endY = startY + (viewport.height / viewport.zoom) + grid.size;
    
    this.context.beginPath();
    
    // Vertical lines
    for (let x = startX; x <= endX; x += grid.size) {
      this.context.moveTo(x, startY);
      this.context.lineTo(x, endY);
    }
    
    // Horizontal lines
    for (let y = startY; y <= endY; y += grid.size) {
      this.context.moveTo(startX, y);
      this.context.lineTo(endX, y);
    }
    
    this.context.stroke();
    this.context.restore();
  }

  private renderObject(object: CanvasObject): void {
    this.context.save();
    
    // Apply object transform
    this.context.translate(object.transform.x, object.transform.y);
    this.context.rotate(object.transform.rotation * Math.PI / 180);
    this.context.scale(object.transform.scaleX, object.transform.scaleY);
    this.context.globalAlpha = object.opacity;
    this.context.globalCompositeOperation = this.getBlendMode(object.blendMode);
    
    // Render based on object type
    switch (object.type) {
      case 'rectangle':
        this.renderRectangle(object);
        break;
      case 'circle':
        this.renderCircle(object);
        break;
      case 'text':
        this.renderText(object);
        break;
      case 'image':
        this.renderImage(object);
        break;
      case 'path':
        this.renderPath(object);
        break;
      case 'artifact':
        this.renderArtifact(object);
        break;
      default:
        console.warn(`Unknown object type: ${object.type}`);
    }
    
    this.context.restore();
  }

  private renderRectangle(object: CanvasObject): void {
    const { bounds, style } = object;
    
    // Fill
    if (style.fill) {
      this.applyFill(style.fill);
      this.context.fillRect(0, 0, bounds.width, bounds.height);
    }
    
    // Stroke
    if (style.stroke) {
      this.applyStroke(style.stroke);
      this.context.strokeRect(0, 0, bounds.width, bounds.height);
    }
  }

  private renderCircle(object: CanvasObject): void {
    const { bounds, style } = object;
    const radius = Math.min(bounds.width, bounds.height) / 2;
    
    this.context.beginPath();
    this.context.arc(bounds.width / 2, bounds.height / 2, radius, 0, Math.PI * 2);
    
    // Fill
    if (style.fill) {
      this.applyFill(style.fill);
      this.context.fill();
    }
    
    // Stroke
    if (style.stroke) {
      this.applyStroke(style.stroke);
      this.context.stroke();
    }
  }

  private renderText(object: CanvasObject): void {
    const { data, style } = object;
    
    if (data.text) {
      this.context.font = `${data.fontSize || 16}px ${data.fontFamily || 'Arial'}`;
      this.context.textAlign = data.textAlign || 'left';
      this.context.textBaseline = data.textBaseline || 'top';
      
      if (style.fill) {
        this.applyFill(style.fill);
        this.context.fillText(data.text, 0, 0);
      }
      
      if (style.stroke) {
        this.applyStroke(style.stroke);
        this.context.strokeText(data.text, 0, 0);
      }
    }
  }

  private renderImage(object: CanvasObject): void {
    const { bounds, data } = object;
    
    if (data.image instanceof HTMLImageElement) {
      this.context.drawImage(data.image, 0, 0, bounds.width, bounds.height);
    }
  }

  private renderPath(object: CanvasObject): void {
    const { data, style } = object;
    
    if (data.path) {
      const path = new Path2D(data.path);
      
      if (style.fill) {
        this.applyFill(style.fill);
        this.context.fill(path);
      }
      
      if (style.stroke) {
        this.applyStroke(style.stroke);
        this.context.stroke(path);
      }
    }
  }

  private renderArtifact(object: CanvasObject): void {
    // Render artifact-based objects
    const { data } = object;
    
    if (data.artifact && data.renderData) {
      // Render based on artifact type
      switch (data.artifact.metadata.type) {
        case 'gradient':
          this.renderGradientArtifact(object);
          break;
        case 'particle-system':
          this.renderParticleSystemArtifact(object);
          break;
        default:
          // Fallback rendering
          this.renderRectangle(object);
      }
    }
  }

  private renderGradientArtifact(object: CanvasObject): void {
    const { bounds, data } = object;
    const config = data.artifact.config;
    
    let gradient: CanvasGradient;
    
    switch (config.type) {
      case 'linear':
        gradient = this.context.createLinearGradient(0, 0, bounds.width, bounds.height);
        break;
      case 'radial':
        gradient = this.context.createRadialGradient(
          bounds.width / 2, bounds.height / 2, 0,
          bounds.width / 2, bounds.height / 2, Math.min(bounds.width, bounds.height) / 2
        );
        break;
      default:
        return;
    }
    
    config.colors.forEach((stop: any) => {
      gradient.addColorStop(stop.position, stop.color);
    });
    
    this.context.fillStyle = gradient;
    this.context.fillRect(0, 0, bounds.width, bounds.height);
  }

  private renderParticleSystemArtifact(object: CanvasObject): void {
    // Simplified particle system rendering
    const { data } = object;
    const particles = data.renderData?.particles || [];
    
    particles.forEach((particle: any) => {
      this.context.save();
      this.context.translate(particle.x, particle.y);
      this.context.globalAlpha = particle.alpha;
      this.context.fillStyle = particle.color;
      this.context.beginPath();
      this.context.arc(0, 0, particle.size, 0, Math.PI * 2);
      this.context.fill();
      this.context.restore();
    });
  }

  private renderSelection(selection: any): void {
    const { bounds } = selection;
    
    this.context.save();
    this.context.strokeStyle = '#007bff';
    this.context.lineWidth = 2;
    this.context.setLineDash([5, 5]);
    this.context.strokeRect(bounds.x, bounds.y, bounds.width, bounds.height);
    
    // Render selection handles
    selection.handles.forEach((handle: any) => {
      this.context.fillStyle = '#007bff';
      this.context.fillRect(handle.position.x - 4, handle.position.y - 4, 8, 8);
    });
    
    this.context.restore();
  }

  private renderGuides(state: CanvasState): void {
    // Render guide lines
    const { guides } = state.config;
    
    this.context.save();
    this.context.strokeStyle = guides.color;
    this.context.globalAlpha = guides.opacity;
    this.context.lineWidth = 1;
    this.context.setLineDash([2, 2]);
    
    // Render guide lines (would be stored in state)
    // This is a simplified implementation
    
    this.context.restore();
  }

  private applyFill(fill: any): void {
    switch (fill.type) {
      case 'solid':
        this.context.fillStyle = fill.color || '#000000';
        break;
      case 'gradient':
        // Apply gradient fill
        break;
      case 'pattern':
        // Apply pattern fill
        break;
    }
    
    this.context.globalAlpha *= fill.opacity || 1;
  }

  private applyStroke(stroke: any): void {
    this.context.strokeStyle = stroke.color;
    this.context.lineWidth = stroke.width;
    this.context.lineCap = stroke.lineCap;
    this.context.lineJoin = stroke.lineJoin;
    this.context.globalAlpha *= stroke.opacity || 1;
    
    if (stroke.dashArray) {
      this.context.setLineDash(stroke.dashArray);
      this.context.lineDashOffset = stroke.dashOffset || 0;
    }
  }

  private getBlendMode(blendMode: string): GlobalCompositeOperation {
    const blendModeMap: Record<string, GlobalCompositeOperation> = {
      'normal': 'source-over',
      'multiply': 'multiply',
      'screen': 'screen',
      'overlay': 'overlay',
      'soft-light': 'soft-light',
      'hard-light': 'hard-light',
      'color-dodge': 'color-dodge',
      'color-burn': 'color-burn',
      'darken': 'darken',
      'lighten': 'lighten',
      'difference': 'difference',
      'exclusion': 'exclusion'
    };
    
    return blendModeMap[blendMode] || 'source-over';
  }

  private async exportToSVG(): Promise<string> {
    // Simplified SVG export
    return `<svg width="${this.config.width}" height="${this.config.height}" xmlns="http://www.w3.org/2000/svg">
      <!-- SVG content would be generated here -->
    </svg>`;
  }
}

// WebGL Engine (simplified implementation)
class WebGLCanvasEngine implements ICanvasEngine {
  private canvas: HTMLCanvasElement;
  private context: WebGLRenderingContext | WebGL2RenderingContext;
  private config: CanvasConfig;

  constructor(element: HTMLElement, config: CanvasConfig) {
    this.config = config;
    this.canvas = document.createElement('canvas');
    this.canvas.width = config.width * config.pixelRatio;
    this.canvas.height = config.height * config.pixelRatio;
    this.canvas.style.width = `${config.width}px`;
    this.canvas.style.height = `${config.height}px`;
    
    element.appendChild(this.canvas);
    
    const ctx = this.canvas.getContext('webgl2', {
      alpha: config.alpha,
      antialias: config.antialias,
      preserveDrawingBuffer: config.preserveDrawingBuffer,
      powerPreference: config.powerPreference
    }) || this.canvas.getContext('webgl', {
      alpha: config.alpha,
      antialias: config.antialias,
      preserveDrawingBuffer: config.preserveDrawingBuffer,
      powerPreference: config.powerPreference
    });
    
    if (!ctx) {
      throw new Error('WebGL not supported');
    }
    
    this.context = ctx;
  }

  async initialize(): Promise<void> {
    // Initialize WebGL shaders, buffers, etc.
  }

  render(state: CanvasState): void {
    // WebGL rendering implementation
    this.clear();
    // Render objects using WebGL
  }

  clear(): void {
    const gl = this.context;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }

  resize(width: number, height: number): void {
    this.config.width = width;
    this.config.height = height;
    this.canvas.width = width * this.config.pixelRatio;
    this.canvas.height = height * this.config.pixelRatio;
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.context.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  getContext(): WebGLRenderingContext | WebGL2RenderingContext {
    return this.context;
  }

  async export(options: ExportOptions): Promise<Blob | string> {
    // WebGL export implementation
    return new Promise((resolve) => {
      this.canvas.toBlob((blob) => {
        resolve(blob!);
      }, `image/${options.format}`, options.quality);
    });
  }

  async import(data: any, options: ImportOptions): Promise<void> {
    // WebGL import implementation
  }

  destroy(): void {
    this.canvas.remove();
  }
}

// Main Canvas Engine Factory
export class CanvasEngine {
  private engine: ICanvasEngine;

  constructor(element: HTMLElement, config: CanvasConfig) {
    switch (config.engine) {
      case 'html5':
        this.engine = new HTML5CanvasEngine(element, config);
        break;
      case 'webgl':
        try {
          this.engine = new WebGLCanvasEngine(element, config);
        } catch (error) {
          console.warn('WebGL not available, falling back to HTML5 Canvas');
          this.engine = new HTML5CanvasEngine(element, config);
        }
        break;
      case 'three':
      case 'pixi':
      case 'fabric':
        // These would be implemented as separate engines
        console.warn(`${config.engine} engine not implemented, using HTML5 Canvas`);
        this.engine = new HTML5CanvasEngine(element, config);
        break;
      default:
        this.engine = new HTML5CanvasEngine(element, config);
    }
  }

  async initialize(): Promise<void> {
    return this.engine.initialize();
  }

  render(state: CanvasState): void {
    this.engine.render(state);
  }

  clear(): void {
    this.engine.clear();
  }

  resize(width: number, height: number): void {
    this.engine.resize(width, height);
  }

  getContext(): CanvasRenderingContext2D | WebGLRenderingContext | WebGL2RenderingContext {
    return this.engine.getContext();
  }

  async export(options: ExportOptions): Promise<Blob | string> {
    return this.engine.export(options);
  }

  async import(data: any, options: ImportOptions): Promise<void> {
    return this.engine.import(data, options);
  }

  destroy(): void {
    this.engine.destroy();
  }
}