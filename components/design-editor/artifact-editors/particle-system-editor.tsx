'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Sparkles, 
  Settings, 
  Palette, 
  Zap, 
  Image as ImageIcon,
  Play,
  Pause,
  RotateCcw,
  Eye,
  EyeOff
} from 'lucide-react';

import { useArtifactStore } from '@/lib/stores/artifact-store';
import { ArtifactService } from '@/lib/services/artifact-service';
import type { ArtifactEditorProps, ParticleSystemConfig } from './types';

const DEFAULT_PARTICLE_CONFIG: ParticleSystemConfig = {
  // Emission
  emissionRate: 50,
  maxParticles: 1000,
  lifetime: { min: 1, max: 3 },
  
  // Position
  position: { x: 0, y: 0, z: 0 },
  positionVariance: { x: 10, y: 10, z: 10 },
  
  // Velocity
  velocity: { x: 0, y: 100, z: 0 },
  velocityVariance: { x: 50, y: 20, z: 50 },
  
  // Appearance
  startColor: '#ffffff',
  endColor: '#000000',
  startSize: 10,
  endSize: 0,
  startAlpha: 1,
  endAlpha: 0,
  
  // Physics
  gravity: { x: 0, y: -98, z: 0 },
  friction: 0.98,
  
  // Texture
  texture: '',
  blendMode: 'normal',
  
  // Animation
  rotationSpeed: 0,
  rotationVariance: 0,
};

