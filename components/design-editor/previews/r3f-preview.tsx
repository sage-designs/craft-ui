'use client';

import React, { useRef, useEffect } from 'react';
import { useDesignEditorStore } from '@/lib/stores/design-editor-store';
import { getAdapter } from '@/lib/adapters/adapter-registry';

interface R3FPreviewProps {
  className?: string;
}

export function R3FPreview({ className }: R3FPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  const { properties, selectedElement } = useDesignEditorStore();
  const adapter = getAdapter('r3f');

  useEffect(() => {
    if (!canvasRef.current || !selectedElement) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    
    // Set canvas size
    canvas.width = 800;
    canvas.height = 600;

    // Start animation loop
    const animate = () => {
      draw3DScene(ctx);
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [selectedElement]);

  useEffect(() => {
    // Redraw when properties change
    if (canvasRef.current && selectedElement) {
      const ctx = canvasRef.current.getContext('2d')!;
      draw3DScene(ctx);
    }
  }, [properties, selectedElement]);

  const draw3DScene = (ctx: CanvasRenderingContext2D) => {
    if (!adapter) return;

    const canvas = ctx.canvas;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(1, '#16213e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Get properties
    const positionX = (properties.positionX?.value || 0) * 20; // Scale for visibility
    const positionY = -(properties.positionY?.value || 0) * 20; // Invert Y for screen coordinates
    const positionZ = (properties.positionZ?.value || 0) * 10;
    
    const rotationX = (properties.rotationX?.value || 0) * Math.PI / 180;
    const rotationY = (properties.rotationY?.value || 0) * Math.PI / 180;
    const rotationZ = (properties.rotationZ?.value || 0) * Math.PI / 180;
    
    const scaleX = properties.scaleX?.value || 1;
    const scaleY = properties.scaleY?.value || 1;
    const scaleZ = properties.scaleZ?.value || 1;
    
    const color = properties.color?.value || '#ffffff';
    const opacity = properties.opacity?.value || 1;
    const wireframe = properties.wireframe?.value || false;
    const visible = properties.visible?.value !== false;

    if (!visible) return;

    // Simple 3D projection
    const fov = 500;
    const distance = fov + positionZ;
    const scale = fov / distance;

    const projectedX = centerX + (positionX * scale);
    const projectedY = centerY + (positionY * scale);

    // Draw object based on geometry type
    const geometryType = properties.geometryType?.value || 'boxGeometry';
    
    ctx.save();
    ctx.translate(projectedX, projectedY);
    ctx.scale(scale * scaleX, scale * scaleY);
    ctx.globalAlpha = opacity;

    // Apply rotation (simplified 2D rotation for demo)
    ctx.rotate(rotationZ);

    switch (geometryType) {
      case 'boxGeometry':
        drawBox(ctx, color, wireframe);
        break;
      case 'sphereGeometry':
        drawSphere(ctx, color, wireframe);
        break;
      case 'cylinderGeometry':
        drawCylinder(ctx, color, wireframe);
        break;
      case 'coneGeometry':
        drawCone(ctx, color, wireframe);
        break;
      case 'planeGeometry':
        drawPlane(ctx, color, wireframe);
        break;
      default:
        drawBox(ctx, color, wireframe);
    }

    ctx.restore();

    // Draw grid
    drawGrid(ctx);

    // Draw axes
    drawAxes(ctx, centerX, centerY);

    // Draw debug info
    drawDebugInfo(ctx);
  };

  const drawBox = (ctx: CanvasRenderingContext2D, color: string, wireframe: boolean) => {
    const size = 50;
    
    if (wireframe) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.strokeRect(-size/2, -size/2, size, size);
      
      // Draw 3D effect with lines
      ctx.beginPath();
      ctx.moveTo(-size/2, -size/2);
      ctx.lineTo(-size/2 + 10, -size/2 - 10);
      ctx.moveTo(size/2, -size/2);
      ctx.lineTo(size/2 + 10, -size/2 - 10);
      ctx.moveTo(size/2, size/2);
      ctx.lineTo(size/2 + 10, size/2 - 10);
      ctx.moveTo(-size/2, size/2);
      ctx.lineTo(-size/2 + 10, size/2 - 10);
      ctx.stroke();
    } else {
      // Fill main face
      ctx.fillStyle = color;
      ctx.fillRect(-size/2, -size/2, size, size);
      
      // Draw 3D effect
      ctx.fillStyle = adjustBrightness(color, -0.3);
      ctx.beginPath();
      ctx.moveTo(size/2, -size/2);
      ctx.lineTo(size/2 + 10, -size/2 - 10);
      ctx.lineTo(size/2 + 10, size/2 - 10);
      ctx.lineTo(size/2, size/2);
      ctx.fill();
      
      ctx.fillStyle = adjustBrightness(color, -0.5);
      ctx.beginPath();
      ctx.moveTo(-size/2, -size/2);
      ctx.lineTo(-size/2 + 10, -size/2 - 10);
      ctx.lineTo(size/2 + 10, -size/2 - 10);
      ctx.lineTo(size/2, -size/2);
      ctx.fill();
    }
  };

  const drawSphere = (ctx: CanvasRenderingContext2D, color: string, wireframe: boolean) => {
    const radius = 30;
    
    if (wireframe) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
      
      // Draw wireframe lines
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * Math.cos(i * Math.PI / 4), radius, i * Math.PI / 4, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      // Create gradient for 3D effect
      const gradient = ctx.createRadialGradient(-10, -10, 0, 0, 0, radius);
      gradient.addColorStop(0, adjustBrightness(color, 0.3));
      gradient.addColorStop(1, adjustBrightness(color, -0.3));
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawCylinder = (ctx: CanvasRenderingContext2D, color: string, wireframe: boolean) => {
    const width = 40;
    const height = 60;
    
    if (wireframe) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      
      // Main body
      ctx.strokeRect(-width/2, -height/2, width, height);
      
      // Top ellipse
      ctx.beginPath();
      ctx.ellipse(0, -height/2, width/2, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      
      // Bottom ellipse
      ctx.beginPath();
      ctx.ellipse(0, height/2, width/2, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Main body
      ctx.fillStyle = color;
      ctx.fillRect(-width/2, -height/2, width, height);
      
      // Top ellipse
      ctx.fillStyle = adjustBrightness(color, 0.2);
      ctx.beginPath();
      ctx.ellipse(0, -height/2, width/2, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Bottom ellipse
      ctx.fillStyle = adjustBrightness(color, -0.2);
      ctx.beginPath();
      ctx.ellipse(0, height/2, width/2, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawCone = (ctx: CanvasRenderingContext2D, color: string, wireframe: boolean) => {
    const baseRadius = 30;
    const height = 50;
    
    if (wireframe) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      
      // Cone outline
      ctx.beginPath();
      ctx.moveTo(0, -height/2);
      ctx.lineTo(-baseRadius, height/2);
      ctx.lineTo(baseRadius, height/2);
      ctx.closePath();
      ctx.stroke();
      
      // Base circle
      ctx.beginPath();
      ctx.ellipse(0, height/2, baseRadius, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Cone body
      const gradient = ctx.createLinearGradient(-baseRadius, 0, baseRadius, 0);
      gradient.addColorStop(0, adjustBrightness(color, -0.3));
      gradient.addColorStop(0.5, color);
      gradient.addColorStop(1, adjustBrightness(color, -0.3));
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(0, -height/2);
      ctx.lineTo(-baseRadius, height/2);
      ctx.lineTo(baseRadius, height/2);
      ctx.closePath();
      ctx.fill();
      
      // Base
      ctx.fillStyle = adjustBrightness(color, -0.2);
      ctx.beginPath();
      ctx.ellipse(0, height/2, baseRadius, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawPlane = (ctx: CanvasRenderingContext2D, color: string, wireframe: boolean) => {
    const size = 60;
    
    if (wireframe) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.strokeRect(-size/2, -size/2, size, size);
      
      // Grid lines
      for (let i = 1; i < 4; i++) {
        const pos = (size / 4) * i - size/2;
        ctx.beginPath();
        ctx.moveTo(pos, -size/2);
        ctx.lineTo(pos, size/2);
        ctx.moveTo(-size/2, pos);
        ctx.lineTo(size/2, pos);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = color;
      ctx.fillRect(-size/2, -size/2, size, size);
      
      // Add some shading
      ctx.fillStyle = adjustBrightness(color, -0.1);
      ctx.fillRect(-size/2, -size/2, size/2, size/2);
      ctx.fillRect(0, 0, size/2, size/2);
    }
  };

  const drawGrid = (ctx: CanvasRenderingContext2D) => {
    const gridSize = 50;
    const gridCount = 20;
    
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.3;
    
    const startX = (ctx.canvas.width / 2) % gridSize;
    const startY = (ctx.canvas.height / 2) % gridSize;
    
    // Vertical lines
    for (let i = 0; i < gridCount; i++) {
      const x = startX + i * gridSize;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ctx.canvas.height);
      ctx.stroke();
    }
    
    // Horizontal lines
    for (let i = 0; i < gridCount; i++) {
      const y = startY + i * gridSize;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(ctx.canvas.width, y);
      ctx.stroke();
    }
    
    ctx.globalAlpha = 1;
  };

  const drawAxes = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number) => {
    const axisLength = 100;
    
    ctx.lineWidth = 2;
    
    // X axis (red)
    ctx.strokeStyle = '#ff0000';
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX + axisLength, centerY);
    ctx.stroke();
    
    // Y axis (green)
    ctx.strokeStyle = '#00ff00';
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX, centerY - axisLength);
    ctx.stroke();
    
    // Z axis (blue) - diagonal to simulate depth
    ctx.strokeStyle = '#0000ff';
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX - axisLength * 0.7, centerY + axisLength * 0.7);
    ctx.stroke();
    
    // Labels
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px Arial';
    ctx.fillText('X', centerX + axisLength + 5, centerY + 5);
    ctx.fillText('Y', centerX + 5, centerY - axisLength - 5);
    ctx.fillText('Z', centerX - axisLength * 0.7 - 15, centerY + axisLength * 0.7 + 15);
  };

  const drawDebugInfo = (ctx: CanvasRenderingContext2D) => {
    const positionX = properties.positionX?.value || 0;
    const positionY = properties.positionY?.value || 0;
    const positionZ = properties.positionZ?.value || 0;
    const rotationX = properties.rotationX?.value || 0;
    const rotationY = properties.rotationY?.value || 0;
    const rotationZ = properties.rotationZ?.value || 0;
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px monospace';
    ctx.textAlign = 'left';
    
    const info = [
      `Position: (${positionX.toFixed(1)}, ${positionY.toFixed(1)}, ${positionZ.toFixed(1)})`,
      `Rotation: (${rotationX.toFixed(1)}°, ${rotationY.toFixed(1)}°, ${rotationZ.toFixed(1)}°)`,
      `Geometry: ${properties.geometryType?.value || 'boxGeometry'}`,
      `Material: ${properties.materialType?.value || 'meshStandardMaterial'}`,
    ];
    
    info.forEach((line, index) => {
      ctx.fillText(line, 10, 20 + index * 15);
    });
  };

  const adjustBrightness = (color: string, amount: number): string => {
    // Simple brightness adjustment
    const hex = color.replace('#', '');
    const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount * 255));
    const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount * 255));
    const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount * 255));
    
    return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
  };

  if (!selectedElement) {
    return (
      <div className={`flex items-center justify-center h-full bg-gray-900 text-white ${className}`}>
        <div className="text-center">
          <div className="text-4xl mb-4">🌐</div>
          <h3 className="text-xl font-semibold mb-2">React Three Fiber Preview</h3>
          <p className="text-gray-400">Select an element to see the 3D preview</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full bg-gray-900 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🌐</span>
          <div>
            <h3 className="text-white font-semibold">React Three Fiber Preview</h3>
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
            Mock R3F Preview
          </div>
        </div>
      </div>

      {/* Generated Code */}
      <div className="border-t border-gray-700 p-4">
        <details className="text-white">
          <summary className="cursor-pointer text-sm font-medium mb-2">
            Generated R3F Code
          </summary>
          <pre className="text-xs bg-gray-800 p-3 rounded overflow-x-auto">
            {adapter?.generateR3FCode?.(properties) || adapter?.generateStyles?.(properties) || 'No code generated'}
          </pre>
        </details>
      </div>
    </div>
  );
}