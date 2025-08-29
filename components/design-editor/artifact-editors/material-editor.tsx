'use client';

import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Layers, 
  Upload, 
  X, 
  Eye, 
  Palette,
  Sparkles,
  Sun,
  Zap,
  Settings
} from 'lucide-react';

import type { ArtifactEditorProps, MaterialConfig } from './types';

const DEFAULT_MATERIAL_CONFIG: MaterialConfig = {
  type: 'standard',
  albedo: '#ffffff',
  metallic: 0,
  roughness: 0.5,
  normal: '',
  emission: '#000000',
  emissionIntensity: 0,
  transparency: 1,
  ior: 1.5
};

const MATERIAL_TYPES = [
  { value: 'standard', label: 'Standard PBR', description: 'Physically based rendering material' },
  { value: 'unlit', label: 'Unlit', description: 'Simple unlit material' },
  { value: 'toon', label: 'Toon', description: 'Cartoon-style shading' },
  { value: 'glass', label: 'Glass', description: 'Transparent glass material' },
  { value: 'metal', label: 'Metal', description: 'Metallic material preset' },
  { value: 'fabric', label: 'Fabric', description: 'Cloth and fabric material' }
];

const PREVIEW_SHAPES = [
  { value: 'sphere', label: 'Sphere' },
  { value: 'cube', label: 'Cube' },
  { value: 'plane', label: 'Plane' },
  { value: 'cylinder', label: 'Cylinder' }
];

