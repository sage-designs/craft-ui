'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Box, 
  Upload, 
  Download,
  RotateCcw,
  Move,
  RotateCw,
  Maximize,
  Play,
  Pause,
  Square,
  Eye,
  EyeOff,
  Settings,
  Layers,
  Zap,
  Sun,
  Palette
} from 'lucide-react';

import type { ArtifactEditorProps, Model3DConfig } from './types';

const DEFAULT_MODEL_CONFIG: Model3DConfig = {
  modelType: 'primitive',
  primitiveType: 'box',
  primitiveArgs: [1, 1, 1],
  position: { x: 0, y: 0, z: 0 },
  rotation: { x: 0, y: 0, z: 0 },
  scale: { x: 1, y: 1, z: 1 },
  animationSpeed: 1,
  animationLoop: true,
  castShadow: true,
  receiveShadow: true,
  frustumCulled: true,
  renderOrder: 0
};

const PRIMITIVE_TYPES = [
  { value: 'box', label: 'Box', description: 'Rectangular box primitive', args: ['width', 'height', 'depth'] },
  { value: 'sphere', label: 'Sphere', description: 'Spherical primitive', args: ['radius', 'widthSegments', 'heightSegments'] },
  { value: 'cylinder', label: 'Cylinder', description: 'Cylindrical primitive', args: ['radiusTop', 'radiusBottom', 'height', 'segments'] },
  { value: 'cone', label: 'Cone', description: 'Conical primitive', args: ['radius', 'height', 'segments'] },
  { value: 'plane', label: 'Plane', description: 'Flat plane primitive', args: ['width', 'height', 'widthSegments', 'heightSegments'] },
  { value: 'torus', label: 'Torus', description: 'Donut-shaped primitive', args: ['radius', 'tube', 'radialSegments', 'tubularSegments'] }
];

const MODEL_TYPES = [
  { value: 'primitive', label: 'Primitive', description: 'Built-in geometric shapes' },
  { value: 'gltf', label: 'GLTF', description: 'GLTF/GLB 3D model files' },
  { value: 'fbx', label: 'FBX', description: 'Autodesk FBX format' },
  { value: 'obj', label: 'OBJ', description: 'Wavefront OBJ format' },
  { value: 'dae', label: 'DAE', description: 'Collada DAE format' }
];

const PHYSICS_TYPES = [
  { value: 'static', label: 'Static', description: 'Fixed in place, not affected by physics' },
  { value: 'dynamic', label: 'Dynamic', description: 'Affected by physics forces' },
  { value: 'kinematic', label: 'Kinematic', description: 'Moves but not affected by forces' }
];

