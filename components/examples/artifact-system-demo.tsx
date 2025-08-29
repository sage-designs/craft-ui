'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArtifactLibrary, 
  ArtifactEditor,
  useArtifactStore,
  ArtifactService,
  createArtifact,
  generateCode,
  validateArtifact
} from '@/lib/artifact-system';
import type { Artifact, ArtifactType } from '@/lib/artifact-system';
import { 
  Sparkles, 
  Palette, 
  Code, 
  Download, 
  Play,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

export function ArtifactSystemDemo() {
  const [selectedArtifact, setSelectedArtifact] = useState<Artifact | null>(null);
  const [generatedCode, setGeneratedCode] = useState('');
  const [codeFormat, setCodeFormat] = useState('json');
  const [validationResult, setValidationResult] = useState<any>(null);

  const { 
    artifacts, 
    createDefaultArtifact, 
    saveArtifact,
    getFilteredArtifacts 
  } = useArtifactStore();

  const handleCreateArtifact = (type: ArtifactType) => {
    const artifact = createDefaultArtifact(type);
    setSelectedArtifact(artifact);
  };

  const handleSaveArtifact = async (artifact: Artifact) => {
    try {
      await saveArtifact(artifact);
      setSelectedArtifact(artifact);
      
      // Generate code and validate
      const code = generateCode(artifact, codeFormat);
      setGeneratedCode(code);
      
      const validation = validateArtifact(artifact);
      setValidationResult(validation);
    } catch (error) {
      console.error('Failed to save artifact:', error);
    }
  };

  const handleGenerateCode = (format: string) => {
    if (!selectedArtifact) return;
    
    setCodeFormat(format);
    const code = generateCode(selectedArtifact, format);
    setGeneratedCode(code);
  };

  const handleExportCode = () => {
    if (!generatedCode) return;
    
    const blob = new Blob([generatedCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `artifact-${codeFormat}.${codeFormat === 'json' ? 'json' : 'js'}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const demoArtifacts = [
    { type: 'particle-system', name: 'Fire Effect', icon: Sparkles },
    { type: 'gradient', name: 'Sunset Gradient', icon: Palette },
    { type: 'material', name: 'Metal Material', icon: Sparkles },
    { type: 'texture', name: 'Noise Texture', icon: Sparkles }
  ];

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Artifact System Demo</h1>
            <p className="text-muted-foreground">
              Production-ready visual design tool system
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant="secondary">
              {artifacts.length} Artifacts
            </Badge>
            {validationResult && (
              <Badge variant={validationResult.isValid ? "default" : "destructive"}>
                {validationResult.isValid ? (
                  <CheckCircle className="h-3 w-3 mr-1" />
                ) : (
                  <AlertTriangle className="h-3 w-3 mr-1" />
                )}
                {validationResult.isValid ? 'Valid' : `${validationResult.errors.length} Errors`}
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Library */}
        <div className="w-80 border-r flex flex-col">
          <div className="p-4 border-b">
            <h2 className="font-semibold mb-3">Quick Create</h2>
            <div className="grid grid-cols-2 gap-2">
              {demoArtifacts.map(({ type, name, icon: Icon }) => (
                <Button
                  key={type}
                  variant="outline"
                  size="sm"
                  onClick={() => handleCreateArtifact(type as ArtifactType)}
                  className="flex flex-col h-16 p-2"
                >
                  <Icon className="h-4 w-4 mb-1" />
                  <span className="text-xs">{name}</span>
                </Button>
              ))}
            </div>
          </div>
          
          <div className="flex-1 overflow-hidden">
            <ArtifactLibrary
              onEditArtifact={setSelectedArtifact}
              onCreateArtifact={handleCreateArtifact}
            />
          </div>
        </div>

        {/* Center Panel - Editor */}
        <div className="flex-1 flex flex-col">
          {selectedArtifact ? (
            <ArtifactEditor
              artifact={selectedArtifact}
              onSave={handleSaveArtifact}
              onCancel={() => setSelectedArtifact(null)}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <Card className="w-96">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5" />
                    Welcome to Artifact System
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-muted-foreground">
                      Create and edit visual artifacts with real-time preview and code generation.
                    </p>
                    
                    <div className="space-y-2">
                      <h4 className="font-medium">Features:</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Real-time visual preview</li>
                        <li>• Multi-format code export</li>
                        <li>• Validation and error checking</li>
                        <li>• Library management</li>
                        <li>• Import/Export capabilities</li>
                      </ul>
                    </div>
                    
                    <div className="pt-4">
                      <p className="text-sm text-muted-foreground mb-2">
                        Select an artifact from the library or create a new one to get started.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Right Panel - Code & Info */}
        <div className="w-96 border-l flex flex-col">
          <Tabs defaultValue="code" className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="code">
                <Code className="h-4 w-4 mr-2" />
                Code
              </TabsTrigger>
              <TabsTrigger value="info">
                <Sparkles className="h-4 w-4 mr-2" />
                Info
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="code" className="flex-1 flex flex-col p-4">
              {selectedArtifact ? (
                <div className="space-y-4 flex-1 flex flex-col">
                  <div>
                    <h3 className="font-medium mb-2">Export Format</h3>
                    <div className="flex flex-wrap gap-1">
                      {['json', 'threejs', 'css', 'svg'].map(format => (
                        <Button
                          key={format}
                          variant={codeFormat === format ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleGenerateCode(format)}
                        >
                          {format.toUpperCase()}
                        </Button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">Generated Code</h3>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleExportCode}
                        disabled={!generatedCode}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Export
                      </Button>
                    </div>
                    
                    <div className="flex-1 bg-gray-900 text-green-400 p-3 rounded font-mono text-xs overflow-auto">
                      <pre className="whitespace-pre-wrap">
                        {generatedCode || '// Select an artifact and format to generate code'}
                      </pre>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Code className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Select an artifact to view generated code</p>
                  </div>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="info" className="flex-1 p-4">
              {selectedArtifact ? (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium mb-2">Artifact Info</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Name:</span>
                        <span>{selectedArtifact.metadata.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Type:</span>
                        <Badge variant="secondary" className="text-xs">
                          {selectedArtifact.metadata.type}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Version:</span>
                        <span>{selectedArtifact.metadata.version}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Created:</span>
                        <span>{selectedArtifact.metadata.createdAt.toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  
                  {validationResult && (
                    <div>
                      <h3 className="font-medium mb-2">Validation</h3>
                      <div className={`p-3 rounded text-sm ${
                        validationResult.isValid 
                          ? 'bg-green-50 text-green-700 border border-green-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {validationResult.isValid ? (
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4" />
                            <span>Artifact is valid</span>
                          </div>
                        ) : (
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <AlertTriangle className="h-4 w-4" />
                              <span>Validation Errors:</span>
                            </div>
                            <ul className="list-disc list-inside space-y-1">
                              {validationResult.errors.map((error: string, index: number) => (
                                <li key={index}>{error}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <h3 className="font-medium mb-2">Statistics</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Total Artifacts:</span>
                        <span>{artifacts.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Config Properties:</span>
                        <span>{Object.keys(selectedArtifact.config).length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Code Length:</span>
                        <span>{generatedCode.length} chars</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Select an artifact to view details</p>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}