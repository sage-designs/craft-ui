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
import { Textarea } from '@/components/ui/textarea';
import { 
  Code, 
  Play, 
  Square, 
  RotateCcw,
  Plus, 
  Trash2, 
  Copy,
  Download,
  Upload,
  Eye,
  EyeOff,
  Settings,
  Palette,
  Zap,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

import type { ArtifactEditorProps, ShaderConfig } from './types';

const DEFAULT_SHADER_CONFIG: ShaderConfig = {
  type: 'fragment',
  vertexShader: `attribute vec3 position;
attribute vec2 uv;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
  fragmentShader: `precision mediump float;

uniform float time;
uniform vec2 resolution;
uniform vec3 color;

varying vec2 vUv;

void main() {
  vec2 st = vUv;
  
  // Simple animated gradient
  float r = sin(time + st.x * 3.14159) * 0.5 + 0.5;
  float g = sin(time + st.y * 3.14159) * 0.5 + 0.5;
  float b = sin(time + (st.x + st.y) * 3.14159) * 0.5 + 0.5;
  
  gl_FragColor = vec4(r * color.r, g * color.g, b * color.b, 1.0);
}`,
  uniforms: {
    time: { type: 'float', value: 0.0 },
    resolution: { type: 'vec2', value: [512, 512] },
    color: { type: 'vec3', value: [1.0, 1.0, 1.0] }
  },
  attributes: {},
  defines: {},
  transparent: false,
  depthTest: true,
  depthWrite: true,
  blending: 'normal'
};

const SHADER_TYPES = [
  { value: 'vertex', label: 'Vertex Shader', description: 'Processes vertex data' },
  { value: 'fragment', label: 'Fragment Shader', description: 'Processes pixel colors' },
  { value: 'compute', label: 'Compute Shader', description: 'General purpose computation' }
];

const UNIFORM_TYPES = [
  { value: 'float', label: 'Float', description: 'Single floating point number' },
  { value: 'vec2', label: 'Vector2', description: 'Two component vector' },
  { value: 'vec3', label: 'Vector3', description: 'Three component vector' },
  { value: 'vec4', label: 'Vector4', description: 'Four component vector' },
  { value: 'int', label: 'Integer', description: 'Integer number' },
  { value: 'bool', label: 'Boolean', description: 'True/false value' },
  { value: 'sampler2D', label: 'Texture 2D', description: '2D texture sampler' },
  { value: 'samplerCube', label: 'Cube Map', description: 'Cube map texture' }
];

const BLENDING_MODES = [
  { value: 'normal', label: 'Normal' },
  { value: 'additive', label: 'Additive' },
  { value: 'subtractive', label: 'Subtractive' },
  { value: 'multiply', label: 'Multiply' }
];

const SHADER_TEMPLATES = {
  fragment: {
    basic: `precision mediump float;
uniform float time;
uniform vec2 resolution;
varying vec2 vUv;

void main() {
  gl_FragColor = vec4(vUv, 0.5, 1.0);
}`,
    noise: `precision mediump float;
uniform float time;
uniform vec2 resolution;
varying vec2 vUv;

float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
}

void main() {
  vec2 st = vUv * 10.0;
  float noise = random(st + time);
  gl_FragColor = vec4(vec3(noise), 1.0);
}`,
    wave: `precision mediump float;
uniform float time;
uniform vec2 resolution;
varying vec2 vUv;

void main() {
  vec2 st = vUv - 0.5;
  float d = length(st);
  float wave = sin(d * 20.0 - time * 5.0) * 0.5 + 0.5;
  gl_FragColor = vec4(vec3(wave), 1.0);
}`
  },
  vertex: {
    basic: `attribute vec3 position;
attribute vec2 uv;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    wave: `attribute vec3 position;
attribute vec2 uv;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float time;
varying vec2 vUv;

void main() {
  vUv = uv;
  vec3 pos = position;
  pos.z += sin(pos.x * 5.0 + time) * 0.1;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}`
  }
};

