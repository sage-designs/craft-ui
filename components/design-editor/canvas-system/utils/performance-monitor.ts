// Production Ready Performance Monitor
'use client';

import type { PerformanceMetrics } from '../types';

export interface PerformanceOptions {
  sampleSize: number;
  alertThreshold: number; // FPS threshold for alerts
  enableGPUMetrics: boolean;
  enableMemoryTracking: boolean;
}

const DEFAULT_OPTIONS: PerformanceOptions = {
  sampleSize: 60, // Track last 60 frames
  alertThreshold: 30, // Alert if FPS drops below 30
  enableGPUMetrics: true,
  enableMemoryTracking: true
};

export class PerformanceMonitor {
  private options: PerformanceOptions;
  private frameTimes: number[] = [];
  private frameCount = 0;
  private lastFrameTime = 0;
  private startTime = 0;
  private drawCalls = 0;
  private triangles = 0;
  private isMonitoring = false;
  private alertCallbacks: ((metrics: PerformanceMetrics) => void)[] = [];
  private gpuInfo: any = null;

  constructor(options: Partial<PerformanceOptions> = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this.initializeGPUInfo();
  }

  startFrame(): void {
    this.startTime = performance.now();
    this.drawCalls = 0;
    this.triangles = 0;
    this.isMonitoring = true;
  }

  endFrame(): void {
    if (!this.isMonitoring) return;

    const frameTime = performance.now() - this.startTime;
    this.frameTimes.push(frameTime);
    
    // Keep only the last N frames
    if (this.frameTimes.length > this.options.sampleSize) {
      this.frameTimes.shift();
    }

    this.frameCount++;
    this.lastFrameTime = frameTime;
    this.isMonitoring = false;

    // Check for performance alerts
    const currentFPS = this.getCurrentFPS();
    if (currentFPS < this.options.alertThreshold) {
      this.triggerAlert();
    }
  }

  addDrawCall(triangleCount = 0): void {
    this.drawCalls++;
    this.triangles += triangleCount;
  }

  getMetrics(): PerformanceMetrics {
    const fps = this.getCurrentFPS();
    const avgFrameTime = this.getAverageFrameTime();
    const memory = this.getMemoryUsage();

    return {
      fps,
      frameTime: avgFrameTime,
      drawCalls: this.drawCalls,
      triangles: this.triangles,
      memory,
      gpu: this.gpuInfo || {
        vendor: 'Unknown',
        renderer: 'Unknown',
        version: 'Unknown'
      }
    };
  }

  getCurrentFPS(): number {
    if (this.frameTimes.length < 2) return 0;
    
    const avgFrameTime = this.getAverageFrameTime();
    return avgFrameTime > 0 ? 1000 / avgFrameTime : 0;
  }

  getAverageFrameTime(): number {
    if (this.frameTimes.length === 0) return 0;
    
    const sum = this.frameTimes.reduce((a, b) => a + b, 0);
    return sum / this.frameTimes.length;
  }

  getMinFrameTime(): number {
    return this.frameTimes.length > 0 ? Math.min(...this.frameTimes) : 0;
  }

  getMaxFrameTime(): number {
    return this.frameTimes.length > 0 ? Math.max(...this.frameTimes) : 0;
  }

  getFrameTimeVariance(): number {
    if (this.frameTimes.length < 2) return 0;
    
    const avg = this.getAverageFrameTime();
    const variance = this.frameTimes.reduce((sum, time) => {
      return sum + Math.pow(time - avg, 2);
    }, 0) / this.frameTimes.length;
    
    return Math.sqrt(variance);
  }

  getMemoryUsage(): PerformanceMetrics['memory'] {
    if (!this.options.enableMemoryTracking) {
      return { used: 0, total: 0, textures: 0, geometries: 0 };
    }

    // Use Performance API if available
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return {
        used: memory.usedJSHeapSize || 0,
        total: memory.totalJSHeapSize || 0,
        textures: this.estimateTextureMemory(),
        geometries: this.estimateGeometryMemory()
      };
    }