export function ParticleSystemEditor({ value, onChange, onReset }: ArtifactEditorProps) {
  const config = (value as ParticleSystemConfig) || DEFAULT_PARTICLE_CONFIG;
  const [activeTab, setActiveTab] = useState<'emission' | 'appearance' | 'physics' | 'advanced'>('emission');
  const [isPlaying, setIsPlaying] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [previewCode, setPreviewCode] = useState('');

  const { setError } = useArtifactStore();
  const artifactService = ArtifactService.getInstance();

  const updateConfig = (updates: Partial<ParticleSystemConfig>) => {
    const newConfig = { ...config, ...updates };
    onChange(newConfig);
    
    // Generate preview code
    try {
      const artifact = {
        metadata: {
          id: 'preview',
          name: 'Preview',
          type: 'particle-system' as const,
          description: '',
          tags: [],
          createdAt: new Date(),
          updatedAt: new Date(),
          version: '1.0.0'
        },
        config: newConfig
      };
      const code = artifactService.generateCode(artifact, 'threejs');
      setPreviewCode(code);
    } catch (error) {
      console.error('Failed to generate preview code:', error);
      setError('Failed to generate preview code');
    }
  };

  const updateNestedConfig = <K extends keyof ParticleSystemConfig>(
    key: K,
    updates: Partial<ParticleSystemConfig[K]>
  ) => {
    updateConfig({
      [key]: { ...config[key], ...updates }
    });
  };

  const renderEmissionTab = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Emission Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Emission Rate</Label>
              <div className="space-y-2">
                <Slider
                  value={[config.emissionRate]}
                  onValueChange={([value]) => updateConfig({ emissionRate: value })}
                  min={1}
                  max={500}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>1</span>
                  <span>{config.emissionRate} particles/sec</span>
                  <span>500</span>
                </div>
              </div>
            </div>
            
            <div>
              <Label>Max Particles</Label>
              <div className="space-y-2">
                <Slider
                  value={[config.maxParticles]}
                  onValueChange={([value]) => updateConfig({ maxParticles: value })}
                  min={10}
                  max={10000}
                  step={10}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>10</span>
                  <span>{config.maxParticles}</span>
                  <span>10k</span>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <Label>Particle Lifetime</Label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div>
                <Label className="text-xs">Min (seconds)</Label>
                <Input
                  type="number"
                  value={config.lifetime.min}
                  onChange={(e) => updateNestedConfig('lifetime', { min: Number(e.target.value) })}
                  min={0.1}
                  max={10}
                  step={0.1}
                  className="h-8"
                />
              </div>
              <div>
                <Label className="text-xs">Max (seconds)</Label>
                <Input
                  type="number"
                  value={config.lifetime.max}
                  onChange={(e) => updateNestedConfig('lifetime', { max: Number(e.target.value) })}
                  min={0.1}
                  max={10}
                  step={0.1}
                  className="h-8"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Position & Velocity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Start Position</Label>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <div>
                <Label className="text-xs">X</Label>
                <Input
                  type="number"
                  value={config.position.x}
                  onChange={(e) => updateNestedConfig('position', { x: Number(e.target.value) })}
                  className="h-8"
                />
              </div>
              <div>
                <Label className="text-xs">Y</Label>
                <Input
                  type="number"
                  value={config.position.y}
                  onChange={(e) => updateNestedConfig('position', { y: Number(e.target.value) })}
                  className="h-8"
                />
              </div>
              <div>
                <Label className="text-xs">Z</Label>
                <Input
                  type="number"
                  value={config.position.z || 0}
                  onChange={(e) => updateNestedConfig('position', { z: Number(e.target.value) })}
                  className="h-8"
                />
              </div>
            </div>
          </div>
          
          <div>
            <Label>Position Variance</Label>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <div>
                <Label className="text-xs">X</Label>
                <Input
                  type="number"
                  value={config.positionVariance.x}
                  onChange={(e) => updateNestedConfig('positionVariance', { x: Number(e.target.value) })}
                  min={0}
                  className="h-8"
                />
              </div>
              <div>
                <Label className="text-xs">Y</Label>
                <Input
                  type="number"
                  value={config.positionVariance.y}
                  onChange={(e) => updateNestedConfig('positionVariance', { y: Number(e.target.value) })}
                  min={0}
                  className="h-8"
                />
              </div>
              <div>
                <Label className="text-xs">Z</Label>
                <Input
                  type="number"
                  value={config.positionVariance.z || 0}
                  onChange={(e) => updateNestedConfig('positionVariance', { z: Number(e.target.value) })}
                  min={0}
                  className="h-8"
                />
              </div>
            </div>
          </div>
          
          <div>
            <Label>Initial Velocity</Label>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <div>
                <Label className="text-xs">X</Label>
                <Input
                  type="number"
                  value={config.velocity.x}
                  onChange={(e) => updateNestedConfig('velocity', { x: Number(e.target.value) })}
                  className="h-8"
                />
              </div>
              <div>
                <Label className="text-xs">Y</Label>
                <Input
                  type="number"
                  value={config.velocity.y}
                  onChange={(e) => updateNestedConfig('velocity', { y: Number(e.target.value) })}
                  className="h-8"
                />
              </div>
              <div>
                <Label className="text-xs">Z</Label>
                <Input
                  type="number"
                  value={config.velocity.z || 0}
                  onChange={(e) => updateNestedConfig('velocity', { z: Number(e.target.value) })}
                  className="h-8"
                />
              </div>
            </div>
          </div>
          
          <div>
            <Label>Velocity Variance</Label>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <div>
                <Label className="text-xs">X</Label>
                <Input
                  type="number"
                  value={config.velocityVariance.x}
                  onChange={(e) => updateNestedConfig('velocityVariance', { x: Number(e.target.value) })}
                  min={0}
                  className="h-8"
                />
              </div>
              <div>
                <Label className="text-xs">Y</Label>
                <Input
                  type="number"
                  value={config.velocityVariance.y}
                  onChange={(e) => updateNestedConfig('velocityVariance', { y: Number(e.target.value) })}
                  min={0}
                  className="h-8"
                />
              </div>
              <div>
                <Label className="text-xs">Z</Label>
                <Input
                  type="number"
                  value={config.velocityVariance.z || 0}
                  onChange={(e) => updateNestedConfig('velocityVariance', { z: Number(e.target.value) })}
                  min={0}
                  className="h-8"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderAppearanceTab = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Color & Alpha
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Start Color</Label>
              <div className="flex items-center gap-2 mt-2">
                <input
                  type="color"
                  value={config.startColor}
                  onChange={(e) => updateConfig({ startColor: e.target.value })}
                  className="h-10 w-16 rounded border cursor-pointer"
                />
                <Input
                  value={config.startColor}
                  onChange={(e) => updateConfig({ startColor: e.target.value })}
                  className="h-10 font-mono"
                  placeholder="#ffffff"
                />
              </div>
            </div>
            
            <div>
              <Label>End Color</Label>
              <div className="flex items-center gap-2 mt-2">
                <input
                  type="color"
                  value={config.endColor}
                  onChange={(e) => updateConfig({ endColor: e.target.value })}
                  className="h-10 w-16 rounded border cursor-pointer"
                />
                <Input
                  value={config.endColor}
                  onChange={(e) => updateConfig({ endColor: e.target.value })}
                  className="h-10 font-mono"
                  placeholder="#000000"
                />
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Start Alpha</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.startAlpha]}
                  onValueChange={([value]) => updateConfig({ startAlpha: value })}
                  min={0}
                  max={1}
                  step={0.01}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {(config.startAlpha * 100).toFixed(0)}%
                </div>
              </div>
            </div>
            
            <div>
              <Label>End Alpha</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.endAlpha]}
                  onValueChange={([value]) => updateConfig({ endAlpha: value })}
                  min={0}
                  max={1}
                  step={0.01}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {(config.endAlpha * 100).toFixed(0)}%
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Size & Scale</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Start Size</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.startSize]}
                  onValueChange={([value]) => updateConfig({ startSize: value })}
                  min={1}
                  max={100}
                  step={1}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {config.startSize}px
                </div>
              </div>
            </div>
            
            <div>
              <Label>End Size</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.endSize]}
                  onValueChange={([value]) => updateConfig({ endSize: value })}
                  min={0}
                  max={100}
                  step={1}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {config.endSize}px
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4" />
            Texture & Blending
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Texture URL</Label>
            <Input
              value={config.texture || ''}
              onChange={(e) => updateConfig({ texture: e.target.value })}
              placeholder="https://example.com/particle-texture.png"
              className="mt-2"
            />
          </div>
          
          <div>
            <Label>Blend Mode</Label>
            <Select
              value={config.blendMode}
              onValueChange={(value) => updateConfig({ blendMode: value as any })}
            >
              <SelectTrigger className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="add">Additive</SelectItem>
                <SelectItem value="multiply">Multiply</SelectItem>
                <SelectItem value="screen">Screen</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderPhysicsTab = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Physics Forces
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Gravity</Label>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <div>
                <Label className="text-xs">X</Label>
                <Input
                  type="number"
                  value={config.gravity.x}
                  onChange={(e) => updateNestedConfig('gravity', { x: Number(e.target.value) })}
                  className="h-8"
                />
              </div>
              <div>
                <Label className="text-xs">Y</Label>
                <Input
                  type="number"
                  value={config.gravity.y}
                  onChange={(e) => updateNestedConfig('gravity', { y: Number(e.target.value) })}
                  className="h-8"
                />
              </div>
              <div>
                <Label className="text-xs">Z</Label>
                <Input
                  type="number"
                  value={config.gravity.z || 0}
                  onChange={(e) => updateNestedConfig('gravity', { z: Number(e.target.value) })}
                  className="h-8"
                />
              </div>
            </div>
          </div>
          
          <div>
            <Label>Friction</Label>
            <div className="space-y-2 mt-2">
              <Slider
                value={[config.friction]}
                onValueChange={([value]) => updateConfig({ friction: value })}
                min={0}
                max={1}
                step={0.01}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0 (No friction)</span>
                <span>{config.friction.toFixed(2)}</span>
                <span>1 (Max friction)</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderAdvancedTab = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Rotation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Rotation Speed</Label>
            <div className="space-y-2 mt-2">
              <Slider
                value={[config.rotationSpeed]}
                onValueChange={([value]) => updateConfig({ rotationSpeed: value })}
                min={-360}
                max={360}
                step={1}
                className="w-full"
              />
              <div className="text-center text-xs text-muted-foreground">
                {config.rotationSpeed}°/sec
              </div>
            </div>
          </div>
          
          <div>
            <Label>Rotation Variance</Label>
            <div className="space-y-2 mt-2">
              <Slider
                value={[config.rotationVariance]}
                onValueChange={([value]) => updateConfig({ rotationVariance: value })}
                min={0}
                max={360}
                step={1}
                className="w-full"
              />
              <div className="text-center text-xs text-muted-foreground">
                ±{config.rotationVariance}°
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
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
                variant={isPlaying ? "default" : "outline"}
                size="sm"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isPlaying ? 'Pause' : 'Play'}
              </Button>
              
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
                onClick={() => onChange(DEFAULT_PARTICLE_CONFIG)}
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
            </div>
            
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                {config.maxParticles} max particles
              </Badge>
              <Badge variant="secondary">
                {config.emissionRate}/sec
              </Badge>
            </div>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="emission">Emission</TabsTrigger>
              <TabsTrigger value="appearance">Appearance</TabsTrigger>
              <TabsTrigger value="physics">Physics</TabsTrigger>
              <TabsTrigger value="advanced">Advanced</TabsTrigger>
            </TabsList>
            
            <TabsContent value="emission" className="mt-4">
              {renderEmissionTab()}
            </TabsContent>
            
            <TabsContent value="appearance" className="mt-4">
              {renderAppearanceTab()}
            </TabsContent>
            
            <TabsContent value="physics" className="mt-4">
              {renderPhysicsTab()}
            </TabsContent>
            
            <TabsContent value="advanced" className="mt-4">
              {renderAdvancedTab()}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Preview Panel */}
      {showPreview && (
        <div className="w-80 border-l">
          <div className="p-4">
            <h3 className="font-semibold mb-4">Live Preview</h3>
            <div className="aspect-square bg-gray-900 rounded-lg flex items-center justify-center">
              <div className="text-center text-white">
                <Sparkles className="h-8 w-8 mx-auto mb-2 animate-pulse" />
                <p className="text-sm">Particle Preview</p>
                <p className="text-xs text-gray-400 mt-1">
                  {isPlaying ? 'Playing' : 'Paused'}
                </p>
              </div>
            </div>
            
            {/* Stats */}
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Emission Rate:</span>
                <span>{config.emissionRate}/sec</span>
              </div>
              <div className="flex justify-between">
                <span>Max Particles:</span>
                <span>{config.maxParticles}</span>
              </div>
              <div className="flex justify-between">
                <span>Lifetime:</span>
                <span>{config.lifetime.min}-{config.lifetime.max}s</span>
              </div>
              <div className="flex justify-between">
                <span>Blend Mode:</span>
                <span className="capitalize">{config.blendMode}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}