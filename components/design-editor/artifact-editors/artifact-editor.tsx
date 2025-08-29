'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Save, 
  X, 
  Eye, 
  Code, 
  Settings, 
  Download, 
  Upload,
  Copy,
  RotateCcw,
  Info,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

import { ParticleSystemEditor } from './particle-system-editor';
import { GradientEditor } from './gradient-editor';
import { Model3DEditor } from './model-3d-editor';
import { MaterialEditor } from './material-editor';
import { TextureEditor } from './texture-editor';
import { AnimationEditor } from './animation-editor';
import { FilterEffectEditor } from './filter-effect-editor';
import { LightingEditor } from './lighting-editor';
import { EnvironmentEditor } from './environment-editor';
import { SoundEditor } from './sound-editor';
import { PhysicsEditor } from './physics-editor';
import { ShaderEditor } from './shader-editor';

import { ArtifactService } from '@/lib/services/artifact-service';
import { useArtifactStore } from '@/lib/stores/artifact-store';
import type { Artifact, ArtifactEditorProps } from './types';

interface ArtifactEditorMainProps {
  artifact: Artifact;
  onSave?: (artifact: Artifact) => void;
  onCancel?: () => void;
  className?: string;
}

const CODE_FORMATS = {
  'particle-system': ['threejs', 'pixijs', 'babylonjs', 'json'],
  'gradient': ['css', 'svg', 'canvas', 'webgl', 'json'],
  '3d-model': ['threejs', 'babylonjs', 'json'],
  'material': ['threejs', 'babylonjs', 'json'],
  'shader': ['threejs', 'webgl', 'glsl'],
  'default': ['json']
};