export function Model3DEditor({ value, onChange }: ArtifactEditorProps) {
  const config = (value as Model3DConfig) || DEFAULT_MODEL_CONFIG;
  const [showPreview, setShowPreview] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const updateConfig = useCallback((updates: Partial<Model3DConfig>) => {
    onChange({ ...config, ...updates });
  }, [config, onChange]);

  const resetTransform = () => {
    updateConfig({
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 }
    });
  };

  const updatePrimitiveArgs = (index: number, value: number) => {
    const newArgs = [...(config.primitiveArgs || [])];
    newArgs[index] = value;
    updateConfig({ primitiveArgs: newArgs });
  };

  const renderModelSettings = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Box className="h-4 w-4" />
          Model Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Model Type</Label>
          <Select
            value={config.modelType}
            onValueChange={(value) => updateConfig({ modelType: value as any })}
          >
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MODEL_TYPES.map(type => (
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

        {config.modelType === 'primitive' && (
          <>
            <div>
              <Label>Primitive Type</Label>
              <Select
                value={config.primitiveType}
                onValueChange={(value) => updateConfig({ primitiveType: value as any })}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIMITIVE_TYPES.map(type => (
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

            {config.primitiveType && (
              <div className="space-y-3">
                <Label>Primitive Parameters</Label>
                {PRIMITIVE_TYPES.find(t => t.value === config.primitiveType)?.args.map((argName, index) => (
                  <div key={argName} className="space-y-2">
                    <Label className="text-sm capitalize">{argName}</Label>
                    <div className="space-y-1">
                      <Slider
                        value={[config.primitiveArgs?.[index] || 1]}
                        onValueChange={([value]) => updatePrimitiveArgs(index, value)}
                        min={0.1}
                        max={argName.includes('segments') ? 64 : 10}
                        step={argName.includes('segments') ? 1 : 0.1}
                        className="w-full"
                      />
                      <div className="text-center text-xs text-muted-foreground">
                        {(config.primitiveArgs?.[index] || 1).toFixed(argName.includes('segments') ? 0 : 1)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {config.modelType !== 'primitive' && (
          <div>
            <Label>Model File</Label>
            <div className="mt-2 space-y-2">
              <Input
                value={config.modelUrl || ''}
                onChange={(e) => updateConfig({ modelUrl: e.target.value })}
                placeholder="Enter model URL or upload file..."
              />
              <Button variant="outline" className="w-full">
                <Upload className="h-4 w-4 mr-2" />
                Upload Model File
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderTransform = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Move className="h-4 w-4" />
            Transform
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={resetTransform}
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Position */}
        <div className="space-y-3">
          <Label className="flex items-center gap-2">
            <Move className="h-4 w-4" />
            Position
          </Label>
          {['x', 'y', 'z'].map(axis => (
            <div key={axis} className="space-y-2">
              <Label className="text-sm uppercase">{axis}</Label>
              <div className="space-y-1">
                <Slider
                  value={[config.position[axis as keyof typeof config.position]]}
                  onValueChange={([value]) => updateConfig({ 
                    position: { ...config.position, [axis]: value } 
                  })}
                  min={-50}
                  max={50}
                  step={0.1}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {config.position[axis as keyof typeof config.position].toFixed(1)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Rotation */}
        <div className="space-y-3">
          <Label className="flex items-center gap-2">
            <RotateCw className="h-4 w-4" />
            Rotation (degrees)
          </Label>
          {['x', 'y', 'z'].map(axis => (
            <div key={axis} className="space-y-2">
              <Label className="text-sm uppercase">{axis}</Label>
              <div className="space-y-1">
                <Slider
                  value={[config.rotation[axis as keyof typeof config.rotation]]}
                  onValueChange={([value]) => updateConfig({ 
                    rotation: { ...config.rotation, [axis]: value } 
                  })}
                  min={-180}
                  max={180}
                  step={1}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {config.rotation[axis as keyof typeof config.rotation].toFixed(0)}°
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Scale */}
        <div className="space-y-3">
          <Label className="flex items-center gap-2">
            <Maximize className="h-4 w-4" />
            Scale
          </Label>
          {['x', 'y', 'z'].map(axis => (
            <div key={axis} className="space-y-2">
              <Label className="text-sm uppercase">{axis}</Label>
              <div className="space-y-1">
                <Slider
                  value={[config.scale[axis as keyof typeof config.scale]]}
                  onValueChange={([value]) => updateConfig({ 
                    scale: { ...config.scale, [axis]: value } 
                  })}
                  min={0.1}
                  max={5}
                  step={0.1}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {config.scale[axis as keyof typeof config.scale].toFixed(1)}x
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  const renderAnimation = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Play className="h-4 w-4" />
            Animation
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAnimating(!isAnimating)}
          >
            {isAnimating ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {config.animations && config.animations.length > 0 && (
          <div>
            <Label>Active Animation</Label>
            <Select
              value={config.activeAnimation || ''}
              onValueChange={(value) => updateConfig({ activeAnimation: value })}
            >
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Select animation..." />
              </SelectTrigger>
              <SelectContent>
                {config.animations.map(animation => (
                  <SelectItem key={animation} value={animation}>
                    {animation}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div>
          <Label>Animation Speed</Label>
          <div className="space-y-2 mt-2">
            <Slider
              value={[config.animationSpeed]}
              onValueChange={([value]) => updateConfig({ animationSpeed: value })}
              min={0.1}
              max={3}
              step={0.1}
              className="w-full"
            />
            <div className="text-center text-xs text-muted-foreground">
              {config.animationSpeed.toFixed(1)}x
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="animationLoop"
            checked={config.animationLoop}
            onChange={(e) => updateConfig({ animationLoop: e.target.checked })}
            className="rounded"
          />
          <Label htmlFor="animationLoop">Loop Animation</Label>
        </div>

        {!config.animations?.length && (
          <div className="text-center py-4 text-muted-foreground">
            <Play className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No animations available</p>
            <p className="text-xs">Load a model with animations to see options</p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderPhysics = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-4 w-4" />
          Physics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="enablePhysics"
            checked={!!config.physics}
            onChange={(e) => {
              if (e.target.checked) {
                updateConfig({
                  physics: {
                    type: 'dynamic',
                    mass: 1,
                    friction: 0.5,
                    restitution: 0.3
                  }
                });
              } else {
                updateConfig({ physics: undefined });
              }
            }}
            className="rounded"
          />
          <Label htmlFor="enablePhysics">Enable Physics</Label>
        </div>

        {config.physics && (
          <div className="space-y-4">
            <div>
              <Label>Body Type</Label>
              <Select
                value={config.physics.type}
                onValueChange={(value) => updateConfig({
                  physics: { ...config.physics!, type: value as any }
                })}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PHYSICS_TYPES.map(type => (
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
              <Label>Mass</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.physics.mass]}
                  onValueChange={([value]) => updateConfig({
                    physics: { ...config.physics!, mass: value }
                  })}
                  min={0.1}
                  max={10}
                  step={0.1}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {config.physics.mass.toFixed(1)} kg
                </div>
              </div>
            </div>

            <div>
              <Label>Friction</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.physics.friction]}
                  onValueChange={([value]) => updateConfig({
                    physics: { ...config.physics!, friction: value }
                  })}
                  min={0}
                  max={1}
                  step={0.1}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {config.physics.friction.toFixed(1)}
                </div>
              </div>
            </div>

            <div>
              <Label>Restitution (Bounciness)</Label>
              <div className="space-y-2 mt-2">
                <Slider
                  value={[config.physics.restitution]}
                  onValueChange={([value]) => updateConfig({
                    physics: { ...config.physics!, restitution: value }
                  })}
                  min={0}
                  max={1}
                  step={0.1}
                  className="w-full"
                />
                <div className="text-center text-xs text-muted-foreground">
                  {config.physics.restitution.toFixed(1)}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderRendering = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sun className="h-4 w-4" />
          Rendering
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="castShadow"
              checked={config.castShadow}
              onChange={(e) => updateConfig({ castShadow: e.target.checked })}
              className="rounded"
            />
            <Label htmlFor="castShadow">Cast Shadow</Label>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="receiveShadow"
              checked={config.receiveShadow}
              onChange={(e) => updateConfig({ receiveShadow: e.target.checked })}
              className="rounded"
            />
            <Label htmlFor="receiveShadow">Receive Shadow</Label>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="frustumCulled"
              checked={config.frustumCulled}
              onChange={(e) => updateConfig({ frustumCulled: e.target.checked })}
              className="rounded"
            />
            <Label htmlFor="frustumCulled">Frustum Culling</Label>
          </div>
        </div>

        <div>
          <Label>Render Order</Label>
          <Input
            type="number"
            value={config.renderOrder}
            onChange={(e) => updateConfig({ renderOrder: Number(e.target.value) })}
            min={-100}
            max={100}
            className="mt-2"
          />
        </div>

        {config.materialOverride && (
          <div>
            <Label>Material Override</Label>
            <Button variant="outline" className="w-full mt-2">
              <Palette className="h-4 w-4 mr-2" />
              Edit Material
            </Button>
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
            3D Preview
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
          <div className="aspect-square bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg border overflow-hidden">
            <canvas
              ref={canvasRef}
              width={512}
              height={512}
              className="w-full h-full"
            />
          </div>
          <div className="mt-4 text-center">
            <p className="text-sm text-muted-foreground mb-2">
              {config.modelType === 'primitive' ? config.primitiveType : config.modelType} model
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
              <Box className="h-6 w-6" />
              3D Model Editor
            </h2>
            <p className="text-muted-foreground">Configure 3D models, primitives, and their properties</p>
          </div>
          <Badge variant="secondary">
            {config.modelType} • {config.primitiveType || 'custom'}
          </Badge>
        </div>

        <Tabs defaultValue="model" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="model">Model</TabsTrigger>
            <TabsTrigger value="transform">Transform</TabsTrigger>
            <TabsTrigger value="animation">Animation</TabsTrigger>
            <TabsTrigger value="physics">Physics</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>
          
          <TabsContent value="model" className="space-y-4">
            {renderModelSettings()}
          </TabsContent>
          
          <TabsContent value="transform" className="space-y-4">
            {renderTransform()}
          </TabsContent>
          
          <TabsContent value="animation" className="space-y-4">
            {renderAnimation()}
          </TabsContent>
          
          <TabsContent value="physics" className="space-y-4">
            {renderPhysics()}
            {renderRendering()}
          </TabsContent>
          
          <TabsContent value="preview" className="space-y-4">
            {renderPreview()}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}