export function ShaderEditor({ value, onChange }: ArtifactEditorProps) {
  const config = (value as ShaderConfig) || DEFAULT_SHADER_CONFIG;
  const [selectedUniform, setSelectedUniform] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(true);
  const [compileErrors, setCompileErrors] = useState<string[]>([]);
  const [isCompiling, setIsCompiling] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const updateConfig = useCallback((updates: Partial<ShaderConfig>) => {
    onChange({ ...config, ...updates });
  }, [config, onChange]);

  const addUniform = () => {
    const name = `uniform${Object.keys(config.uniforms).length + 1}`;
    const newUniforms = {
      ...config.uniforms,
      [name]: { type: 'float', value: 0.0 }
    };
    updateConfig({ uniforms: newUniforms });
    setSelectedUniform(name);
  };

  const removeUniform = (name: string) => {
    const newUniforms = { ...config.uniforms };
    delete newUniforms[name];
    updateConfig({ uniforms: newUniforms });
    if (selectedUniform === name) {
      setSelectedUniform(null);
    }
  };

  const updateUniform = (name: string, updates: Partial<typeof config.uniforms[string]>) => {
    const newUniforms = {
      ...config.uniforms,
      [name]: { ...config.uniforms[name], ...updates }
    };
    updateConfig({ uniforms: newUniforms });
  };

  const loadTemplate = (template: string) => {
    const shaderCode = SHADER_TEMPLATES[config.type as keyof typeof SHADER_TEMPLATES]?.[template as keyof typeof SHADER_TEMPLATES.fragment];
    if (shaderCode) {
      if (config.type === 'fragment') {
        updateConfig({ fragmentShader: shaderCode });
      } else if (config.type === 'vertex') {
        updateConfig({ vertexShader: shaderCode });
      }
    }
  };

  const compileShader = async () => {
    setIsCompiling(true);
    setCompileErrors([]);
    
    // Simulate shader compilation
    setTimeout(() => {
      // In a real implementation, this would compile the shader and return errors
      const errors: string[] = [];
      
      // Simple validation
      if (config.type === 'fragment' && !config.fragmentShader?.includes('gl_FragColor')) {
        errors.push('Fragment shader must set gl_FragColor');
      }
      
      if (config.type === 'vertex' && !config.vertexShader?.includes('gl_Position')) {
        errors.push('Vertex shader must set gl_Position');
      }
      
      setCompileErrors(errors);
      setIsCompiling(false);
    }, 1000);
  };

  const renderShaderCode = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Code className="h-4 w-4" />
            {config.type === 'fragment' ? 'Fragment' : config.type === 'vertex' ? 'Vertex' : 'Compute'} Shader
          </span>
          <div className="flex items-center gap-2">
            <Select onValueChange={loadTemplate}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Template" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="noise">Noise</SelectItem>
                <SelectItem value="wave">Wave</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={compileShader}
              disabled={isCompiling}
            >
              {isCompiling ? <Zap className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              Compile
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {compileErrors.length > 0 && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2 text-red-700 font-medium mb-2">
              <AlertTriangle className="h-4 w-4" />
              Compilation Errors
            </div>
            {compileErrors.map((error, index) => (
              <div key={index} className="text-sm text-red-600">
                {error}
              </div>
            ))}
          </div>
        )}
        
        {compileErrors.length === 0 && !isCompiling && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 text-green-700 font-medium">
              <CheckCircle className="h-4 w-4" />
              Shader compiled successfully
            </div>
          </div>
        )}

        <div>
          <Label>Shader Code</Label>
          <Textarea
            value={config.type === 'fragment' ? config.fragmentShader : config.vertexShader}
            onChange={(e) => {
              if (config.type === 'fragment') {
                updateConfig({ fragmentShader: e.target.value });
              } else {
                updateConfig({ vertexShader: e.target.value });
              }
            }}
            className="mt-2 font-mono text-sm min-h-[400px]"
            placeholder={`Enter your ${config.type} shader code here...`}
          />
        </div>
      </CardContent>
    </Card>
  );

  const renderUniforms = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Uniforms
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={addUniform}
          >
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {Object.entries(config.uniforms).map(([name, uniform]) => (
          <div key={name} className="p-3 border rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Input
                  value={name}
                  onChange={(e) => {
                    const newName = e.target.value;
                    if (newName !== name) {
                      const newUniforms = { ...config.uniforms };
                      delete newUniforms[name];
                      newUniforms[newName] = uniform;
                      updateConfig({ uniforms: newUniforms });
                    }
                  }}
                  className="font-mono text-sm w-32"
                />
                <Badge variant="secondary">{uniform.type}</Badge>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeUniform(name)}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Type</Label>
                <Select
                  value={uniform.type}
                  onValueChange={(value) => updateUniform(name, { type: value as any })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {UNIFORM_TYPES.map(type => (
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
                <Label className="text-xs">Value</Label>
                {uniform.type === 'float' && (
                  <div className="space-y-1 mt-1">
                    <Slider
                      value={[Number(uniform.value)]}
                      onValueChange={([value]) => updateUniform(name, { value })}
                      min={uniform.min || -10}
                      max={uniform.max || 10}
                      step={uniform.step || 0.1}
                      className="w-full"
                    />
                    <div className="text-center text-xs text-muted-foreground">
                      {Number(uniform.value).toFixed(2)}
                    </div>
                  </div>
                )}
                {uniform.type === 'int' && (
                  <Input
                    type="number"
                    value={uniform.value}
                    onChange={(e) => updateUniform(name, { value: parseInt(e.target.value) })}
                    className="mt-1"
                  />
                )}
                {uniform.type === 'bool' && (
                  <div className="flex items-center space-x-2 mt-1">
                    <input
                      type="checkbox"
                      checked={uniform.value}
                      onChange={(e) => updateUniform(name, { value: e.target.checked })}
                      className="rounded"
                    />
                    <Label>{uniform.value ? 'True' : 'False'}</Label>
                  </div>
                )}
                {(uniform.type === 'vec2' || uniform.type === 'vec3' || uniform.type === 'vec4') && (
                  <div className="space-y-2 mt-1">
                    {Array.from({ length: uniform.type === 'vec2' ? 2 : uniform.type === 'vec3' ? 3 : 4 }).map((_, i) => (
                      <Input
                        key={i}
                        type="number"
                        value={Array.isArray(uniform.value) ? uniform.value[i] : 0}
                        onChange={(e) => {
                          const newValue = Array.isArray(uniform.value) ? [...uniform.value] : [0, 0, 0, 0];
                          newValue[i] = parseFloat(e.target.value);
                          updateUniform(name, { value: newValue });
                        }}
                        placeholder={`${['x', 'y', 'z', 'w'][i]}`}
                        className="text-xs"
                        step={0.1}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {Object.keys(config.uniforms).length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Settings className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No uniforms defined</p>
            <p className="text-xs">Add uniforms to pass data to your shader</p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderSettings = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-4 w-4" />
          Shader Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Shader Type</Label>
          <Select
            value={config.type}
            onValueChange={(value) => updateConfig({ type: value as any })}
          >
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SHADER_TYPES.map(type => (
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
          <Label>Blending Mode</Label>
          <Select
            value={config.blending}
            onValueChange={(value) => updateConfig({ blending: value as any })}
          >
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {BLENDING_MODES.map(mode => (
                <SelectItem key={mode.value} value={mode.value}>
                  {mode.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="transparent"
              checked={config.transparent}
              onChange={(e) => updateConfig({ transparent: e.target.checked })}
              className="rounded"
            />
            <Label htmlFor="transparent">Transparent</Label>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="depthTest"
              checked={config.depthTest}
              onChange={(e) => updateConfig({ depthTest: e.target.checked })}
              className="rounded"
            />
            <Label htmlFor="depthTest">Depth Test</Label>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="depthWrite"
              checked={config.depthWrite}
              onChange={(e) => updateConfig({ depthWrite: e.target.checked })}
              className="rounded"
            />
            <Label htmlFor="depthWrite">Depth Write</Label>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderPreview = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Preview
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
          <div className="aspect-square bg-black rounded-lg border overflow-hidden">
            <canvas
              ref={canvasRef}
              width={512}
              height={512}
              className="w-full h-full"
            />
          </div>
          <div className="mt-4 text-center">
            <p className="text-sm text-muted-foreground">
              Shader preview • {Object.keys(config.uniforms).length} uniforms
            </p>
            <div className="flex justify-center gap-2 mt-2">
              <Button variant="outline" size="sm" onClick={compileShader}>
                <Play className="h-4 w-4 mr-1" />
                Compile & Run
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-1" />
                Export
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
              <Code className="h-6 w-6" />
              Shader Editor
            </h2>
            <p className="text-muted-foreground">Create and edit GLSL shaders with live preview</p>
          </div>
          <Badge variant="secondary">
            {config.type} • {Object.keys(config.uniforms).length} uniforms
          </Badge>
        </div>

        <Tabs defaultValue="code" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="code">Code</TabsTrigger>
            <TabsTrigger value="uniforms">Uniforms</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>
          
          <TabsContent value="code" className="space-y-4">
            {renderShaderCode()}
          </TabsContent>
          
          <TabsContent value="uniforms" className="space-y-4">
            {renderUniforms()}
          </TabsContent>
          
          <TabsContent value="settings" className="space-y-4">
            {renderSettings()}
          </TabsContent>
          
          <TabsContent value="preview" className="space-y-4">
            {renderPreview()}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}