'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Image, 
  Upload, 
  Download, 
  RotateCcw,
  Shuffle,
  Zap,
  Settings,
  Palette,
  Grid3X3
} from 'lucide-react';

import type { ArtifactEditorProps, TextureConfig } from './types';

const DEFAULT_TEXTURE_CONFIG: TextureConfig = {
  type: 'procedural',
  pattern: 'noise',
  scale: 10,
  octaves: 4,
  persistence: 0.5,
  lacunarity: 2.0,
  seed: Math.floor(Math.random() * 10000),
  colors: ['#000000', '#ffffff'],
  repeat: { x: 1, y: 1 },
  offset: { x: 0, y: 0 },
  rotation: 0,
  center: { x: 0.5, y: 0.5 },
  magFilter: 'linear',
  minFilter: 'linear',
  wrapS: 'repeat',
  wrapT: 'repeat',
  flipY: true,
  generateMipmaps: true,
  anisotropy: 1,
  format: 'rgba'
};

const TEXTURE_PATTERNS = [
  { value: 'noise', label: 'Perlin Noise', description: 'Smooth random noise' },
  { value: 'fbm', label: 'Fractal Brownian Motion', description: 'Layered noise' },
  { value: 'voronoi', label: 'Voronoi', description: 'Cell-like patterns' },
  { value: 'checkerboard', label: 'Checkerboard', description: 'Regular grid pattern' },
  { value: 'stripes', label: 'Stripes', description: 'Linear stripes' },
  { value: 'dots', label: 'Dots', description: 'Polka dot pattern' },
  { value: 'brick', label: 'Brick', description: 'Brick wall pattern' },
  { value: 'wood', label: 'Wood Grain', description: 'Wood texture' },
  { value: 'marble', label: 'Marble', description: 'Marble veining' },
  { value: 'clouds', label: 'Clouds', description: 'Cloud-like formations' }
];

const COLOR_PRESETS = [
  { name: 'Grayscale', colors: ['#000000', '#ffffff'] },
  { name: 'Fire', colors: ['#000000', '#ff4500', '#ffff00'] },
  { name: 'Ocean', colors: ['#000080', '#0066cc', '#87ceeb'] },
  { name: 'Forest', colors: ['#2d5016', '#228b22', '#90ee90'] },
  { name: 'Sunset', colors: ['#4b0082', '#ff4500', '#ffd700'] },
  { name: 'Earth', colors: ['#8b4513', '#daa520', '#f4a460'] }
];

