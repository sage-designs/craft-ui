'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Sparkles, 
  Palette, 
  Library,
  Settings,
  Eye,
  Code2
} from 'lucide-react';

import { ArtifactLibrary } from './artifact-library';
import { ArtifactEditor } from './artifact-editor';
import { ParticleSystemEditor } from './particle-system-editor';
import { GradientEditor } from './gradient-editor';
import type { Artifact, ArtifactType, ParticleSystemConfig, GradientConfig } from './types';

export function ArtifactEditorExample() {
  const [activeTab, setActiveTab] = useState<'library' | 'particle' | 'gradient' | 'custom'>('library');
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);

  // Sample particle system configuration
  const [particleConfig, setParticleConfig] = useState<ParticleSystemConfig>({
    emissionRate: 50,
    maxParticles: 1000,
    lifetime: { min: 1, max: 3 },
    position: { x: 0, y: 0, z: 0 },
    positionVariance: { x: 10, y: 10, z: 10 },
    velocity: { x: 0, y: 100, z: 0 },
    velocityVariance: { x: 50, y: 20, z: 50 },
    startColor: '#ff4500',
    endColor: '#ff0000',
    startSize: 10,
    endSize: 0,
    startAlpha: 1,
    endAlpha: 0,
    gravity: { x: 0, y: -98, z: 0 },
    friction: 0.98,
    texture: '',
    blendMode: 'add',
    rotationSpeed: 45,
    rotationVariance: 90,
  });

  // Sample gradient configuration
  const [gradientConfig, setGradientConfig] = useState<GradientConfig>({
    type: 'linear',
    colors: [
      { color: '#ff0000', position: 0, alpha: 1 },
      { color: '#00ff00', position: 0.5, alpha: 1 },
      { color: '#0000ff', position: 1, alpha: 1 }
    ],
    angle: 45,
    centerX: 0.5,
    centerY: 0.5,
    interpolation: 'linear',
    repeat: 'none'
  });

  const handleCreateArtifact = (type: ArtifactType) => {
    const newArtifact: Artifact = {
      metadata: {
        id: `artifact_${Date.now()}`,
        name: `New ${type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}`,
        type,
        description: `A new ${type.replace('-', ' ')} artifact`,
        tags: [type],
        createdAt: new Date(),
        updatedAt: new Date(),
        version: '1.0.0'
      },
      config: {} as any
    };

    setArtifacts(prev => [...prev, newArtifact]);
  };

  const handleEditArtifact = (artifact: Artifact) => {
    setArtifacts(prev => prev.map(a => a.metadata.id === artifact.metadata.id ? artifact : a));
  };

  const handleDeleteArtifact = (artifactId: string) => {
    setArtifacts(prev => prev.filter(a => a.metadata.id !== artifactId));
  };

  const handleDuplicateArtifact = (artifact: Artifact) => {
    const duplicated: Artifact = {
      ...artifact,
      metadata: {
        ...artifact.metadata,
        id: `artifact_${Date.now()}`,
        name: `${artifact.metadata.name} (Copy)`,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    };

    setArtifacts(prev => [...prev, duplicated]);
  };

  const handleExportArtifact = (artifact: Artifact) => {
    const dataStr = JSON.stringify(artifact, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${artifact.metadata.name.replace(/\s+/g, '_')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Artifact Editor System</h1>
            <p className="text-muted-foreground">
              Create and manage specialized GUI-based editors for particles, gradients, models, and more
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="flex items-center gap-1">
              <Library className="h-3 w-3" />
              {artifacts.length} artifacts
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Settings className="h-3 w-3" />
              12 editor types
            </Badge>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="h-full flex flex-col">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="library" className="flex items-center gap-2">
              <Library className="h-4 w-4" />
              Library
            </TabsTrigger>
            <TabsTrigger value="particle" className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Particle System
            </TabsTrigger>
            <TabsTrigger value="gradient" className="flex items-center gap-2">
              <Palette className="h-4 w-4" />
              Gradient
            </TabsTrigger>
            <TabsTrigger value="custom" className="flex items-center gap-2">
              <Code2 className="h-4 w-4" />
              Custom Editor
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="library" className="flex-1 overflow-hidden mt-0">
            <ArtifactLibrary
              artifacts={artifacts}
              onCreateArtifact={handleCreateArtifact}
              onEditArtifact={handleEditArtifact}
              onDeleteArtifact={handleDeleteArtifact}
              onDuplicateArtifact={handleDuplicateArtifact}
              onExportArtifact={handleExportArtifact}
            />
          </TabsContent>
          
          <TabsContent value="particle" className="flex-1 overflow-hidden mt-0">
            <div className="h-full border rounded-lg">
              <ParticleSystemEditor
                artifactId="demo_particle"
                artifactType="particle-system"
                value={particleConfig}
                onChange={setParticleConfig}
              />
            </div>
          </TabsContent>
          
          <TabsContent value="gradient" className="flex-1 overflow-hidden mt-0">
            <div className="h-full border rounded-lg">
              <GradientEditor
                artifactId="demo_gradient"
                artifactType="gradient"
                value={gradientConfig}
                onChange={setGradientConfig}
              />
            </div>
          </TabsContent>
          
          <TabsContent value="custom" className="flex-1 overflow-auto p-4">
            <div className="max-w-4xl mx-auto space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Code2 className="h-5 w-5" />
                    Custom Artifact Editor
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ArtifactEditor
                    artifact={{
                      metadata: {
                        id: 'custom_demo',
                        name: 'Custom Demo Artifact',
                        type: 'particle-system',
                        description: 'A demonstration of the full artifact editor interface',
                        tags: ['demo', 'example', 'custom'],
                        createdAt: new Date(),
                        updatedAt: new Date(),
                        version: '1.0.0'
                      },
                      config: particleConfig
                    }}
                    onSave={(artifact) => {
                      console.log('Saved artifact:', artifact);
                      setParticleConfig(artifact.config as ParticleSystemConfig);
                    }}
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Footer */}
      <div className="border-t p-4 bg-muted/50">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            <span>✨ Specialized GUI editors for complex artifacts</span>
            <span>🎨 Real-time preview and code generation</span>
            <span>📚 Artifact library management</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            <span>Live preview enabled</span>
          </div>
        </div>
      </div>
    </div>
  );
}