export function MaterialEditor({ value, onChange }: ArtifactEditorProps) {
  const config = (value as MaterialConfig) || DEFAULT_MATERIAL_CONFIG;
  const [previewShape, setPreviewShape] = useState<'sphere' | 'cube' | 'plane' | 'cylinder'>('sphere');
  const [activeTab, setActiveTab] = useState<'basic' | 'textures' | 'advanced'>('basic');
  const fileInputRefs = {
    albedo: useRef<HTMLInputElement>(null),
    normal: useRef<HTMLInputElement>(null),
    roughness: useRef<HTMLInputElement>(null),
    metallic: useRef<HTMLInputElement>(null),
    emission: useRef<HTMLInputElement>(null),
    ao: useRef<HTMLInputElement>(null)
  };

  const updateConfig = (updates: Partial<MaterialConfig>) => {
    const newConfig = { ...config, ...updates };
    onChange(newConfig);
  };

  const handleTextureUpload = (textureType: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      updateConfig({ [textureType]: dataUrl });
    };
    reader.readAsDataURL(file);
  };

  const removeTexture = (textureType: string) => {
    updateConfig({ [textureType]: '' });
  };

  const applyPreset = (preset: string) => {
    const presets: Record<string, Partial<MaterialConfig>> = {
      metal: {
        type: 'standard',
        albedo: '#c0c0c0',
        metallic: 1,
        roughness: 0.1,
        emissionIntensity: 0
      },
      glass: {
        type: 'glass',
        albedo: '#ffffff',
        metallic: 0,
        roughness: 0,
        transparency: 0.1,
        ior: 1.5
      },
      plastic: {
        type: 'standard',
        albedo: '#ff4444',
        metallic: 0,
        roughness: 0.8,
        transparency: 1
      },
      wood: {
        type: 'standard',
        albedo: '#8b4513',
        metallic: 0,
        roughness: 0.9,
        transparency: 1
      },
      fabric: {
        type: 'fabric',
        albedo: '#4a4a4a',
        metallic: 0,
        roughness: 1,
        transparency: 1
      }
    };

    if (presets[preset]) {
      updateConfig(presets[preset]);
    }
  };

  const generateMaterialPreview = () => {
    const style: React.CSSProperties = {
      background: config.albedo,
      opacity: config.transparency,
      borderRadius: previewShape === 'sphere' ? '50%' : previewShape === 'cube' ? '8px' : '0',
      aspectRatio: previewShape === 'plane' ? '2/1' : '1',
      filter: `brightness(${1 + (config.emissionIntensity || 0)}) contrast(${1 + (config.metallic || 0) * 0.3})`,
      boxShadow: config.metallic > 0.5 
        ? 'inset 0 0 20px rgba(255,255,255,0.3), 0 0 20px rgba(0,0,0,0.3)'
        : config.roughness < 0.3 
          ? '0 0 20px rgba(0,0,0,0.2)'
          : 'none'
    };
    
    if (config.normal) {
      style.backgroundImage = `url(${config.normal})`;
      style.backgroundBlendMode = 'overlay';
      style.backgroundSize = 'cover';
    }
    
    return style;
  };

  const renderBasicTab = () => (
    <div className="space-y-6">
      {/* Material Type */}
      <div>
        <Label>Material Type</Label>
        <Select value={config.type} onValueChange={(value) => updateConfig({ type: value as any })}>
          <SelectTrigger className="mt-2">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MATERIAL_TYPES.map(type => (
              <SelectItem key={type.value} value={type.value}>
                <div>
                  <div className="font-medium">{type.label}</div>
                  <div className="text-xs text-muted-foreground">{type.description}</div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Albedo Color */}
      <div>
        <Label>Albedo (Base Color)</Label>
        <div className="flex items-center gap-3 mt-2">
          <input
            type="color"
            value={config.albedo}
            onChange={(e) => updateConfig({ albedo: e.target.value })}
            className="h-10 w-16 rounded border cursor-pointer"
          />
          <Input
            value={config.albedo}
            onChange={(e) => updateConfig({ albedo: e.target.value })}
            className="font-mono"
            placeholder="#ffffff"
          />
        </div>
      </div>

      {/* PBR Properties */}
      {config.type === 'standard' && (
        <>
          <div>
            <Label>Metallic</Label>
            <div className="space-y-2 mt-2">
              <Slider
                value={[config.metallic ?? 0]}
                onValueChange={([value]) => updateConfig({ metallic: value })}
                min={0}
                max={1}
                step={0.01}
                className="w-full"
              />
              <div className="text-center text-sm text-muted-foreground">
                {(config.metallic !== undefined ? config.metallic * 100 : 0).toFixed(0)}%
              </div>
            </div>
          </div>

          <div>
            <Label>Roughness</Label>
            <div className="space-y-2 mt-2">
              <Slider
                value={[config.roughness ?? 0.5]}
                onValueChange={([value]) => updateConfig({ roughness: value })}
                min={0}
                max={1}
                step={0.01}
                className="w-full"
              />
              <div className="text-center text-sm text-muted-foreground">
                {(config.roughness !== undefined ? config.roughness * 100 : 50).toFixed(0)}%
              </div>
            </div>
          </div>
        </>
      )}

      {/* Transparency */}
      <div>
        <Label>Transparency</Label>
        <div className="space-y-2 mt-2">
          <Slider
            value={[config.transparency ?? 1]}
            onValueChange={([value]) => updateConfig({ transparency: value })}
            min={0}
            max={1}
            step={0.01}
            className="w-full"
          />
          <div className="text-center text-sm text-muted-foreground">
            {(config.transparency !== undefined ? config.transparency * 100 : 100).toFixed(0)}%
          </div>
        </div>
      </div>

      {/* Emission */}
      <div>
        <Label>Emission</Label>
        <div className="space-y-3 mt-2">
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={config.emission}
              onChange={(e) => updateConfig({ emission: e.target.value })}
              className="h-8 w-12 rounded border cursor-pointer"
            />
            <Input
              value={config.emission}
              onChange={(e) => updateConfig({ emission: e.target.value })}
              className="font-mono text-sm"
              placeholder="#000000"
            />
          </div>
          <div>
            <Label className="text-xs">Intensity</Label>
            <div className="space-y-1">
              <Slider
                value={[config.emissionIntensity ?? 0]}
                onValueChange={([value]) => updateConfig({ emissionIntensity: value })}
                min={0}
                max={5}
                step={0.1}
                className="w-full"
              />
              <div className="text-center text-xs text-muted-foreground">
                {config.emissionIntensity !== undefined ? config.emissionIntensity.toFixed(1) : '0.0'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTextureSlot = (name: string, label: string, description: string) => (
    <div className="border rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <Label className="font-medium">{label}</Label>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        {config[name as keyof MaterialConfig] && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => removeTexture(name)}
            className="h-6 w-6 p-0 text-red-500"
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>
      
      {config[name as keyof MaterialConfig] ? (
        <div className="space-y-2">
          <div 
            className="h-20 bg-gray-100 rounded border bg-cover bg-center"
            style={{ backgroundImage: `url(${config[name as keyof MaterialConfig]})` }}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRefs[name as keyof typeof fileInputRefs]?.current?.click()}
            className="w-full"
          >
            <Upload className="h-4 w-4 mr-2" />
            Replace
          </Button>
        </div>
      ) : (
        <Button
          variant="outline"
          onClick={() => fileInputRefs[name as keyof typeof fileInputRefs]?.current?.click()}
          className="w-full h-20 border-dashed"
        >
          <div className="text-center">
            <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
            <span className="text-sm">Upload {label}</span>
          </div>
        </Button>
      )}
      
      <input
        ref={fileInputRefs[name as keyof typeof fileInputRefs]}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleTextureUpload(name, file);
        }}
      />
    </div>
  );

  const renderTexturesTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderTextureSlot('albedo', 'Albedo Map', 'Base color texture')}
        {renderTextureSlot('normal', 'Normal Map', 'Surface detail and bumps')}
        {renderTextureSlot('roughness', 'Roughness Map', 'Surface roughness variation')}
        {renderTextureSlot('metallic', 'Metallic Map', 'Metallic/non-metallic areas')}
        {renderTextureSlot('emission', 'Emission Map', 'Self-illuminated areas')}
        {renderTextureSlot('ao', 'AO Map', 'Ambient occlusion shadows')}
      </div>
    </div>
  );

  const renderAdvancedTab = () => (
    <div className="space-y-6">
      {/* IOR */}
      {(config.type === 'glass' || (config.transparency !== undefined ? config.transparency : 1) < 1) && (
        <div>
          <Label>Index of Refraction (IOR)</Label>
          <div className="space-y-2 mt-2">
            <Slider
              value={[config.ior ?? 1.5]}
              onValueChange={([value]) => updateConfig({ ior: value })}
              min={1}
              max={3}
              step={0.01}
              className="w-full"
            />
            <div className="text-center text-sm text-muted-foreground">
              {config.ior !== undefined ? config.ior.toFixed(2) : '1.50'}
            </div>
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Common values: Air (1.0), Water (1.33), Glass (1.5), Diamond (2.42)
          </div>
        </div>
      )}

      {/* Material Presets */}
      <div>
        <Label>Quick Presets</Label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {['metal', 'glass', 'plastic', 'wood', 'fabric'].map(preset => (
            <Button
              key={preset}
              variant="outline"
              size="sm"
              onClick={() => applyPreset(preset)}
              className="capitalize"
            >
              {preset}
            </Button>
          ))}
        </div>
      </div>

      {/* Export Options */}
      <div>
        <Label>Export Format</Label>
        <Select defaultValue="gltf">
          <SelectTrigger className="mt-2">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="gltf">glTF 2.0</SelectItem>
            <SelectItem value="obj">OBJ + MTL</SelectItem>
            <SelectItem value="fbx">FBX</SelectItem>
            <SelectItem value="json">JSON</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5" />
          <h2 className="text-lg font-semibold">Material Editor</h2>
          <Badge variant="secondary" className="capitalize">
            {config.type}
          </Badge>
        </div>
        
        <div className="flex items-center gap-2">
          <Label className="text-sm">Preview:</Label>
          <Select value={previewShape} onValueChange={(value: any) => setPreviewShape(value)}>
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PREVIEW_SHAPES.map(shape => (
                <SelectItem key={shape.value} value={shape.value}>
                  {shape.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Preview Panel */}
        <div className="w-80 border-r p-4 flex flex-col">
          <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg mb-4">
            <div 
              className="w-32 h-32 transition-all duration-300"
              style={generateMaterialPreview()}
            />
          </div>
          
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Type:</span>
              <span className="capitalize">{config.type}</span>
            </div>
            <div className="flex justify-between">
              <span>Metallic:</span>
              <span>{(config.metallic !== undefined ? config.metallic * 100 : 0).toFixed(0)}%</span>
            </div>
            <div className="flex justify-between">
              <span>Roughness:</span>
              <span>{(config.roughness !== undefined ? config.roughness * 100 : 50).toFixed(0)}%</span>
            </div>
            <div className="flex justify-between">
              <span>Transparency:</span>
              <span>{(config.transparency !== undefined ? config.transparency * 100 : 100).toFixed(0)}%</span>
            </div>
          </div>
        </div>

        {/* Editor Panel */}
        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)} className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic" className="flex items-center gap-2">
                <Palette className="h-4 w-4" />
                Basic
              </TabsTrigger>
              <TabsTrigger value="textures" className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Textures
              </TabsTrigger>
              <TabsTrigger value="advanced" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Advanced
              </TabsTrigger>
            </TabsList>
            
            <div className="flex-1 overflow-auto p-4">
              <TabsContent value="basic" className="mt-0">
                {renderBasicTab()}
              </TabsContent>
              
              <TabsContent value="textures" className="mt-0">
                {renderTexturesTab()}
              </TabsContent>
              
              <TabsContent value="advanced" className="mt-0">
                {renderAdvancedTab()}
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
}