    return {
      used: 0,
      total: 0,
      textures: 0,
      geometries: 0
    };
  }

  onAlert(callback: (metrics: PerformanceMetrics) => void): void {
    this.alertCallbacks.push(callback);
  }

  offAlert(callback: (metrics: PerformanceMetrics) => void): void {
    const index = this.alertCallbacks.indexOf(callback);
    if (index > -1) {
      this.alertCallbacks.splice(index, 1);
    }
  }

  reset(): void {
    this.frameTimes = [];
    this.frameCount = 0;
    this.lastFrameTime = 0;
    this.drawCalls = 0;
    this.triangles = 0;
  }

  getDetailedStats(): {
    fps: {
      current: number;
      average: number;
      min: number;
      max: number;
    };
    frameTime: {
      current: number;
      average: number;
      min: number;
      max: number;
      variance: number;
    };
    rendering: {
      drawCalls: number;
      triangles: number;
      drawCallsPerFrame: number;
      trianglesPerFrame: number;
    };
    memory: PerformanceMetrics['memory'];
  } {
    const currentFPS = this.getCurrentFPS();
    const avgFrameTime = this.getAverageFrameTime();
    const minFrameTime = this.getMinFrameTime();
    const maxFrameTime = this.getMaxFrameTime();
    const variance = this.getFrameTimeVariance();
    const memory = this.getMemoryUsage();

    return {
      fps: {
        current: currentFPS,
        average: currentFPS, // Could track historical average
        min: maxFrameTime > 0 ? 1000 / maxFrameTime : 0,
        max: minFrameTime > 0 ? 1000 / minFrameTime : 0
      },
      frameTime: {
        current: this.lastFrameTime,
        average: avgFrameTime,
        min: minFrameTime,
        max: maxFrameTime,
        variance
      },
      rendering: {
        drawCalls: this.drawCalls,
        triangles: this.triangles,
        drawCallsPerFrame: this.frameCount > 0 ? this.drawCalls / this.frameCount : 0,
        trianglesPerFrame: this.frameCount > 0 ? this.triangles / this.frameCount : 0
      },
      memory
    };
  }

  // Performance optimization suggestions
  getOptimizationSuggestions(): string[] {
    const suggestions: string[] = [];
    const metrics = this.getMetrics();
    const stats = this.getDetailedStats();

    if (metrics.fps < 30) {
      suggestions.push('Low FPS detected. Consider reducing visual complexity.');
    }

    if (stats.rendering.drawCallsPerFrame > 100) {
      suggestions.push('High draw call count. Consider batching similar objects.');
    }

    if (stats.rendering.trianglesPerFrame > 100000) {
      suggestions.push('High triangle count. Consider using LOD or simplifying models.');
    }

    if (stats.frameTime.variance > 5) {
      suggestions.push('Inconsistent frame times. Check for expensive operations in render loop.');
    }

    if (metrics.memory.used > metrics.memory.total * 0.8) {
      suggestions.push('High memory usage. Consider optimizing textures and geometry.');
    }

    return suggestions;
  }

  // Export performance data for analysis
  exportData(): string {
    return JSON.stringify({
      timestamp: new Date().toISOString(),
      frameTimes: this.frameTimes,
      frameCount: this.frameCount,
      metrics: this.getMetrics(),
      stats: this.getDetailedStats(),
      suggestions: this.getOptimizationSuggestions()
    });
  }

  destroy(): void {
    this.reset();
    this.alertCallbacks = [];
  }

  private initializeGPUInfo(): void {
    if (!this.options.enableGPUMetrics) return;

    try {
      // Try to get WebGL context for GPU info
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      
      if (gl) {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        if (debugInfo) {
          this.gpuInfo = {
            vendor: gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL),
            renderer: gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL),
            version: gl.getParameter(gl.VERSION)
          };
        } else {
          this.gpuInfo = {
            vendor: gl.getParameter(gl.VENDOR),
            renderer: gl.getParameter(gl.RENDERER),
            version: gl.getParameter(gl.VERSION)
          };
        }
      }
    } catch (error) {
      console.warn('Could not retrieve GPU information:', error);
    }
  }

  private triggerAlert(): void {
    const metrics = this.getMetrics();
    this.alertCallbacks.forEach(callback => {
      try {
        callback(metrics);
      } catch (error) {
        console.error('Error in performance alert callback:', error);
      }
    });
  }

  private estimateTextureMemory(): number {
    // This would need to be implemented based on actual texture tracking
    return 0;
  }

  private estimateGeometryMemory(): number {
    // This would need to be implemented based on actual geometry tracking
    return 0;
  }
}

// Utility function to create a performance monitor with common settings
export function createPerformanceMonitor(options?: Partial<PerformanceOptions>): PerformanceMonitor {
  return new PerformanceMonitor(options);
}

// Performance profiler for specific operations
export class PerformanceProfiler {
  private profiles: Map<string, number[]> = new Map();

  start(name: string): () => void {
    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      if (!this.profiles.has(name)) {
        this.profiles.set(name, []);
      }
      
      this.profiles.get(name)!.push(duration);
    };
  }

  getProfile(name: string): {
    count: number;
    total: number;
    average: number;
    min: number;
    max: number;
  } | null {
    const times = this.profiles.get(name);
    if (!times || times.length === 0) return null;

    return {
      count: times.length,
      total: times.reduce((a, b) => a + b, 0),
      average: times.reduce((a, b) => a + b, 0) / times.length,
      min: Math.min(...times),
      max: Math.max(...times)
    };
  }

  getAllProfiles(): Record<string, ReturnType<PerformanceProfiler['getProfile']>> {
    const result: Record<string, any> = {};
    
    for (const [name] of this.profiles) {
      result[name] = this.getProfile(name);
    }
    
    return result;
  }

  clear(name?: string): void {
    if (name) {
      this.profiles.delete(name);
    } else {
      this.profiles.clear();
    }
  }
}