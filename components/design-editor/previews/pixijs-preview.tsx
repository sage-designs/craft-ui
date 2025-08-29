'use client';

import React, { useEffect, useRef } from 'react';
import { useDesignEditorStore } from '@/lib/stores/design-editor-store';
import { getAdapter } from '@/lib/adapters/adapter-registry';

interface PixiJSPreviewProps {
  className?: string;
}

export function PixiJSPreview({ className }: PixiJSPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appRef = useRef<any>(null);
  const objectRef = useRef<any>(null);

  const { properties, selectedElement } = useDesignEditorStore();
  const adapter = getAdapter('pixijs');

  useEffect(() => {
    if (!canvasRef.current || !selectedElement) return;

    // Initialize PixiJS application (mock implementation)
    const initPixiApp = async () => {
      // In a real implementation, you would import and use actual PixiJS
      // For now, we'll create a mock canvas-based preview
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext('2d')!;
      
      // Set canvas size
      canvas.width = 800;
      canvas.height = 600;

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw background
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Apply properties and draw object
      drawPixiObject(ctx);
    };

    initPixiApp();
  }, [selectedElement]);

  useEffect(() => {
    if (!canvasRef.current || !selectedElement) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    
    // Redraw when properties change
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawPixiObject(ctx);
  }, [properties, selectedElement]);

  const drawPixiObject = (ctx: CanvasRenderingContext2D) => {
    if (!adapter) return;

    // Get current property values
    const x = properties.x?.value || 400;
    const y = properties.y?.value || 300;
    const width = properties.width?.value || 100;
    const height = properties.height?.value || 100;
    const rotation = ((properties.rotation?.value || 0) * Math.PI) / 180;
    const scaleX = properties.scaleX?.value || 1;
    const scaleY = properties.scaleY?.value || 1;
    const alpha = properties.alpha?.value || 1;
    const anchorX = properties.anchorX?.value || 0.5;
    const anchorY = properties.anchorY?.value || 0.5;

    // Colors
    const fillColor = properties.fillColor?.value || '#ffffff';
    const lineColor = properties.lineColor?.value || '#000000';
    const lineWidth = properties.lineWidth?.value || 1;
    const lineAlpha = properties.lineAlpha?.value || 1;
    const fillAlpha = properties.fillAlpha?.value || 1;

    // Text properties
    const text = properties.text?.value || 'Sample Text';
    const fontFamily = properties.fontFamily?.value || 'Arial';
    const fontSize = properties.fontSize?.value || 24;
    const fontWeight = properties.fontWeight?.value || 'normal';
    const fontStyle = properties.fontStyle?.value || 'normal';

    // Save context
    ctx.save();

    // Apply global alpha
    ctx.globalAlpha = alpha;

    // Transform
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(scaleX, scaleY);

    // Determine object type and draw
    const hasTexture = properties.texture?.value;
    const hasFillColor = fillColor !== '#ffffff' || fillAlpha < 1;
    const hasFontSize = fontSize !== 24;

    if (hasTexture) {
      // Draw sprite placeholder
      ctx.fillStyle = '#666666';
      ctx.fillRect(-width * anchorX, -height * anchorY, width, height);
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('SPRITE', 0, 0);
    } else if (hasFontSize || selectedElement?.includes('text')) {
      // Draw text
      ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;
      ctx.textAlign = properties.textAlign?.value || 'left';
      ctx.fillStyle = fillColor;
      ctx.globalAlpha = alpha * fillAlpha;
      
      const textX = -ctx.measureText(text).width * anchorX;
      const textY = fontSize * (1 - anchorY);
      ctx.fillText(text, textX, textY);
    } else {
      // Draw graphics (rectangle)
      const rectX = -width * anchorX;
      const rectY = -height * anchorY;

      // Fill
      if (hasFillColor) {
        ctx.fillStyle = fillColor;
        ctx.globalAlpha = alpha * fillAlpha;
        ctx.fillRect(rectX, rectY, width, height);
      }

      // Stroke
      if (lineWidth > 0) {
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineWidth;
        ctx.globalAlpha = alpha * lineAlpha;
        ctx.strokeRect(rectX, rectY, width, height);
      }
    }

    // Restore context
    ctx.restore();

    // Draw anchor point
    ctx.save();
    ctx.fillStyle = '#ff0000';
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Draw debug info
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Position: (${x.toFixed(1)}, ${y.toFixed(1)})`, 10, 20);
    ctx.fillText(`Scale: (${scaleX.toFixed(2)}, ${scaleY.toFixed(2)})`, 10, 35);
    ctx.fillText(`Rotation: ${(rotation * 180 / Math.PI).toFixed(1)}°`, 10, 50);
    ctx.fillText(`Alpha: ${alpha.toFixed(2)}`, 10, 65);
    ctx.restore();
  };

  if (!selectedElement) {
    return (
      <div className={`flex items-center justify-center h-full bg-gray-900 text-white ${className}`}>
        <div className="text-center">
          <div className="text-4xl mb-4">🎮</div>
          <h3 className="text-xl font-semibold mb-2">PixiJS Preview</h3>
          <p className="text-gray-400">Select an element to see the PixiJS preview</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full bg-gray-900 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🎮</span>
          <div>
            <h3 className="text-white font-semibold">PixiJS Preview</h3>
            <p className="text-gray-400 text-sm">{selectedElement}</p>
          </div>
        </div>
        <div className="text-xs text-gray-400">
          Canvas: 800x600
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="relative border border-gray-600 rounded">
          <canvas
            ref={canvasRef}
            className="block bg-gray-800 rounded"
            style={{ maxWidth: '100%', maxHeight: '100%' }}
          />
          <div className="absolute top-2 right-2 text-xs text-gray-400 bg-black bg-opacity-50 px-2 py-1 rounded">
            Mock PixiJS Preview
          </div>
        </div>
      </div>

      {/* Generated Code */}
      <div className="border-t border-gray-700 p-4">
        <details className="text-white">
          <summary className="cursor-pointer text-sm font-medium mb-2">
            Generated PixiJS Code
          </summary>
          <pre className="text-xs bg-gray-800 p-3 rounded overflow-x-auto">
            {adapter?.generatePixiCode?.(properties) || 'No code generated'}
          </pre>
        </details>
      </div>
    </div>
  );
}