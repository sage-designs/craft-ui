'use client';

import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Palette, 
  Plus, 
  Trash2, 
  RotateCcw,
  Copy,
  Eye,
  EyeOff,
  Move,
  Circle,
  Square
} from 'lucide-react';

import type { ArtifactEditorProps, GradientConfig } from './types';

const DEFAULT_GRADIENT_CONFIG: GradientConfig = {
  type: 'linear',
  colors: [
    { color: '#ff0000', position: 0, alpha: 1 },
    { color: '#0000ff', position: 1, alpha: 1 }
  ],
  angle: 0,
  centerX: 0.5,
  centerY: 0.5,
  radiusX: 0.5,
  radiusY: 0.5,
  interpolation: 'linear',
  repeat: 'none'
};

export function GradientEditor({ value, onChange }: ArtifactEditorProps) {
  const config = (value as GradientConfig) || DEFAULT_GRADIENT_CONFIG;
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [showPreview, setShowPreview] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const gradientBarRef = useRef<HTMLDivElement>(null);

  const updateConfig = (updates: Partial<GradientConfig>) => {
    onChange({ ...config, ...updates });
  };

  const addColorStop = () => {
    const newPosition = config.colors.length > 0 
      ? Math.max(...config.colors.map(c => c.position)) + 0.1 
      : 0.5;
    
    const newColor = {
      color: '#ffffff',
      position: Math.min(newPosition, 1),
      alpha: 1
    };
    
    updateConfig({
      colors: [...config.colors, newColor].sort((a, b) => a.position - b.position)
    });
    
    setSelectedColorIndex(config.colors.length);
  };

  const removeColorStop = (index: number) => {
    if (config.colors.length <= 2) return; // Keep at least 2 colors
    
    const newColors = config.colors.filter((_, i) => i !== index);
    updateConfig({ colors: newColors });
    
    if (selectedColorIndex >= newColors.length) {
      setSelectedColorIndex(newColors.length - 1);
    }
  };

  const updateColorStop = (index: number, updates: Partial<typeof config.colors[0]>) => {
    const newColors = [...config.colors];
    newColors[index] = { ...newColors[index], ...updates };
    
    // Sort by position if position was updated
    if (updates.position !== undefined) {
      newColors.sort((a, b) => a.position - b.position);
      // Find new index after sorting
      const newIndex = newColors.findIndex(c => 
        c.color === newColors[index].color && 
        c.position === updates.position
      );
      setSelectedColorIndex(newIndex);
    }
    
    updateConfig({ colors: newColors });
  };

  const handleGradientBarClick = (event: React.MouseEvent) => {
    if (!gradientBarRef.current) return;
    
    const rect = gradientBarRef.current.getBoundingClientRect();
    const position = (event.clientX - rect.left) / rect.width;
    
    // Find color at this position by interpolating
    const sortedColors = [...config.colors].sort((a, b) => a.position - b.position);
    let interpolatedColor = '#ffffff';
    
    for (let i = 0; i < sortedColors.length - 1; i++) {
      const current = sortedColors[i];
      const next = sortedColors[i + 1];
      
      if (position >= current.position && position <= next.position) {
        // Simple interpolation - in a real implementation you'd do proper color interpolation
        interpolatedColor = position - current.position < next.position - position 
          ? current.color 
          : next.color;
        break;
      }
    }
    
    const newColor = {
      color: interpolatedColor,
      position: Math.max(0, Math.min(1, position)),
      alpha: 1
    };
    
    const newColors = [...config.colors, newColor].sort((a, b) => a.position - b.position);
    updateConfig({ colors: newColors });
    
    const newIndex = newColors.findIndex(c => c === newColor);
    setSelectedColorIndex(newIndex);
  };

  const generateGradientCSS = () => {
    const colorStops = config.colors
      .sort((a, b) => a.position - b.position)
      .map(color => {
        const alpha = color.alpha !== undefined ? color.alpha : 1;
        const colorWithAlpha = alpha < 1 
          ? color.color.replace('#', '') + Math.round(alpha * 255).toString(16).padStart(2, '0')
          : color.color;
        return `${colorWithAlpha} ${(color.position * 100).toFixed(1)}%`;
      })
      .join(', ');

    switch (config.type) {
      case 'linear':
        return `linear-gradient(${config.angle || 0}deg, ${colorStops})`;
      case 'radial':
        const centerX = ((config.centerX || 0.5) * 100).toFixed(1);
        const centerY = ((config.centerY || 0.5) * 100).toFixed(1);
        return `radial-gradient(circle at ${centerX}% ${centerY}%, ${colorStops})`;
      case 'conic':
        const cCenterX = ((config.centerX || 0.5) * 100).toFixed(1);
        const cCenterY = ((config.centerY || 0.5) * 100).toFixed(1);
        return `conic-gradient(from ${config.angle || 0}deg at ${cCenterX}% ${cCenterY}%, ${colorStops})`;
      default:
        return `linear-gradient(${config.angle || 0}deg, ${colorStops})`;
    }
  };

  const copyGradientCSS = () => {
    navigator.clipboard.writeText(generateGradientCSS());
  };

  const renderColorStops = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Color Stops
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={addColorStop}
            disabled={config.colors.length >= 10}
          >
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Gradient Bar */}
        <div className="relative">
          <div
            ref={gradientBarRef}
            className="h-12 rounded-lg border-2 border-gray-300 cursor-crosshair relative overflow-hidden"
            style={{ background: generateGradientCSS() }}
            onClick={handleGradientBarClick}
          >
            {/* Color Stop Handles */}
            {config.colors.map((color, index) => (
              <div
                key={index}
                className={`absolute top-0 w-4 h-full cursor-pointer transform -translate-x-2 ${
                  selectedColorIndex === index ? 'z-10' : 'z-0'
                }`}
                style={{ left: `${color.position * 100}%` }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedColorIndex(index);
                }}
              >
                <div
                  className={`w-4 h-4 rounded-full border-2 ${
                    selectedColorIndex === index 
                      ? 'border-white shadow-lg scale-110' 
                      : 'border-gray-400'
                  } transition-all`}
                  style={{ backgroundColor: color.color }}
                />
                <div className="w-0.5 h-8 bg-gray-400 mx-auto" />
              </div>
            ))}
          </div>
          
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Selected Color Controls */}
        {config.colors[selectedColorIndex] && (
          <div className="space-y-3 p-3 border rounded-lg bg-muted/50">
            <div className="flex items-center justify-between">
              <Label className="font-medium">
                Color Stop {selectedColorIndex + 1}
              </Label>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeColorStop(selectedColorIndex)}
                disabled={config.colors.length <= 2}
                className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Color</Label>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="color"
                    value={config.colors[selectedColorIndex].color}
                    onChange={(e) => updateColorStop(selectedColorIndex, { color: e.target.value })}
                    className="h-8 w-12 rounded border cursor-pointer"
                  />
                  <Input
                    value={config.colors[selectedColorIndex].color}
                    onChange={(e) => updateColorStop(selectedColorIndex, { color: e.target.value })}
                    className="h-8 font-mono text-xs"
                  />
                </div>
              </div>
              
              <div>
                <Label className="text-xs">Position</Label>
                <div className="space-y-1 mt-1">
                  <Slider
                    value={[config.colors[selectedColorIndex].position]}
                    onValueChange={([value]) => updateColorStop(selectedColorIndex, { position: value })}
                    min={0}
                    max={1}
                    step={0.01}
                    className="w-full"
                  />
                  <div className="text-center text-xs text-muted-foreground">
                    {(config.colors[selectedColorIndex].position * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <Label className="text-xs">Alpha</Label>
              <div className="space-y-1 mt-1">
                <Slider
                  value={[config.colors[selectedColorIndex].alpha || 1]}
                  onValueChange={([value]) => updateColorStop(selectedColorIndex, { alpha: value })}
                  min={0}
                  max={1}
                  step={0.01}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {((config.colors[selectedColorIndex].alpha || 1) * 100).toFixed(0)}%
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderGradientSettings = () => (
    <Card>
      <CardHeader>
        <CardTitle>Gradient Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Type</Label>
          <Select
            value={config.type}
            onValueChange={(value) => updateConfig({ type: value as any })}
          >
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="linear">
                <div className="flex items-center gap-2">
                  <Move className="h-4 w-4" />
                  Linear
                </div>
              </SelectItem>
              <SelectItem value="radial">
                <div className="flex items-center gap-2">
                  <Circle className="h-4 w-4" />
                  Radial
                </div>
              </SelectItem>
              <SelectItem value="conic">
                <div className="flex items-center gap-2">
                  <Square className="h-4 w-4" />
                  Conic
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {(config.type === 'linear' || config.type === 'conic') && (
          <div>
            <Label>Angle</Label>
            <div className="space-y-2 mt-2">
              <Slider
                value={[config.angle || 0]}
                onValueChange={([value]) => updateConfig({ angle: value })}
                min={0}
                max={360}
                step={1}
                className="w-full"
              />
              <div className="text-center text-xs text-muted-foreground">
                {config.angle || 0}°
              </div>
            </div>
          </div>
        )}

        {(config.type === 'radial' || config.type === 'conic') && (
          <div className="space-y-4">
            <div>
              <Label>Center Position</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div>
                  <Label className="text-xs">X</Label>
                  <div className="space-y-1">
                    <Slider
                      value={[config.centerX || 0.5]}
                      onValueChange={([value]) => updateConfig({ centerX: value })}
                      min={0}
                      max={1}
                      step={0.01}
                      className="w-full"
                    />
                    <div className="text-center text-xs text-muted-foreground">
                      {((config.centerX || 0.5) * 100).toFixed(0)}%
                    </div>
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Y</Label>
                  <div className="space-y-1">
                    <Slider
                      value={[config.centerY || 0.5]}
                      onValueChange={([value]) => updateConfig({ centerY: value })}
                      min={0}
                      max={1}
                      step={0.01}
                      className="w-full"
                    />
                    <div className="text-center text-xs text-muted-foreground">
                      {((config.centerY || 0.5) * 100).toFixed(0)}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div>
          <Label>Interpolation</Label>
          <Select
            value={config.interpolation}
            onValueChange={(value) => updateConfig({ interpolation: value as any })}
          >
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="linear">Linear</SelectItem>
              <SelectItem value="smooth">Smooth</SelectItem>
              <SelectItem value="sharp">Sharp</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Repeat</Label>
          <Select
            value={config.repeat}
            onValueChange={(value) => updateConfig({ repeat: value as any })}
          >
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="repeat">Repeat</SelectItem>
              <SelectItem value="mirror">Mirror</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="h-full flex gap-4">
      {/* Editor Panel */}
      <div className="flex-1 overflow-auto">
        <div className="space-y-4">
          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPreview(!showPreview)}
              >
                {showPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {showPreview ? 'Hide' : 'Show'} Preview
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={copyGradientCSS}
              >
                <Copy className="h-4 w-4" />
                Copy CSS
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => onChange(DEFAULT_GRADIENT_CONFIG)}
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
            </div>
            
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                {config.colors.length} colors
              </Badge>
              <Badge variant="secondary" className="capitalize">
                {config.type}
              </Badge>
            </div>
          </div>

          {/* Color Stops */}
          {renderColorStops()}

          {/* Gradient Settings */}
          {renderGradientSettings()}
        </div>
      </div>

      {/* Preview Panel */}
      {showPreview && (
        <div className="w-80 border-l">
          <div className="p-4">
            <h3 className="font-semibold mb-4">Live Preview</h3>
            
            {/* Large Preview */}
            <div 
              className="aspect-square rounded-lg border-2 border-gray-300 mb-4"
              style={{ background: generateGradientCSS() }}
            />
            
            {/* Small Previews */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div 
                className="aspect-video rounded border"
                style={{ background: generateGradientCSS() }}
              />
              <div 
                className="aspect-video rounded border"
                style={{ 
                  background: generateGradientCSS(),
                  transform: 'rotate(45deg) scale(0.8)'
                }}
              />
            </div>
            
            {/* CSS Output */}
            <div className="space-y-2">
              <Label className="text-xs font-medium">CSS Output:</Label>
              <div className="p-2 bg-gray-900 text-green-400 rounded text-xs font-mono break-all">
                background: {generateGradientCSS()};
              </div>
            </div>
            
            {/* Stats */}
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Type:</span>
                <span className="capitalize">{config.type}</span>
              </div>
              <div className="flex justify-between">
                <span>Colors:</span>
                <span>{config.colors.length}</span>
              </div>
              {(config.type === 'linear' || config.type === 'conic') && (
                <div className="flex justify-between">
                  <span>Angle:</span>
                  <span>{config.angle || 0}°</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Interpolation:</span>
                <span className="capitalize">{config.interpolation}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}