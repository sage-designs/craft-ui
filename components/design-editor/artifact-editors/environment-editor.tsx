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
  Globe, 
  Sun, 
  Cloud,
  Upload,
  Download,
  Eye,
  EyeOff,
  Settings,
  Palette,
  RotateCw,
  Layers,
  Mountain
} from 'lucide-react';

import type { ArtifactEditorProps, EnvironmentConfig } from './types';

const DEFAULT_ENVIRONMENT_CONFIG: EnvironmentConfig = {
  type: 'skybox',
  topColor: '#87CEEB',
  bottomColor: '#98FB98',
  fog: {
    enabled: false,
    type: 'linear',
    color: '#ffffff',
    near: 1,
    far: 1000
  },
  ground: {
    enabled: false,
    color: '#8B7355',
    roughness: 0.8,
    metalness: 0.1,
    size: 100
  }
};

const ENVIRONMENT_TYPES = [
  { 
    value: 'skybox', 
    label: 'Skybox', 
    description: 'Cube map environment',
    icon: Globe
  },
  { 
    value: 'hdri', 
    label: 'HDRI', 
    description: 'High dynamic range image',
    icon: Sun
  },
  { 
    value: 'procedural', 
    label: 'Procedural Sky', 
    description: 'Generated atmospheric sky',
    icon: Cloud
  },
  { 
    value: 'gradient', 
    label: 'Gradient Sky', 
    description: 'Simple gradient background',
    icon: Palette
  }
];

const FOG_TYPES = [
  { value: 'linear', label: 'Linear Fog', description: 'Linear distance-based fog' },
  { value: 'exponential', label: 'Exponential Fog', description: 'Exponential density fog' }
];