export function TextureEditor({ value, onChange }: ArtifactEditorProps) {
  const config = (value as TextureConfig) || DEFAULT_TEXTURE_CONFIG;
  const [activeTab, setActiveTab] = useState<'pattern' | 'colors' | 'transform'>('pattern');
  const [previewSize, setPreviewSize] = useState(256);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const updateConfig = (updates: Partial<TextureConfig>) => {
    const newConfig = { ...config, ...updates };
    onChange(newConfig);
  };

  // Generate procedural texture
  useEffect(() => {
    generateTexture();
  }, [config, previewSize]);

  const generateTexture = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = previewSize;
    canvas.height = previewSize;

    const imageData = ctx.createImageData(previewSize, previewSize);
    const data = imageData.data;

    // Seed random number generator
    let seed = config.seed ?? Math.floor(Math.random() * 10000);
    const random = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    for (let y = 0; y < previewSize; y++) {
      for (let x = 0; x < previewSize; x++) {
        const index = (y * previewSize + x) * 4;
        let value = 0;

        switch (config.pattern) {
          case 'noise':
            value = generateNoise(x / (config.scale ?? 10), y / (config.scale ?? 10), random);
            break;
          case 'fbm':
            value = generateFBM(
              x / (config.scale ?? 10), 
              y / (config.scale ?? 10), 
              config.octaves ?? 4, 
              config.persistence ?? 0.5, 
              config.lacunarity ?? 2.0, 
              random
            );
            break;
          case 'voronoi':
            value = generateVoronoi(x / (config.scale ?? 10), y / (config.scale ?? 10), random);
            break;
          case 'checkerboard':
            value = generateCheckerboard(x / (config.scale ?? 10), y / (config.scale ?? 10));
            break;
          case 'stripes':
            value = generateStripes(x / (config.scale ?? 10), y / (config.scale ?? 10));
            break;
          case 'dots':
            value = generateDots(x / (config.scale ?? 10), y / (config.scale ?? 10));
            break;
          case 'brick':
            value = generateBrick(x / (config.scale ?? 10), y / (config.scale ?? 10));
            break;
          case 'wood':
            value = generateWood(x / (config.scale ?? 10), y / (config.scale ?? 10), random);
            break;
          case 'marble':
            value = generateMarble(x / (config.scale ?? 10), y / (config.scale ?? 10), random);
            break;
          case 'clouds':
            value = generateClouds(x / (config.scale ?? 10), y / (config.scale ?? 10), random);
            break;
        }

        // Map value to colors
        const color = interpolateColors(value, config.colors ?? ['#000000', '#ffffff']);
        data[index] = color.r;
        data[index + 1] = color.g;
        data[index + 2] = color.b;
        data[index + 3] = 255;
      }
    }

    ctx.putImageData(imageData, 0, 0);
  };

  // Noise generation functions
  const generateNoise = (x: number, y: number, random: () => number): number => {
    // Simple noise implementation
    const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return (n - Math.floor(n));
  };

  const generateFBM = (x: number, y: number, octaves: number, persistence: number, lacunarity: number, random: () => number): number => {
    let value = 0;
    let amplitude = 1;
    let frequency = 1;

    for (let i = 0; i < octaves; i++) {
      value += generateNoise(x * frequency, y * frequency, random) * amplitude;
      amplitude *= persistence;
      frequency *= lacunarity;
    }

    return Math.max(0, Math.min(1, value));
  };

  const generateVoronoi = (x: number, y: number, random: () => number): number => {
    const cellSize = 20;
    const cellX = Math.floor(x / cellSize);
    const cellY = Math.floor(y / cellSize);
    
    let minDist = Infinity;
    
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const seedX = (cellX + dx) * cellSize + random() * cellSize;
        const seedY = (cellY + dy) * cellSize + random() * cellSize;
        const dist = Math.sqrt((x - seedX) ** 2 + (y - seedY) ** 2);
        minDist = Math.min(minDist, dist);
      }
    }
    
    return Math.max(0, Math.min(1, minDist / cellSize));
  };

  const generateCheckerboard = (x: number, y: number): number => {
    const size = 20;
    return ((Math.floor(x / size) + Math.floor(y / size)) % 2);
  };

  const generateStripes = (x: number, y: number): number => {
    const size = 20;
    return (Math.floor(y / size) % 2);
  };

  const generateDots = (x: number, y: number): number => {
    const size = 30;
    const centerX = (Math.floor(x / size) + 0.5) * size;
    const centerY = (Math.floor(y / size) + 0.5) * size;
    const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
    return dist < size * 0.3 ? 1 : 0;
  };

  const generateBrick = (x: number, y: number): number => {
    const brickWidth = 40;
    const brickHeight = 20;
    const mortarSize = 2;
    
    const row = Math.floor(y / brickHeight);
    const offsetX = (row % 2) * (brickWidth / 2);
    const localX = (x + offsetX) % brickWidth;
    const localY = y % brickHeight;
    
    return (localX < mortarSize || localY < mortarSize) ? 0 : 1;
  };

  const generateWood = (x: number, y: number, random: () => number): number => {
    const rings = Math.sqrt(x * x + y * y) * 0.1;
    const noise = generateNoise(x * 0.1, y * 0.1, random) * 0.3;
    return Math.max(0, Math.min(1, (Math.sin(rings + noise) + 1) * 0.5));
  };

  const generateMarble = (x: number, y: number, random: () => number): number => {
    const turbulence = generateFBM(x * 0.01, y * 0.01, 4, 0.5, 2, random) * 10;
    const marble = Math.sin((x + turbulence) * 0.05);
    return Math.max(0, Math.min(1, (marble + 1) * 0.5));
  };

  const generateClouds = (x: number, y: number, random: () => number): number => {
    return generateFBM(x * 0.005, y * 0.005, 6, 0.6, 2, random);
  };

  const interpolateColors = (value: number, colors: string[]): { r: number; g: number; b: number } => {
    if (colors.length === 0) return { r: 0, g: 0, b: 0 };
    if (colors.length === 1) {
      const color = hexToRgb(colors[0]);
      return color || { r: 0, g: 0, b: 0 };
    }

    const scaledValue = value * (colors.length - 1);
    const index = Math.floor(scaledValue);
    const fraction = scaledValue - index;

    if (index >= colors.length - 1) {
      const color = hexToRgb(colors[colors.length - 1]);
      return color || { r: 0, g: 0, b: 0 };
    }

    const color1 = hexToRgb(colors[index]);
    const color2 = hexToRgb(colors[index + 1]);

    if (!color1 || !color2) return { r: 0, g: 0, b: 0 };

    return {
      r: Math.round(color1.r + (color2.r - color1.r) * fraction),
      g: Math.round(color1.g + (color2.g - color1.g) * fraction),
      b: Math.round(color1.b + (color2.b - color1.b) * fraction)
    };
  };

  const hexToRgb = (hex: string): { r: number; g: number; b: number } | null => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  const addColor = () => {
    const newColors = [...(config.colors ?? ['#000000', '#ffffff']), '#ffffff'];
    updateConfig({ colors: newColors });
  };

  const removeColor = (index: number) => {
    if ((config.colors?.length ?? 0) <= 2) return;
    const newColors = (config.colors ?? []).filter((_, i) => i !== index);
    updateConfig({ colors: newColors });
  };

  const updateColor = (index: number, color: string) => {
    const newColors = [...(config.colors ?? [])];
    newColors[index] = color;
    updateConfig({ colors: newColors });
  };

  const applyColorPreset = (preset: typeof COLOR_PRESETS[0]) => {
    updateConfig({ colors: preset.colors });
  };

  const randomizeSeed = () => {
    updateConfig({ seed: Math.floor(Math.random() * 10000) });
  };

  const exportTexture = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = 'texture.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  const renderPatternTab = () => (
    <div className="space-y-6">
      <div>
        <Label>Pattern Type</Label>
        <Select value={config.pattern} onValueChange={(value) => updateConfig({ pattern: value as any })}>
          <SelectTrigger className="mt-2">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TEXTURE_PATTERNS.map(pattern => (
              <SelectItem key={pattern.value} value={pattern.value}>
                <div>
                  <div className="font-medium">{pattern.label}</div>
                  <div className="text-xs text-muted-foreground">{pattern.description}</div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>Scale</Label>
        <div className="space-y-2 mt-2">
          <Slider
            value={[config.scale ?? 10]}
            onValueChange={([value]) => updateConfig({ scale: value })}
            min={0.1}
            max={10}
            step={0.1}
            className="w-full"
          />
          <div className="text-center text-sm text-muted-foreground">
            {config.scale !== undefined ? config.scale.toFixed(1) : '10.0'}x
          </div>
        </div>
      </div>

      {(config.pattern === 'noise' || config.pattern === 'fbm' || config.pattern === 'wood' || config.pattern === 'marble' || config.pattern === 'clouds') && (
        <>
          <div>
            <Label>Octaves</Label>
            <div className="space-y-2 mt-2">
              <Slider
                value={[config.octaves ?? 4]}
                onValueChange={([value]) => updateConfig({ octaves: value })}
                min={1}
                max={8}
                step={1}
                className="w-full"
              />
              <div className="text-center text-sm text-muted-foreground">
                {config.octaves ?? 4}
              </div>
            </div>
          </div>

          <div>
            <Label>Persistence</Label>
            <div className="space-y-2 mt-2">
              <Slider
                value={[config.persistence ?? 0.5]}
                onValueChange={([value]) => updateConfig({ persistence: value })}
                min={0.1}
                max={1}
                step={0.1}
                className="w-full"
              />
              <div className="text-center text-sm text-muted-foreground">
                {config.persistence !== undefined ? config.persistence.toFixed(1) : '0.5'}
              </div>
            </div>
          </div>

          <div>
            <Label>Lacunarity</Label>
            <div className="space-y-2 mt-2">
              <Slider
                value={[config.lacunarity ?? 2.0]}
                onValueChange={([value]) => updateConfig({ lacunarity: value })}
                min={1}
                max={4}
                step={0.1}
                className="w-full"
              />
              <div className="text-center text-sm text-muted-foreground">
                {config.lacunarity !== undefined ? config.lacunarity.toFixed(1) : '2.0'}
              </div>
            </div>
          </div>
        </>
      )}

      <div>
        <Label>Seed</Label>
        <div className="flex items-center gap-2 mt-2">
          <Input
            type="number"
            value={config.seed ?? 0}
            onChange={(e) => updateConfig({ seed: parseInt(e.target.value) || 0 })}
            className="flex-1"
          />
          <Button variant="outline" size="sm" onClick={randomizeSeed}>
            <Shuffle className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );

  const renderColorsTab = () => (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-3">
          <Label>Color Palette</Label>
          <Button variant="outline" size="sm" onClick={addColor} disabled={(config.colors?.length ?? 0) >= 8}>
            <Palette className="h-4 w-4 mr-2" />
            Add Color
          </Button>
        </div>
        
        <div className="space-y-2">
          {(config.colors ?? []).map((color, index) => (
            <div key={index} className="flex items-center gap-3">
              <input
                type="color"
                value={color}
                onChange={(e) => updateColor(index, e.target.value)}
                className="h-8 w-12 rounded border cursor-pointer"
              />
              <Input
                value={color}
                onChange={(e) => updateColor(index, e.target.value)}
                className="flex-1 font-mono text-sm"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeColor(index)}
                disabled={(config.colors?.length ?? 0) <= 2}
                className="h-8 w-8 p-0 text-red-500"
              >
                ×
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <Label>Color Presets</Label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {COLOR_PRESETS.map(preset => (
            <Button
              key={preset.name}
              variant="outline"
              size="sm"
              onClick={() => applyColorPreset(preset)}
              className="justify-start"
            >
              <div className="flex items-center gap-2">
                <div className="flex">
                  {preset.colors.slice(0, 3).map((color, i) => (
                    <div
                      key={i}
                      className="w-3 h-3 rounded-full border border-white"
                      style={{ backgroundColor: color, marginLeft: i > 0 ? '-2px' : '0' }}
                    />
                  ))}
                </div>
                <span className="text-xs">{preset.name}</span>
              </div>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderTransformTab = () => (
    <div className="space-y-6">
      <div>
        <Label>Preview Size</Label>
        <Select value={previewSize.toString()} onValueChange={(value) => setPreviewSize(parseInt(value))}>
          <SelectTrigger className="mt-2">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="128">128x128</SelectItem>
            <SelectItem value="256">256x256</SelectItem>
            <SelectItem value="512">512x512</SelectItem>
            <SelectItem value="1024">1024x1024</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>Export Options</Label>
        <div className="space-y-2 mt-2">
          <Button variant="outline" onClick={exportTexture} className="w-full">
            <Download className="h-4 w-4 mr-2" />
            Export as PNG
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Image className="h-5 w-5" />
          <h2 className="text-lg font-semibold">Texture Editor</h2>
          <Badge variant="secondary" className="capitalize">
            {config.pattern}
          </Badge>
        </div>
        
        <Button variant="outline" size="sm" onClick={exportTexture}>
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Preview Panel */}
        <div className="w-80 border-r p-4 flex flex-col">
          <div className="flex-1 flex items-center justify-center bg-gray-100 rounded-lg mb-4">
            <canvas
              ref={canvasRef}
              className="max-w-full max-h-full border rounded"
              style={{ imageRendering: 'pixelated' }}
            />
          </div>
          
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Pattern:</span>
              <span className="capitalize">{config.pattern}</span>
            </div>
            <div className="flex justify-between">
              <span>Scale:</span>
              <span>{config.scale !== undefined ? config.scale.toFixed(1) : '10.0'}x</span>
            </div>
            <div className="flex justify-between">
              <span>Colors:</span>
              <span>{config.colors?.length ?? 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Size:</span>
              <span>{previewSize}x{previewSize}</span>
            </div>
          </div>
        </div>

        {/* Editor Panel */}
        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)} className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="pattern" className="flex items-center gap-2">
                <Grid3X3 className="h-4 w-4" />
                Pattern
              </TabsTrigger>
              <TabsTrigger value="colors" className="flex items-center gap-2">
                <Palette className="h-4 w-4" />
                Colors
              </TabsTrigger>
              <TabsTrigger value="transform" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Export
              </TabsTrigger>
            </TabsList>
            
            <div className="flex-1 overflow-auto p-4">
              <TabsContent value="pattern" className="mt-0">
                {renderPatternTab()}
              </TabsContent>
              
              <TabsContent value="colors" className="mt-0">
                {renderColorsTab()}
              </TabsContent>
              
              <TabsContent value="transform" className="mt-0">
                {renderTransformTab()}
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
}