export function ArtifactEditor({ artifact, onSave, onCancel, className }: ArtifactEditorMainProps) {
  const [currentArtifact, setCurrentArtifact] = useState<Artifact>(artifact);
  const [activeTab, setActiveTab] = useState<'editor' | 'preview' | 'code' | 'metadata'>('editor');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [selectedCodeFormat, setSelectedCodeFormat] = useState('json');
  const [generatedCode, setGeneratedCode] = useState('');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');

  const { saveArtifact, setError } = useArtifactStore();
  const artifactService = ArtifactService.getInstance();

  // Initialize code format based on artifact type
  useEffect(() => {
    const formats = CODE_FORMATS[currentArtifact.metadata.type as keyof typeof CODE_FORMATS] || CODE_FORMATS.default;
    setSelectedCodeFormat(formats[0]);
  }, [currentArtifact.metadata.type]);

  // Generate code when format or config changes
  useEffect(() => {
    try {
      const code = artifactService.generateCode(currentArtifact, selectedCodeFormat);
      setGeneratedCode(code);
    } catch (error) {
      console.error('Code generation failed:', error);
      setGeneratedCode('// Code generation failed');
    }
  }, [currentArtifact, selectedCodeFormat]);

  // Generate preview
  useEffect(() => {
    try {
      const preview = artifactService.generatePreview(currentArtifact);
      setPreviewUrl(preview);
    } catch (error) {
      console.error('Preview generation failed:', error);
      setPreviewUrl('');
    }
  }, [currentArtifact]);

  // Validate artifact
  const validateArtifact = useCallback(async () => {
    setIsValidating(true);
    try {
      const validation = artifactService.validateArtifact(currentArtifact);
      setValidationErrors(validation.errors);
    } catch (error) {
      console.error('Validation failed:', error);
      setValidationErrors(['Validation failed']);
    } finally {
      setIsValidating(false);
    }
  }, [currentArtifact]);

  // Run validation when artifact changes
  useEffect(() => {
    const timeoutId = setTimeout(validateArtifact, 500);
    return () => clearTimeout(timeoutId);
  }, [validateArtifact]);

  const updateArtifact = (updates: Partial<Artifact>) => {
    setCurrentArtifact(prev => ({ ...prev, ...updates }));
    setHasUnsavedChanges(true);
  };

  const updateConfig = (config: any) => {
    updateArtifact({ 
      config,
      metadata: {
        ...currentArtifact.metadata,
        updatedAt: new Date()
      }
    });
  };

  const updateMetadata = (metadata: Partial<typeof currentArtifact.metadata>) => {
    updateArtifact({
      metadata: {
        ...currentArtifact.metadata,
        ...metadata,
        updatedAt: new Date()
      }
    });
  };

  const handleSave = async () => {
    try {
      // Validate before saving
      const validation = artifactService.validateArtifact(currentArtifact);
      if (!validation.isValid) {
        setError(`Validation failed: ${validation.errors.join(', ')}`);
        return;
      }

      await saveArtifact(currentArtifact);
      onSave?.(currentArtifact);
      setHasUnsavedChanges(false);
    } catch (error) {
      console.error('Save failed:', error);
      setError(error instanceof Error ? error.message : 'Failed to save artifact');
    }
  };

  const handleReset = () => {
    setCurrentArtifact(artifact);
    setHasUnsavedChanges(false);
  };

  const handleExport = () => {
    try {
      const dataStr = JSON.stringify(currentArtifact, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${currentArtifact.metadata.name.replace(/\s+/g, '_')}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      setError('Failed to export artifact');
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
      // Could add a toast notification here
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  const renderSpecializedEditor = () => {
    const editorProps: ArtifactEditorProps = {
      artifactId: currentArtifact.metadata.id,
      artifactType: currentArtifact.metadata.type,
      value: currentArtifact.config,
      onChange: updateConfig,
      onReset: handleReset
    };

    switch (currentArtifact.metadata.type) {
      case 'particle-system':
        return <ParticleSystemEditor {...editorProps} />;
      case 'gradient':
        return <GradientEditor {...editorProps} />;
      case '3d-model':
        return <Model3DEditor {...editorProps} />;
      case 'material':
        return <MaterialEditor {...editorProps} />;
      case 'texture':
        return <TextureEditor {...editorProps} />;
      case 'animation':
        return <AnimationEditor {...editorProps} />;
      case 'filter-effect':
        return <FilterEffectEditor {...editorProps} />;
      case 'lighting':
        return <LightingEditor {...editorProps} />;
      case 'environment':
        return <EnvironmentEditor {...editorProps} />;
      case 'sound':
        return <SoundEditor {...editorProps} />;
      case 'physics':
        return <PhysicsEditor {...editorProps} />;
      case 'shader':
        return <ShaderEditor {...editorProps} />;
      default:
        return (
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">
              No editor available for {currentArtifact.metadata.type}
            </p>
          </div>
        );
    }
  };

  const renderPreview = () => (
    <div className="p-4 space-y-4">
      {/* Live Preview */}
      <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
        {previewUrl ? (
          currentArtifact.metadata.type === 'gradient' ? (
            <div 
              className="w-full h-full"
              style={{ background: previewUrl.replace('background: ', '') }}
            />
          ) : (
            <div 
              className="w-full h-full bg-center bg-cover"
              style={{ backgroundImage: `url(${previewUrl})` }}
            />
          )
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            <Eye className="h-8 w-8 mb-2" />
            <p>Preview not available</p>
          </div>
        )}
      </div>

      {/* Preview Controls */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Preview Size</Label>
          <Select defaultValue="medium">
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="small">Small</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="large">Large</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Artifact Info */}
      <div className="space-y-2 text-sm border-t pt-4">
        <div className="flex justify-between">
          <span>Type:</span>
          <span className="capitalize">{currentArtifact.metadata.type.replace('-', ' ')}</span>
        </div>
        <div className="flex justify-between">
          <span>Version:</span>
          <span>{currentArtifact.metadata.version}</span>
        </div>
        <div className="flex justify-between">
          <span>Last Modified:</span>
          <span>{currentArtifact.metadata.updatedAt.toLocaleDateString()}</span>
        </div>
        {currentArtifact.metadata.tags && currentArtifact.metadata.tags.length > 0 && (
          <div>
            <span>Tags:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {currentArtifact.metadata.tags.map((tag, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderCode = () => {
    const availableFormats = CODE_FORMATS[currentArtifact.metadata.type as keyof typeof CODE_FORMATS] || CODE_FORMATS.default;
    
    return (
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <Label>Export Format</Label>
          <Select value={selectedCodeFormat} onValueChange={setSelectedCodeFormat}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {availableFormats.map(format => (
                <SelectItem key={format} value={format}>
                  {format.toUpperCase()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-auto max-h-96 relative">
          <pre className="whitespace-pre-wrap">{generatedCode}</pre>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopyCode}
            className="absolute top-2 right-2 text-green-400 hover:text-green-300"
          >
            <Copy className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={handleCopyCode}>
            <Copy className="h-4 w-4 mr-2" />
            Copy Code
          </Button>
          <Button variant="outline" onClick={() => {
            const blob = new Blob([generatedCode], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${currentArtifact.metadata.name.replace(/\s+/g, '_')}.${selectedCodeFormat === 'json' ? 'json' : selectedCodeFormat === 'css' ? 'css' : 'js'}`;
            link.click();
            URL.revokeObjectURL(url);
          }}>
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
        </div>
      </div>
    );
  };

  const renderMetadata = () => (
    <div className="p-4 space-y-4">
      {/* Validation Status */}
      {validationErrors.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-1">
              <p className="font-medium">Validation Errors:</p>
              <ul className="list-disc list-inside text-sm">
                {validationErrors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {validationErrors.length === 0 && !isValidating && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            Artifact configuration is valid
          </AlertDescription>
        </Alert>
      )}

      <div>
        <Label>Name</Label>
        <Input
          value={currentArtifact.metadata.name}
          onChange={(e) => updateMetadata({ name: e.target.value })}
          className="mt-2"
        />
      </div>
      
      <div>
        <Label>Description</Label>
        <Textarea
          value={currentArtifact.metadata.description || ''}
          onChange={(e) => updateMetadata({ description: e.target.value })}
          className="mt-2"
          rows={3}
          placeholder="Describe your artifact..."
        />
      </div>
      
      <div>
        <Label>Tags</Label>
        <Input
          value={currentArtifact.metadata.tags?.join(', ') || ''}
          onChange={(e) => updateMetadata({ 
            tags: e.target.value.split(',').map(tag => tag.trim()).filter(Boolean)
          })}
          placeholder="tag1, tag2, tag3"
          className="mt-2"
        />
        <p className="text-xs text-muted-foreground mt-1">
          Separate tags with commas
        </p>
      </div>
      
      <div>
        <Label>Version</Label>
        <Input
          value={currentArtifact.metadata.version}
          onChange={(e) => updateMetadata({ version: e.target.value })}
          className="mt-2"
          placeholder="1.0.0"
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4 text-sm border-t pt-4">
        <div>
          <Label className="text-xs font-medium">Created</Label>
          <p className="text-muted-foreground">
            {currentArtifact.metadata.createdAt.toLocaleString()}
          </p>
        </div>
        <div>
          <Label className="text-xs font-medium">Modified</Label>
          <p className="text-muted-foreground">
            {currentArtifact.metadata.updatedAt.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="text-sm border-t pt-4">
        <Label className="text-xs font-medium">Artifact ID</Label>
        <p className="text-muted-foreground font-mono text-xs">
          {currentArtifact.metadata.id}
        </p>
      </div>
    </div>
  );

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold">{currentArtifact.metadata.name}</h2>
          <Badge variant="secondary" className="capitalize">
            {currentArtifact.metadata.type.replace('-', ' ')}
          </Badge>
          {hasUnsavedChanges && (
            <Badge variant="destructive">Unsaved</Badge>
          )}
          {validationErrors.length > 0 && (
            <Badge variant="destructive">
              <AlertTriangle className="h-3 w-3 mr-1" />
              {validationErrors.length} Error{validationErrors.length > 1 ? 's' : ''}
            </Badge>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4" />
          </Button>
          
          <Button variant="outline" size="sm" onClick={handleReset} disabled={!hasUnsavedChanges}>
            <RotateCcw className="h-4 w-4" />
          </Button>
          
          {onSave && (
            <Button 
              size="sm" 
              onClick={handleSave} 
              disabled={!hasUnsavedChanges || validationErrors.length > 0}
            >
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
          )}
          
          {onCancel && (
            <Button variant="outline" size="sm" onClick={onCancel}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="h-full flex flex-col">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="editor" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Editor
            </TabsTrigger>
            <TabsTrigger value="preview" className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Preview
            </TabsTrigger>
            <TabsTrigger value="code" className="flex items-center gap-2">
              <Code className="h-4 w-4" />
              Code
            </TabsTrigger>
            <TabsTrigger value="metadata" className="flex items-center gap-2">
              <Info className="h-4 w-4" />
              Metadata
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="editor" className="flex-1 overflow-hidden mt-0">
            {renderSpecializedEditor()}
          </TabsContent>
          
          <TabsContent value="preview" className="flex-1 overflow-auto mt-0">
            {renderPreview()}
          </TabsContent>
          
          <TabsContent value="code" className="flex-1 overflow-auto mt-0">
            {renderCode()}
          </TabsContent>
          
          <TabsContent value="metadata" className="flex-1 overflow-auto mt-0">
            {renderMetadata()}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}