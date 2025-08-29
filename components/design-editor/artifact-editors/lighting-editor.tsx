'use client';

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Sun, 
  Lightbulb, 
  Flashlight,
  Globe,
  Target,
  Eye,
  EyeOff,
  Settings,
  Palette,
  Zap,
  RotateCcw,
  Move
} from 'lucide-react';

import type { ArtifactEditorProps, LightingConfig } from './types';

const DEFAULT_LIGHTING_CONFIG: LightingConfig = {
  type: 'directional',
  color: '#ffffff',
  intensity: 1,
  position: { x: 0, y: 10, z: 0 },
  target: { x: 0, y: 0, z: 0 },
  castShadow: true,
  shadowMapSize: 1024,
  shadowBias: -0.0001,
  shadowRadius: 1
};

const LIGHT_TYPES = [
  { 
    value: 'directional', 
    label: 'Directional Light', 
    description: 'Parallel rays like sunlight',
    icon: Sun,
    hasPosition: false,
    hasTarget: true,
    hasDistance: false,
    hasAngle: false
  },
  { 
    value: 'point', 
    label: 'Point Light', 
    description: 'Omnidirectional light source',
    icon: Lightbulb,
    hasPosition: true,
    hasTarget: false,
    hasDistance: true,
    hasAngle: false
  },
  { 
    value: 'spot', 
    label: 'Spot Light', 
    description: 'Cone-shaped light beam',
    icon: Flashlight,
    hasPosition: true,
    hasTarget: true,
    hasDistance: true,
    hasAngle: true
  },
  { 
    value: 'ambient', 
    label: 'Ambient Light', 
    description: 'Global illumination',
    icon: Globe,
    hasPosition: false,
    hasTarget: false,
    hasDistance: false,
    hasAngle: false
  },
  { 
    value: 'hemisphere', 
    label: 'Hemisphere Light', 
    description: 'Sky and ground lighting',
    icon: Sun,
    hasPosition: false,
    hasTarget: false,
    hasDistance: false,
    hasAngle: false
  }
];

const SHADOW_MAP_SIZES = [
  { value: 256, label: '256x256 (Low)' },
  { value: 512, label: '512x512 (Medium)' },
  { value: 1024, label: '1024x1024 (High)' },
  { value: 2048, label: '2048x2048 (Ultra)' },
  { value: 4096, label: '4096x4096 (Max)' }
];

