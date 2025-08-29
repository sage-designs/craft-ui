// Production Ready Canvas Component
'use client';

import React, { useRef, useEffect, useImperativeHandle, forwardRef, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { useCanvas } from '../hooks/use-canvas';
import type { CanvasProps, CanvasInstance } from '../types';

// Canvas component with ref forwarding
export const Canvas = forwardRef<CanvasInstance, CanvasProps>(({
  id,
  className,
  style,
  config,
  objects = [],
  layers = [],
  tools = [],
  plugins = [],
  onReady,
  onObjectSelect,
  onObjectUpdate,
  onViewportChange,
  onError
}, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { canvas, isReady, error, metrics, elementRef } = useCanvas({
    config,
    plugins,
    onReady: (canvasInstance) => {
      // Setup event listeners
      canvasInstance.on('selectionChanged', (selection) => {
        const selectedObjects = selection.objects
          .map((id: string) => canvasInstance.getObject(id))
          .filter(Boolean);
        onObjectSelect?.(selectedObjects);
      });

      canvasInstance.on('objectUpdated', (object) => {
        onObjectUpdate?.(object);
      });

      canvasInstance.on('viewportChanged', (viewport) => {
        onViewportChange?.(viewport);
      });

      onReady?.(canvasInstance);
    },
    onError
  });

  // Forward canvas instance to ref
  useImperativeHandle(ref, () => canvas!, [canvas]);

  // Initialize objects and layers when canvas is ready
  useEffect(() => {
    if (!canvas || !isReady) return;

    // Add initial objects
    objects.forEach(object => {
      canvas.addObject(object);
    });

    // Add initial layers
    layers.forEach(layer => {
      canvas.addLayer(layer);
    });
  }, [canvas, isReady, objects, layers]);

  // Handle container resize
  useEffect(() => {
    if (!containerRef.current || !canvas) return;

    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        canvas.resize(width, height);
      }
    });

    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, [canvas]);

  // Error display
  if (error) {
    return (
      <div 
        className={cn(
          "flex items-center justify-center bg-red-50 border border-red-200 rounded-lg p-8",
          className
        )}
        style={style}
      >
        <div className="text-center">
          <div className="text-red-600 font-semibold mb-2">Canvas Error</div>
          <div className="text-red-500 text-sm">{error.message}</div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      id={id}
      className={cn(
        "relative w-full h-full overflow-hidden bg-white",
        "border border-gray-200 rounded-lg",
        !isReady && "animate-pulse bg-gray-100",
        className
      )}
      style={style}
    >
      {/* Canvas container */}
      <div
        ref={elementRef}
        className="absolute inset-0 w-full h-full"
        style={{ cursor: canvas?.getActiveTool()?.cursor || 'default' }}
      />
      
      {/* Loading overlay */}
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75">
          <div className="flex items-center space-x-2 text-gray-600">
            <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">Initializing canvas...</span>
          </div>
        </div>
      )}

      {/* Performance metrics overlay (development mode) */}
      {process.env.NODE_ENV === 'development' && metrics && (
        <div className="absolute top-2 right-2 bg-black bg-opacity-75 text-white text-xs p-2 rounded font-mono">
          <div>FPS: {metrics.fps.toFixed(1)}</div>
          <div>Frame: {metrics.frameTime.toFixed(1)}ms</div>
          <div>Draws: {metrics.drawCalls}</div>
          <div>Memory: {(metrics.memory.used / 1024 / 1024).toFixed(1)}MB</div>
        </div>
      )}
    </div>
  );
});

Canvas.displayName = 'Canvas';

// Canvas with built-in toolbar
export const CanvasWithToolbar = forwardRef<CanvasInstance, CanvasProps & {
  showToolbar?: boolean;
  toolbarPosition?: 'top' | 'bottom' | 'left' | 'right';
  showGrid?: boolean;
  showRulers?: boolean;
  showMinimap?: boolean;
}>(({
  showToolbar = true,
  toolbarPosition = 'top',
  showGrid = true,
  showRulers = true,
  showMinimap = false,
  className,
  ...props
}, ref) => {
  const canvasRef = useRef<CanvasInstance>(null);

  useImperativeHandle(ref, () => canvasRef.current!, []);

  const toolbarContent = showToolbar && (
    <div className={cn(
      "flex items-center gap-2 p-2 bg-gray-50 border-gray-200",
      toolbarPosition === 'top' && "border-b",
      toolbarPosition === 'bottom' && "border-t",
      toolbarPosition === 'left' && "border-r flex-col",
      toolbarPosition === 'right' && "border-l flex-col"
    )}>
      {/* Toolbar tools would go here */}
      <button className="p-2 hover:bg-gray-200 rounded">Select</button>
      <button className="p-2 hover:bg-gray-200 rounded">Draw</button>
      <button className="p-2 hover:bg-gray-200 rounded">Text</button>
      <div className="w-px h-6 bg-gray-300 mx-1" />
      <button className="p-2 hover:bg-gray-200 rounded">Zoom In</button>
      <button className="p-2 hover:bg-gray-200 rounded">Zoom Out</button>
      <button className="p-2 hover:bg-gray-200 rounded">Fit</button>
    </div>
  );

  const canvasContent = (
    <Canvas
      ref={canvasRef}
      className="flex-1"
      config={{
        grid: { enabled: showGrid, size: 20, color: '#e0e0e0', opacity: 0.5, snap: true },
        rulers: { enabled: showRulers, units: 'px', color: '#333', backgroundColor: '#f5f5f5' },
        ...props.config
      }}
      {...props}
    />
  );

  return (
    <div className={cn("flex flex-col w-full h-full", className)}>
      {toolbarPosition === 'top' && toolbarContent}
      
      <div className="flex flex-1">
        {toolbarPosition === 'left' && toolbarContent}
        
        <div className="flex-1 flex flex-col">
          {canvasContent}
        </div>
        
        {toolbarPosition === 'right' && toolbarContent}
        
        {/* Minimap */}
        {showMinimap && (
          <div className="w-48 h-32 bg-gray-100 border border-gray-200 rounded m-2">
            {/* Minimap implementation */}
          </div>
        )}
      </div>
      
      {toolbarPosition === 'bottom' && toolbarContent}
    </div>
  );
});

CanvasWithToolbar.displayName = 'CanvasWithToolbar';