export function EnvironmentEditor({ value, onChange }: ArtifactEditorProps) {
  const config = (value as EnvironmentConfig) || DEFAULT_ENVIRONMENT_CONFIG;
  const [showPreview, setShowPreview] = useState(true);

  const updateConfig = useCallback((updates: Partial<EnvironmentConfig>) => {
    onChange({ ...config, ...updates });
  }, [config, onChange]);

  const currentEnvType = ENVIRONMENT_TYPES.find(type => type.value === config.type);

  const renderEnvironmentSettings = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {currentEnvType?.icon && <currentEnvType.icon className="h-4 w-4" />}
          Environment Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Environment Type</Label>
          <Select
            value={config.type}
            onValueChange={(value) => updateConfig({ type: value as any })}
          >
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ENVIRONMENT_TYPES.map(type => (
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

        {config.type === 'skybox' && (
          <div className="space-y-4">
            <Label>Skybox Textures</Label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'px', label: 'Positive X' },
                { key: 'nx', label: 'Negative X' },
                { key: 'py', label: 'Positive Y' },
                { key: 'ny', label: 'Negative Y' },
                { key: 'pz', label: 'Positive Z' },
                { key: 'nz', label: 'Negative Z' }
              ].map(face => (
                <div key={face.key} className="space-y-2">
                  <Label className="text-sm">{face.label}</Label>
                  <div className="flex gap-2">
                    <Input
                      value={config.skyboxTextures?.[face.key as keyof typeof config.skyboxTextures] || ''}
                      onChange={(e) => updateConfig({
                        skyboxTextures: {
                          ...config.skyboxTextures,
                          [face.key]: e.target.value
                        }
                      })}
                      placeholder="Texture URL..."
                      className="text-xs"
                    />
                    <Button variant="outline" size="sm">
                      <Upload className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {config.type === 'hdri' && (
          <div className="space-y-4">
            <div>
              <Label>HDRI File</Label>
              <div className="mt-2 space-y-2">
                <Input
                  value={config.hdriUrl || ''}
                  onChange={(e) => updateConfig({ hdriUrl: e.target.value })}
                  placeholder="Enter HDRI URL..."
                />
                <Button variant="outline" className="w-full">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload HDRI File
                </Button>
              </div>
            </div>

            <div>
              <Label>HDRI Intensity</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.hdriIntensity || 1]}
                  onValueChange={([value]) => updateConfig({ hdriIntensity: value })}
                  min={0}
                  max={5}
                  step={0.1}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {(config.hdriIntensity || 1).toFixed(1)}
                </div>
              </div>
            </div>

            <div>
              <Label>HDRI Rotation</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.hdriRotation || 0]}
                  onValueChange={([value]) => updateConfig({ hdriRotation: value })}
                  min={0}
                  max={360}
                  step={1}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {(config.hdriRotation || 0).toFixed(0)}°
                </div>
              </div>
            </div>
          </div>
        )}

        {config.type === 'procedural' && (
          <div className="space-y-4">
            <div>
              <Label>Sun Position</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {['x', 'y', 'z'].map(axis => (
                  <div key={axis} className="space-y-1">
                    <Label className="text-xs uppercase">{axis}</Label>
                    <Input
                      type="number"
                      value={config.sunPosition?.[axis as keyof typeof config.sunPosition] || 0}
                      onChange={(e) => updateConfig({
                        sunPosition: {
                          ...config.sunPosition,
                          [axis]: Number(e.target.value)
                        }
                      })}
                      step={0.1}
                      className="text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>Turbidity</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.turbidity || 2]}
                  onValueChange={([value]) => updateConfig({ turbidity: value })}
                  min={1}
                  max={20}
                  step={0.1}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {(config.turbidity || 2).toFixed(1)}
                </div>
              </div>
            </div>

            <div>
              <Label>Rayleigh Scattering</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.rayleigh || 2]}
                  onValueChange={([value]) => updateConfig({ rayleigh: value })}
                  min={0}
                  max={10}
                  step={0.1}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {(config.rayleigh || 2).toFixed(1)}
                </div>
              </div>
            </div>

            <div>
              <Label>Mie Coefficient</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.mieCoefficient || 0.005]}
                  onValueChange={([value]) => updateConfig({ mieCoefficient: value })}
                  min={0}
                  max={0.1}
                  step={0.001}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {(config.mieCoefficient || 0.005).toFixed(3)}
                </div>
              </div>
            </div>
          </div>
        )}

        {config.type === 'gradient' && (
          <div className="space-y-4">
            <div>
              <Label>Top Color</Label>
              <div className="flex items-center gap-3 mt-2">
                <input
                  type="color"
                  value={config.topColor || '#87CEEB'}
                  onChange={(e) => updateConfig({ topColor: e.target.value })}
                  className="h-10 w-16 rounded border cursor-pointer"
                />
                <Input
                  value={config.topColor || '#87CEEB'}
                  onChange={(e) => updateConfig({ topColor: e.target.value })}
                  className="font-mono"
                  placeholder="#87CEEB"
                />
              </div>
            </div>

            <div>
              <Label>Bottom Color</Label>
              <div className="flex items-center gap-3 mt-2">
                <input
                  type="color"
                  value={config.bottomColor || '#98FB98'}
                  onChange={(e) => updateConfig({ bottomColor: e.target.value })}
                  className="h-10 w-16 rounded border cursor-pointer"
                />
                <Input
                  value={config.bottomColor || '#98FB98'}
                  onChange={(e) => updateConfig({ bottomColor: e.target.value })}
                  className="font-mono"
                  placeholder="#98FB98"
                />
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderFogSettings = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cloud className="h-4 w-4" />
          Fog Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="enableFog"
            checked={config.fog?.enabled || false}
            onChange={(e) => updateConfig({
              fog: { ...config.fog!, enabled: e.target.checked }
            })}
            className="rounded"
          />
          <Label htmlFor="enableFog">Enable Fog</Label>
        </div>

        {config.fog?.enabled && (
          <div className="space-y-4">
            <div>
              <Label>Fog Type</Label>
              <Select
                value={config.fog.type}
                onValueChange={(value) => updateConfig({
                  fog: { ...config.fog, type: value as any }
                })}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FOG_TYPES.map(type => (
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

            <div>
              <Label>Fog Color</Label>
              <div className="flex items-center gap-3 mt-2">
                <input
                  type="color"
                  value={config.fog.color}
                  onChange={(e) => updateConfig({
                    fog: { ...config.fog, color: e.target.value }
                  })}
                  className="h-10 w-16 rounded border cursor-pointer"
                />
                <Input
                  value={config.fog.color}
                  onChange={(e) => updateConfig({
                    fog: { ...config.fog, color: e.target.value }
                  })}
                  className="font-mono"
                  placeholder="#ffffff"
                />
              </div>
            </div>

            {config.fog.type === 'linear' && (
              <>
                <div>
                  <Label>Near Distance</Label>
                  <div className="space-y-2 mt-2">
                    <Slider
                      value={[config.fog.near]}
                      onValueChange={([value]) => updateConfig({
                        fog: { ...config.fog, near: value }
                      })}
                      min={0.1}
                      max={100}
                      step={0.1}
                      className="w-full"
                    />
                    <div className="text-center text-xs text-muted-foreground">
                      {config.fog.near.toFixed(1)}
                    </div>
                  </div>
                </div>

                <div>
                  <Label>Far Distance</Label>
                  <div className="space-y-2 mt-2">
                    <Slider
                      value={[config.fog.far]}
                      onValueChange={([value]) => updateConfig({
                        fog: { ...config.fog, far: value }
                      })}
                      min={1}
                      max={2000}
                      step={1}
                      className="w-full"
                    />
                    <div className="text-center text-xs text-muted-foreground">
                      {config.fog.far.toFixed(0)}
                    </div>
                  </div>
                </div>
              </>
            )}

            {config.fog.type === 'exponential' && (
              <div>
                <Label>Density</Label>
                <div className="space-y-2 mt-2">
                  <Slider
                    value={[config.fog.density || 0.00025]}
                    onValueChange={([value]) => updateConfig({
                      fog: { ...config.fog, density: value }
                    })}
                    min={0.0001}
                    max={0.01}
                    step={0.0001}
                    className="w-full"
                  />
                  <div className="text-center text-xs text-muted-foreground">
                    {(config.fog.density || 0.00025).toFixed(5)}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderGroundSettings = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mountain className="h-4 w-4" />
          Ground Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="enableGround"
            checked={config.ground?.enabled || false}
            onChange={(e) => updateConfig({
              ground: { ...config.ground!, enabled: e.target.checked }
            })}
            className="rounded"
          />
          <Label htmlFor="enableGround">Enable Ground Plane</Label>
        </div>

        {config.ground?.enabled && (
          <div className="space-y-4">
            <div>
              <Label>Ground Color</Label>
              <div className="flex items-center gap-3 mt-2">
                <input
                  type="color"
                  value={config.ground.color}
                  onChange={(e) => updateConfig({
                    ground: { ...config.ground, color: e.target.value }
                  })}
                  className="h-10 w-16 rounded border cursor-pointer"
                />
                <Input
                  value={config.ground.color}
                  onChange={(e) => updateConfig({
                    ground: { ...config.ground, color: e.target.value }
                  })}
                  className="font-mono"
                  placeholder="#8B7355"
                />
              </div>
            </div>

            <div>
              <Label>Roughness</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.ground.roughness]}
                  onValueChange={([value]) => updateConfig({
                    ground: { ...config.ground, roughness: value }
                  })}
                  min={0}
                  max={1}
                  step={0.01}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {(config.ground.roughness * 100).toFixed(0)}%
                </div>
              </div>
            </div>

            <div>
              <Label>Metalness</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.ground.metalness]}
                  onValueChange={([value]) => updateConfig({
                    ground: { ...config.ground, metalness: value }
                  })}
                  min={0}
                  max={1}
                  step={0.01}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {(config.ground.metalness * 100).toFixed(0)}%
                </div>
              </div>
            </div>

            <div>
              <Label>Size</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.ground.size]}
                  onValueChange={([value]) => updateConfig({
                    ground: { ...config.ground, size: value }
                  })}
                  min={10}
                  max={1000}
                  step={10}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {config.ground.size.toFixed(0)} units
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
            Environment Preview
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
          <div className="aspect-video rounded-lg border overflow-hidden relative">
            {/* Environment preview based on type */}
            {config.type === 'gradient' && (
              <div 
                className="w-full h-full"
                style={{
                  background: `linear-gradient(to bottom, ${config.topColor || '#87CEEB'}, ${config.bottomColor || '#98FB98'})`
                }}
              />
            )}
            
            {config.type === 'procedural' && (
              <div className="w-full h-full bg-gradient-to-b from-blue-400 via-blue-300 to-yellow-200 relative">
                <div 
                  className="absolute w-16 h-16 bg-yellow-300 rounded-full shadow-lg"
                  style={{
                    top: '20%',
                    right: '30%',
                    filter: 'blur(2px)'
                  }}
                />
              </div>
            )}
            
            {(config.type === 'skybox' || config.type === 'hdri') && (
              <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <div className="text-white text-center">
                  <Globe className="h-12 w-12 mx-auto mb-2 opacity-70" />
                  <p className="text-sm opacity-70">{currentEnvType?.label}</p>
                </div>
              </div>
            )}

            {/* Fog overlay */}
            {config.fog?.enabled && (
              <div 
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `linear-gradient(to top, ${config.fog.color}40, transparent 60%)`,
                  opacity: config.fog.type === 'exponential' ? (config.fog.density || 0.00025) * 1000 : 0.3
                }}
              />
            )}

            {/* Ground plane indicator */}
            {config.ground?.enabled && (
              <div 
                className="absolute bottom-0 left-0 right-0 h-8"
                style={{ backgroundColor: config.ground.color + '80' }}
              />
            )}
          </div>
          
          <div className="mt-4 text-center">
            <p className="text-sm text-muted-foreground mb-2">
              {currentEnvType?.label} • {config.fog?.enabled ? 'Fog' : 'No Fog'} • {config.ground?.enabled ? 'Ground' : 'No Ground'}
            </p>
            <div className="flex justify-center gap-2">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-1" />
                Export
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-1" />
                Camera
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
              <Globe className="h-6 w-6" />
              Environment Editor
            </h2>
            <p className="text-muted-foreground">Configure skyboxes, HDRI, fog, and atmospheric effects</p>
          </div>
          <Badge variant="secondary">
            {currentEnvType?.label} • {config.fog?.enabled ? 'Fog' : 'Clear'}
          </Badge>
        </div>

        <Tabs defaultValue="environment" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="environment">Environment</TabsTrigger>
            <TabsTrigger value="fog">Fog</TabsTrigger>
            <TabsTrigger value="ground">Ground</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>
          
          <TabsContent value="environment" className="space-y-4">
            {renderEnvironmentSettings()}
          </TabsContent>
          
          <TabsContent value="fog" className="space-y-4">
            {renderFogSettings()}
          </TabsContent>
          
          <TabsContent value="ground" className="space-y-4">
            {renderGroundSettings()}
          </TabsContent>
          
          <TabsContent value="preview" className="space-y-4">
            {renderPreview()}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}