export function LightingEditor({ value, onChange }: ArtifactEditorProps) {
  const config = (value as LightingConfig) || DEFAULT_LIGHTING_CONFIG;
  const [showPreview, setShowPreview] = useState(true);

  const updateConfig = useCallback((updates: Partial<LightingConfig>) => {
    onChange({ ...config, ...updates });
  }, [config, onChange]);

  const currentLightType = LIGHT_TYPES.find(type => type.value === config.type);

  const resetPosition = () => {
    updateConfig({
      position: { x: 0, y: 10, z: 0 },
      target: { x: 0, y: 0, z: 0 }
    });
  };

  const renderLightSettings = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {currentLightType?.icon && <currentLightType.icon className="h-4 w-4" />}
          Light Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Light Type</Label>
          <Select
            value={config.type}
            onValueChange={(value) => updateConfig({ type: value as any })}
          >
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LIGHT_TYPES.map(type => (
                <SelectItem key={type.value} value={type.value}>
                  <div className="flex items-center gap-2">
                    <type.icon className="h-4 w-4" />
                    <div>
                      <div className="font-medium">{type.label}</div>
                      <div className="text-xs text-muted-foreground">{type.description}</div>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Color</Label>
          <div className="flex items-center gap-3 mt-2">
            <input
              type="color"
              value={config.color}
              onChange={(e) => updateConfig({ color: e.target.value })}
              className="h-10 w-16 rounded border cursor-pointer"
            />
            <Input
              value={config.color}
              onChange={(e) => updateConfig({ color: e.target.value })}
              className="font-mono"
              placeholder="#ffffff"
            />
          </div>
        </div>

        <div>
          <Label>Intensity</Label>
          <div className="space-y-2 mt-2">
            <Slider
              value={[config.intensity]}
              onValueChange={([value]) => updateConfig({ intensity: value })}
              min={0}
              max={5}
              step={0.1}
              className="w-full"
            />
            <div className="text-center text-xs text-muted-foreground">
              {config.intensity.toFixed(1)}
            </div>
          </div>
        </div>

        {config.type === 'hemisphere' && (
          <div>
            <Label>Ground Color</Label>
            <div className="flex items-center gap-3 mt-2">
              <input
                type="color"
                value={config.groundColor || '#404040'}
                onChange={(e) => updateConfig({ groundColor: e.target.value })}
                className="h-10 w-16 rounded border cursor-pointer"
              />
              <Input
                value={config.groundColor || '#404040'}
                onChange={(e) => updateConfig({ groundColor: e.target.value })}
                className="font-mono"
                placeholder="#404040"
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderPosition = () => {
    if (!currentLightType?.hasPosition && !currentLightType?.hasTarget) return null;

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Move className="h-4 w-4" />
              Position & Target
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={resetPosition}
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentLightType?.hasPosition && (
            <div className="space-y-3">
              <Label>Position</Label>
              {['x', 'y', 'z'].map(axis => (
                <div key={axis} className="space-y-2">
                  <Label className="text-sm uppercase">{axis}</Label>
                  <div className="space-y-1">
                    <Slider
                      value={[config.position?.[axis as keyof typeof config.position] || 0]}
                      onValueChange={([value]) => updateConfig({ 
                        position: { ...config.position!, [axis]: value } 
                      })}
                      min={-50}
                      max={50}
                      step={0.1}
                      className="w-full"
                    />
                    <div className="text-center text-xs text-muted-foreground">
                      {(config.position?.[axis as keyof typeof config.position] || 0).toFixed(1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {currentLightType?.hasTarget && (
            <div className="space-y-3">
              <Label className="flex items-center gap-2">
                <Target className="h-4 w-4" />
                Target
              </Label>
              {['x', 'y', 'z'].map(axis => (
                <div key={axis} className="space-y-2">
                  <Label className="text-sm uppercase">{axis}</Label>
                  <div className="space-y-1">
                    <Slider
                      value={[config.target?.[axis as keyof typeof config.target] || 0]}
                      onValueChange={([value]) => updateConfig({ 
                        target: { ...config.target!, [axis]: value } 
                      })}
                      min={-50}
                      max={50}
                      step={0.1}
                      className="w-full"
                    />
                    <div className="text-center text-xs text-muted-foreground">
                      {(config.target?.[axis as keyof typeof config.target] || 0).toFixed(1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderSpotLightSettings = () => {
    if (config.type !== 'spot') return null;

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flashlight className="h-4 w-4" />
            Spot Light Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Angle (degrees)</Label>
            <div className="space-y-2 mt-2">
              <Slider
                value={[((config.angle || Math.PI / 6) * 180) / Math.PI]}
                onValueChange={([value]) => updateConfig({ angle: (value * Math.PI) / 180 })}
                min={1}
                max={90}
                step={1}
                className="w-full"
              />
              <div className="text-center text-xs text-muted-foreground">
                {(((config.angle || Math.PI / 6) * 180) / Math.PI).toFixed(0)}°
              </div>
            </div>
          </div>

          <div>
            <Label>Penumbra</Label>
            <div className="space-y-2 mt-2">
              <Slider
                value={[config.penumbra || 0]}
                onValueChange={([value]) => updateConfig({ penumbra: value })}
                min={0}
                max={1}
                step={0.01}
                className="w-full"
              />
              <div className="text-center text-xs text-muted-foreground">
                {((config.penumbra || 0) * 100).toFixed(0)}%
              </div>
            </div>
          </div>

          <div>
            <Label>Decay</Label>
            <div className="space-y-2 mt-2">
              <Slider
                value={[config.decay || 1]}
                onValueChange={([value]) => updateConfig({ decay: value })}
                min={0}
                max={3}
                step={0.1}
                className="w-full"
              />
              <div className="text-center text-xs text-muted-foreground">
                {(config.decay || 1).toFixed(1)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderDistanceSettings = () => {
    if (!currentLightType?.hasDistance) return null;

    return (
      <Card>
        <CardHeader>
          <CardTitle>Distance & Attenuation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Distance</Label>
            <div className="space-y-2 mt-2">
              <Slider
                value={[config.distance || 100]}
                onValueChange={([value]) => updateConfig({ distance: value })}
                min={1}
                max={1000}
                step={1}
                className="w-full"
              />
              <div className="text-center text-xs text-muted-foreground">
                {(config.distance || 100).toFixed(0)} units
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderShadowSettings = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-4 w-4" />
          Shadow Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="castShadow"
            checked={config.castShadow}
            onChange={(e) => updateConfig({ castShadow: e.target.checked })}
            className="rounded"
          />
          <Label htmlFor="castShadow">Cast Shadows</Label>
        </div>

        {config.castShadow && (
          <div className="space-y-4">
            <div>
              <Label>Shadow Map Size</Label>
              <Select
                value={config.shadowMapSize.toString()}
                onValueChange={(value) => updateConfig({ shadowMapSize: Number(value) })}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SHADOW_MAP_SIZES.map(size => (
                    <SelectItem key={size.value} value={size.value.toString()}>
                      {size.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Shadow Bias</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.shadowBias * 10000]}
                  onValueChange={([value]) => updateConfig({ shadowBias: value / 10000 })}
                  min={-10}
                  max={10}
                  step={0.1}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {config.shadowBias.toFixed(6)}
                </div>
              </div>
            </div>

            <div>
              <Label>Shadow Radius</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.shadowRadius]}
                  onValueChange={([value]) => updateConfig({ shadowRadius: value })}
                  min={0}
                  max={10}
                  step={0.1}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {config.shadowRadius.toFixed(1)}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderPreview = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Light Preview
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </CardTitle>
      </CardHeader>
      {showPreview && (
        <CardContent>
          <div className="aspect-square bg-gradient-to-br from-slate-900 to-slate-700 rounded-lg border overflow-hidden relative">
            {/* Simple light visualization */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div 
                className="w-32 h-32 rounded-full opacity-60 blur-xl"
                style={{ 
                  backgroundColor: config.color,
                  filter: `brightness(${config.intensity})`,
                  boxShadow: `0 0 ${config.intensity * 50}px ${config.color}`
                }}
              />
            </div>
            
            {/* Light type indicator */}
            <div className="absolute top-4 left-4">
              {currentLightType?.icon && (
                <div className="flex items-center gap-2 bg-black/50 text-white px-2 py-1 rounded text-sm">
                  <currentLightType.icon className="h-4 w-4" />
                  {currentLightType.label}
                </div>
              )}
            </div>

            {/* Shadow indicator */}
            {config.castShadow && (
              <div className="absolute bottom-4 right-4">
                <Badge variant="secondary" className="bg-black/50 text-white">
                  Shadows: {config.shadowMapSize}px
                </Badge>
              </div>
            )}
          </div>
          
          <div className="mt-4 text-center">
            <p className="text-sm text-muted-foreground mb-2">
              {currentLightType?.label} • Intensity: {config.intensity.toFixed(1)}
            </p>
            <div className="flex justify-center gap-2">
              <Button variant="outline" size="sm">
                <Palette className="h-4 w-4 mr-1" />
                Color Picker
              </Button>
              <Button variant="outline" size="sm">
                <Zap className="h-4 w-4 mr-1" />
                Test Scene
              </Button>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );

  return (
    <div className="h-full overflow-auto">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Sun className="h-6 w-6" />
              Lighting Editor
            </h2>
            <p className="text-muted-foreground">Configure lights, shadows, and illumination</p>
          </div>
          <Badge variant="secondary">
            {currentLightType?.label} • {config.castShadow ? 'Shadows' : 'No Shadows'}
          </Badge>
        </div>

        <Tabs defaultValue="light" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="light">Light</TabsTrigger>
            <TabsTrigger value="position">Position</TabsTrigger>
            <TabsTrigger value="shadows">Shadows</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>
          
          <TabsContent value="light" className="space-y-4">
            {renderLightSettings()}
            {renderSpotLightSettings()}
            {renderDistanceSettings()}
          </TabsContent>
          
          <TabsContent value="position" className="space-y-4">
            {renderPosition()}
          </TabsContent>
          
          <TabsContent value="shadows" className="space-y-4">
            {renderShadowSettings()}
          </TabsContent>
          
          <TabsContent value="preview" className="space-y-4">
            {renderPreview()}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}