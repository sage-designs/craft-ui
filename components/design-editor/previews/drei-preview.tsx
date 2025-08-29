'use client';

import React, { useRef, useEffect } from 'react';
import { useDesignEditorStore } from '@/lib/stores/design-editor-store';
import { getAdapter } from '@/lib/adapters/adapter-registry';

interface DreiPreviewProps {
  className?: string;
}

export function DreiPreview({ className }: DreiPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const timeRef = useRef<number>(0);

  const { properties, selectedElement } = useDesignEditorStore();
  const adapter = getAdapter('drei');

  useEffect(() => {
    if (!canvasRef.current || !selectedElement) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    
    // Set canvas size
    canvas.width = 800;
    canvas.height = 600;

    // Start animation loop
    const animate = (timestamp: number) => {
      timeRef.current = timestamp * 0.001; // Convert to seconds
      drawDreiScene(ctx);
      animationRef.current = requestAnimationFrame(animate);
    };

    animate(0);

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
      drawDreiScene(ctx);
    }
  }, [properties, selectedElement]);

  const drawDreiScene = (ctx: CanvasRenderingContext2D) => {
    if (!adapter) return;

    const canvas = ctx.canvas;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const time = timeRef.current;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Get component type
    const componentType = properties.componentType?.value || 'box';

    // Draw different backgrounds based on component type
    drawBackground(ctx, componentType);

    // Get common properties
    const positionX = (properties.positionX?.value || 0) * 20;
    const positionY = -(properties.positionY?.value || 0) * 20;
    const rotationX = (properties.rotationX?.value || 0) * Math.PI / 180;
    const rotationY = (properties.rotationY?.value || 0) * Math.PI / 180;
    const rotationZ = (properties.rotationZ?.value || 0) * Math.PI / 180;
    const scale = properties.scale?.value || 1;
    const color = properties.color?.value || '#ffffff';
    const visible = properties.visible?.value !== false;

    if (!visible) return;

    // Draw component based on type
    ctx.save();
    ctx.translate(centerX + positionX, centerY + positionY);
    ctx.scale(scale, scale);
    ctx.rotate(rotationZ);

    switch (componentType) {
      case 'text':
        drawText(ctx, color, time);
        break;
      case 'environment':
        drawEnvironment(ctx);
        break;
      case 'sky':
        drawSky(ctx);
        break;
      case 'stars':
        drawStars(ctx, time);
        break;
      case 'cloud':
        drawCloud(ctx, time);
        break;
      case 'sparkles':
        drawSparkles(ctx, time);
        break;
      case 'float':
        drawFloat(ctx, color, time);
        break;
      case 'grid':
        drawGrid(ctx);
        break;
      case 'stage':
        drawStage(ctx, color);
        break;
      default:
        drawBasicShape(ctx, componentType, color);
    }

    ctx.restore();

    // Draw debug info
    drawDebugInfo(ctx, componentType);
  };

  const drawBackground = (ctx: CanvasRenderingContext2D, componentType: string) => {
    const canvas = ctx.canvas;
    
    switch (componentType) {
      case 'environment':
      case 'sky':
        // Sky gradient
        const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        const preset = properties.environmentPreset?.value || 'sunset';
        const colors = getEnvironmentColors(preset);
        skyGradient.addColorStop(0, colors.top);
        skyGradient.addColorStop(1, colors.bottom);
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        break;
      case 'stars':
        // Dark space background
        ctx.fillStyle = '#000011';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        break;
      default:
        // Default gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#1a1a2e');
        gradient.addColorStop(1, '#16213e');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  };

  const drawText = (ctx: CanvasRenderingContext2D, color: string, time: number) => {
    const text = properties.text?.value || 'Hello World';
    const fontSize = (properties.fontSize?.value || 1) * 40;
    const font = properties.font?.value || 'Arial';
    
    // Float animation
    const floatSpeed = properties.floatSpeed?.value || 1;
    const floatIntensity = properties.floatFloatIntensity?.value || 1;
    const floatOffset = Math.sin(time * floatSpeed) * floatIntensity * 10;
    
    ctx.save();
    ctx.translate(0, floatOffset);
    
    ctx.fillStyle = color;
    ctx.font = `${fontSize}px ${font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Add glow effect
    ctx.shadowColor = color;
    ctx.shadowBlur = 20;
    ctx.fillText(text, 0, 0);
    
    ctx.restore();
  };

  const drawEnvironment = (ctx: CanvasRenderingContext2D) => {
    // Environment is drawn as background
    const intensity = properties.environmentIntensity?.value || 1;
    
    // Draw some environmental elements
    ctx.fillStyle = `rgba(255, 255, 255, ${intensity * 0.1})`;
    
    // Draw some abstract shapes to represent environment
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(
        (Math.sin(i * 2) * 100),
        (Math.cos(i * 2) * 100),
        20 * intensity,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  };

  const drawSky = (ctx: CanvasRenderingContext2D) => {
    // Sky is drawn as background, add sun
    const distance = properties.skyDistance?.value || 450000;
    const turbidity = properties.skyTurbidity?.value || 10;
    
    // Draw sun
    const sunSize = Math.max(10, 50 - turbidity * 2);
    const sunOpacity = Math.max(0.3, 1 - turbidity * 0.05);
    
    ctx.fillStyle = `rgba(255, 255, 100, ${sunOpacity})`;
    ctx.beginPath();
    ctx.arc(100, -50, sunSize, 0, Math.PI * 2);
    ctx.fill();
    
    // Add glow
    ctx.shadowColor = 'rgba(255, 255, 100, 0.5)';
    ctx.shadowBlur = sunSize;
    ctx.fill();
  };

  const drawStars = (ctx: CanvasRenderingContext2D, time: number) => {
    const count = Math.min(200, properties.starsCount?.value || 5000);
    const radius = properties.starsRadius?.value || 100;
    const factor = properties.starsFactor?.value || 4;
    const fade = properties.starsFade?.value || false;
    
    ctx.fillStyle = '#ffffff';
    
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const distance = (Math.random() * radius);
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;
      
      let alpha = 1;
      if (fade) {
        alpha = Math.sin(time + i * 0.1) * 0.5 + 0.5;
      }
      
      const size = Math.random() * factor;
      
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.globalAlpha = 1;
  };

  const drawCloud = (ctx: CanvasRenderingContext2D, time: number) => {
    const opacity = properties.cloudOpacity?.value || 0.5;
    const speed = properties.cloudSpeed?.value || 0.4;
    const width = properties.cloudWidth?.value || 10;
    const segments = Math.min(20, properties.cloudSegments?.value || 20);
    
    const offset = time * speed * 10;
    
    ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
    
    // Draw cloud segments
    for (let i = 0; i < segments; i++) {
      const x = (i - segments / 2) * (width / segments) * 10 + Math.sin(time + i) * 5;
      const y = Math.sin(time * 0.5 + i * 0.5) * 10;
      const size = 15 + Math.sin(time + i) * 5;
      
      ctx.beginPath();
      ctx.arc(x + offset, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawSparkles = (ctx: CanvasRenderingContext2D, time: number) => {
    const count = Math.min(100, properties.sparklesCount?.value || 100);
    const size = properties.sparklesSize?.value || 1;
    const speed = properties.sparklesSpeed?.value || 1;
    const noise = properties.sparklesNoise?.value || 1;
    
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const distance = Math.random() * 100;
      const x = Math.cos(angle) * distance + Math.sin(time * speed + i * noise) * 20;
      const y = Math.sin(angle) * distance + Math.cos(time * speed + i * noise) * 20;
      
      const sparkleSize = size * (Math.sin(time * 2 + i) * 0.5 + 1);
      const alpha = Math.sin(time * 3 + i) * 0.5 + 0.5;
      
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, sparkleSize, 0, Math.PI * 2);
      ctx.fill();
      
      // Draw sparkle rays
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.5})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - sparkleSize * 2, y);
      ctx.lineTo(x + sparkleSize * 2, y);
      ctx.moveTo(x, y - sparkleSize * 2);
      ctx.lineTo(x, y + sparkleSize * 2);
      ctx.stroke();
    }
  };

  const drawFloat = (ctx: CanvasRenderingContext2D, color: string, time: number) => {
    const speed = properties.floatSpeed?.value || 1;
    const rotationIntensity = properties.floatRotationIntensity?.value || 1;
    const floatIntensity = properties.floatFloatIntensity?.value || 1;
    
    const floatY = Math.sin(time * speed) * floatIntensity * 20;
    const rotation = Math.sin(time * speed * 0.7) * rotationIntensity * 0.2;
    
    ctx.save();
    ctx.translate(0, floatY);
    ctx.rotate(rotation);
    
    // Draw a floating cube
    drawBasicShape(ctx, 'box', color);
    
    ctx.restore();
  };

  const drawGrid = (ctx: CanvasRenderingContext2D) => {
    const size = properties.gridSize?.value || 10;
    const divisions = properties.gridDivisions?.value || 10;
    const colorGrid = properties.gridColorGrid?.value || '#888888';
    const colorCenterLine = properties.gridColorCenterLine?.value || '#444444';
    
    const spacing = (size * 10) / divisions;
    
    ctx.lineWidth = 1;
    
    // Draw grid lines
    ctx.strokeStyle = colorGrid;
    for (let i = -divisions; i <= divisions; i++) {
      const pos = i * spacing;
      
      // Vertical lines
      ctx.beginPath();
      ctx.moveTo(pos, -size * 5);
      ctx.lineTo(pos, size * 5);
      ctx.stroke();
      
      // Horizontal lines
      ctx.beginPath();
      ctx.moveTo(-size * 5, pos);
      ctx.lineTo(size * 5, pos);
      ctx.stroke();
    }
    
    // Draw center lines
    ctx.strokeStyle = colorCenterLine;
    ctx.lineWidth = 2;
    
    // Center vertical line
    ctx.beginPath();
    ctx.moveTo(0, -size * 5);
    ctx.lineTo(0, size * 5);
    ctx.stroke();
    
    // Center horizontal line
    ctx.beginPath();
    ctx.moveTo(-size * 5, 0);
    ctx.lineTo(size * 5, 0);
    ctx.stroke();
  };

  const drawStage = (ctx: CanvasRenderingContext2D, color: string) => {
    const intensity = properties.stageIntensity?.value || 1;
    const preset = properties.stagePreset?.value || 'rembrandt';
    const shadows = properties.stageShadows?.value || true;
    
    // Draw stage platform
    ctx.fillStyle = '#333333';
    ctx.fillRect(-100, 20, 200, 20);
    
    // Draw object on stage
    ctx.save();
    ctx.translate(0, 0);
    
    if (shadows) {
      // Draw shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.scale(1, 0.3);
      ctx.translate(0, 60);
      drawBasicShape(ctx, 'box', '#000000');
    }
    
    ctx.restore();
    
    // Draw main object
    drawBasicShape(ctx, 'box', color);
    
    // Draw lighting based on preset
    drawStageLight(ctx, preset, intensity);
  };

  const drawStageLight = (ctx: CanvasRenderingContext2D, preset: string, intensity: number) => {
    const lightPositions = {
      rembrandt: [{ x: -50, y: -50 }],
      portrait: [{ x: -30, y: -40 }, { x: 30, y: -40 }],
      upfront: [{ x: 0, y: -60 }],
      soft: [{ x: -40, y: -30 }, { x: 40, y: -30 }, { x: 0, y: -50 }],
    };
    
    const lights = lightPositions[preset as keyof typeof lightPositions] || lightPositions.rembrandt;
    
    lights.forEach(light => {
      const gradient = ctx.createRadialGradient(light.x, light.y, 0, light.x, light.y, 100);
      gradient.addColorStop(0, `rgba(255, 255, 200, ${intensity * 0.3})`);
      gradient.addColorStop(1, 'rgba(255, 255, 200, 0)');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(light.x, light.y, 100, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  const drawBasicShape = (ctx: CanvasRenderingContext2D, shape: string, color: string) => {
    const size = 40;
    
    ctx.fillStyle = color;
    
    switch (shape) {
      case 'sphere':
        ctx.beginPath();
        ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'cylinder':
        ctx.fillRect(-size / 4, -size / 2, size / 2, size);
        break;
      case 'cone':
        ctx.beginPath();
        ctx.moveTo(0, -size / 2);
        ctx.lineTo(-size / 2, size / 2);
        ctx.lineTo(size / 2, size / 2);
        ctx.closePath();
        ctx.fill();
        break;
      default: // box
        ctx.fillRect(-size / 2, -size / 2, size, size);
    }
  };

  const getEnvironmentColors = (preset: string) => {
    const presets = {
      sunset: { top: '#ff7f50', bottom: '#ff4500' },
      dawn: { top: '#87ceeb', bottom: '#ffd700' },
      night: { top: '#191970', bottom: '#000080' },
      warehouse: { top: '#696969', bottom: '#2f2f2f' },
      forest: { top: '#228b22', bottom: '#006400' },
      apartment: { top: '#f5f5dc', bottom: '#deb887' },
      studio: { top: '#ffffff', bottom: '#f0f0f0' },
      city: { top: '#4682b4', bottom: '#1e90ff' },
      park: { top: '#98fb98', bottom: '#32cd32' },
      lobby: { top: '#f8f8ff', bottom: '#e6e6fa' },
    };
    
    return presets[preset as keyof typeof presets] || presets.sunset;
  };

  const drawDebugInfo = (ctx: CanvasRenderingContext2D, componentType: string) => {
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px monospace';
    ctx.textAlign = 'left';
    
    const info = [
      `Component: ${componentType}`,
      `Position: (${properties.positionX?.value || 0}, ${properties.positionY?.value || 0}, ${properties.positionZ?.value || 0})`,
      `Scale: ${properties.scale?.value || 1}`,
      `Visible: ${properties.visible?.value !== false}`,
    ];
    
    info.forEach((line, index) => {
      ctx.fillText(line, 10, 20 + index * 15);
    });
  };

  if (!selectedElement) {
    return (
      <div className={`flex items-center justify-center h-full bg-gray-900 text-white ${className}`}>
        <div className="text-center">
          <div className="text-4xl mb-4">🛠️</div>
          <h3 className="text-xl font-semibold mb-2">Drei Preview</h3>
          <p className="text-gray-400">Select an element to see the Drei component preview</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full bg-gray-900 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🛠️</span>
          <div>
            <h3 className="text-white font-semibold">Drei Preview</h3>
            <p className="text-gray-400 text-sm">{selectedElement} • {properties.componentType?.value}</p>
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
            Mock Drei Preview
          </div>
        </div>
      </div>

      {/* Generated Code */}
      <div className="border-t border-gray-700 p-4">
        <details className="text-white">
          <summary className="cursor-pointer text-sm font-medium mb-2">
            Generated Drei Code
          </summary>
          <pre className="text-xs bg-gray-800 p-3 rounded overflow-x-auto">
            {adapter?.generateDreiJSX?.(properties) || adapter?.generateStyles?.(properties) || 'No code generated'}
          </pre>
        </details>
      </div>
    </div>
  );
}