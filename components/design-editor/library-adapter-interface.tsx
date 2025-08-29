'use client';

import React from 'react';
import { CheckIcon, SettingsIcon, InfoIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useDesignEditorStore } from '@/lib/stores/design-editor-store';
import { getSupportedLibraries, getAdapter } from '@/lib/adapters/adapter-registry';
import type { StyleLibrary } from '@/lib/stores/design-editor-store';

interface LibraryAdapterInterfaceProps {
  className?: string;
}

const libraryInfo: Record<StyleLibrary, {
  name: string;
  description: string;
  icon: string;
  website: string;
  features: string[];
}> = {
  tailwind: {
    name: 'Tailwind CSS',
    description: 'A utility-first CSS framework for rapidly building custom user interfaces.',
    icon: '🎨',
    website: 'https://tailwindcss.com',
    features: ['Utility Classes', 'Responsive Design', 'Dark Mode', 'JIT Compiler'],
  },
  pixijs: {
    name: 'PixiJS',
    description: 'A 2D WebGL renderer with canvas fallback for creating interactive graphics.',
    icon: '🎮',
    website: 'https://pixijs.com',
    features: ['WebGL Rendering', 'Sprites', 'Filters', 'Animation'],
  },
  css: {
    name: 'CSS',
    description: 'Standard Cascading Style Sheets for styling web documents.',
    icon: '📝',
    website: 'https://developer.mozilla.org/en-US/docs/Web/CSS',
    features: ['Standard Properties', 'Flexbox', 'Grid', 'Animations'],
  },
  'styled-components': {
    name: 'Styled Components',
    description: 'CSS-in-JS library for styling React components with tagged template literals.',
    icon: '💅',
    website: 'https://styled-components.com',
    features: ['CSS-in-JS', 'Theming', 'Dynamic Styling', 'Server Rendering'],
  },
  r3f: {
    name: 'React Three Fiber',
    description: 'A React renderer for Three.js that brings declarative, reusable 3D graphics to React.',
    icon: '🌐',
    website: 'https://docs.pmnd.rs/react-three-fiber',
    features: ['3D Graphics', 'WebGL', 'Declarative API', 'React Integration'],
  },
  drei: {
    name: 'Drei',
    description: 'A collection of useful helpers and abstractions for React Three Fiber.',
    icon: '🛠️',
    website: 'https://github.com/pmndrs/drei',
    features: ['3D Helpers', 'Controls', 'Loaders', 'Effects', 'Staging'],
  },
};

export function LibraryAdapterInterface({ className }: LibraryAdapterInterfaceProps) {
  const {
    activeLibrary,
    libraryConfigs,
    setActiveLibrary,
    updateLibraryConfig,
  } = useDesignEditorStore();

  const supportedLibraries = getSupportedLibraries();
  const currentAdapter = getAdapter(activeLibrary);
  const currentConfig = libraryConfigs[activeLibrary] || {};

  const handleLibraryChange = (library: string) => {
    setActiveLibrary(library as StyleLibrary);
  };

  const handleConfigChange = (key: string, value: any) => {
    updateLibraryConfig(activeLibrary, { [key]: value });
  };

  const renderLibraryConfig = () => {
    switch (activeLibrary) {
      case 'tailwind':
        return (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Prefix</label>
              <Input
                value={currentConfig.prefix || ''}
                onChange={(e) => handleConfigChange('prefix', e.target.value)}
                placeholder="e.g., tw-"
                className="mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Add a prefix to all Tailwind classes
              </p>
            </div>
            <div>
              <label className="text-sm font-medium">Important</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="checkbox"
                  checked={currentConfig.important || false}
                  onChange={(e) => handleConfigChange('important', e.target.checked)}
                  className="h-4 w-4"
                />
                <span className="text-sm">Make all utilities important</span>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Dark Mode</label>
              <Select
                value={currentConfig.darkMode || 'class'}
                onValueChange={(value) => handleConfigChange('darkMode', value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="class">Class</SelectItem>
                  <SelectItem value="media">Media Query</SelectItem>
                  <SelectItem value="false">Disabled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 'pixijs':
        return (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Renderer</label>
              <Select
                value={currentConfig.renderer || 'webgl'}
                onValueChange={(value) => handleConfigChange('renderer', value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="webgl">WebGL</SelectItem>
                  <SelectItem value="canvas">Canvas</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Antialias</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="checkbox"
                  checked={currentConfig.antialias || false}
                  onChange={(e) => handleConfigChange('antialias', e.target.checked)}
                  className="h-4 w-4"
                />
                <span className="text-sm">Enable antialiasing</span>
              </div>
            </div>
          </div>
        );

      case 'css':
        return (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Autoprefixer</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="checkbox"
                  checked={currentConfig.autoprefixer || false}
                  onChange={(e) => handleConfigChange('autoprefixer', e.target.checked)}
                  className="h-4 w-4"
                />
                <span className="text-sm">Automatically add vendor prefixes</span>
              </div>
            </div>
          </div>
        );

      case 'styled-components':
        return (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Theme</label>
              <textarea
                value={JSON.stringify(currentConfig.theme || {}, null, 2)}
                onChange={(e) => {
                  try {
                    const theme = JSON.parse(e.target.value);
                    handleConfigChange('theme', theme);
                  } catch {
                    // Invalid JSON, ignore
                  }
                }}
                className="mt-1 w-full h-32 p-2 text-xs font-mono border rounded resize-none"
                placeholder="Enter theme object as JSON"
              />
            </div>
          </div>
        );

      case 'r3f':
        return (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Camera Type</label>
              <Select
                value={currentConfig.camera || 'perspective'}
                onValueChange={(value) => handleConfigChange('camera', value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="perspective">Perspective</SelectItem>
                  <SelectItem value="orthographic">Orthographic</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Shadows</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="checkbox"
                  checked={currentConfig.shadows || false}
                  onChange={(e) => handleConfigChange('shadows', e.target.checked)}
                  className="h-4 w-4"
                />
                <span className="text-sm">Enable shadows</span>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Tone Mapping</label>
              <Select
                value={currentConfig.toneMapping || 'ACESFilmic'}
                onValueChange={(value) => handleConfigChange('toneMapping', value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="None">None</SelectItem>
                  <SelectItem value="Linear">Linear</SelectItem>
                  <SelectItem value="Reinhard">Reinhard</SelectItem>
                  <SelectItem value="Cineon">Cineon</SelectItem>
                  <SelectItem value="ACESFilmic">ACES Filmic</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Color Space</label>
              <Select
                value={currentConfig.colorSpace || 'srgb'}
                onValueChange={(value) => handleConfigChange('colorSpace', value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="srgb">sRGB</SelectItem>
                  <SelectItem value="linear">Linear</SelectItem>
                  <SelectItem value="rec2020">Rec2020</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 'drei':
        return (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Performance Monitoring</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="checkbox"
                  checked={currentConfig.performance || false}
                  onChange={(e) => handleConfigChange('performance', e.target.checked)}
                  className="h-4 w-4"
                />
                <span className="text-sm">Enable performance monitoring</span>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Preload Assets</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="checkbox"
                  checked={currentConfig.preload || false}
                  onChange={(e) => handleConfigChange('preload', e.target.checked)}
                  className="h-4 w-4"
                />
                <span className="text-sm">Preload common assets</span>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Environment Preset</label>
              <Select
                value={currentConfig.environmentPreset || 'sunset'}
                onValueChange={(value) => handleConfigChange('environmentPreset', value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sunset">Sunset</SelectItem>
                  <SelectItem value="dawn">Dawn</SelectItem>
                  <SelectItem value="night">Night</SelectItem>
                  <SelectItem value="warehouse">Warehouse</SelectItem>
                  <SelectItem value="forest">Forest</SelectItem>
                  <SelectItem value="apartment">Apartment</SelectItem>
                  <SelectItem value="studio">Studio</SelectItem>
                  <SelectItem value="city">City</SelectItem>
                  <SelectItem value="park">Park</SelectItem>
                  <SelectItem value="lobby">Lobby</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Debug Mode</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="checkbox"
                  checked={currentConfig.debug || false}
                  onChange={(e) => handleConfigChange('debug', e.target.checked)}
                  className="h-4 w-4"
                />
                <span className="text-sm">Show debug helpers</span>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-8 text-muted-foreground">
            <div className="text-4xl mb-2">⚙️</div>
            <p>No configuration options available</p>
          </div>
        );
    }
  };

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Header */}
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">Library Adapter</h2>
        <p className="text-sm text-muted-foreground">
          Switch between different styling libraries
        </p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Library Selection */}
          <div>
            <label className="text-sm font-medium mb-2 block">Active Library</label>
            <Select value={activeLibrary} onValueChange={handleLibraryChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {supportedLibraries.map((library) => (
                  <SelectItem key={library} value={library}>
                    <div className="flex items-center gap-2">
                      <span>{libraryInfo[library]?.icon}</span>
                      <span>{libraryInfo[library]?.name || library}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Library Information */}
          <div className="p-4 border rounded-lg bg-muted/20">
            <div className="flex items-start gap-3">
              <span className="text-2xl">{libraryInfo[activeLibrary]?.icon}</span>
              <div className="flex-1">
                <h3 className="font-semibold">{libraryInfo[activeLibrary]?.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {libraryInfo[activeLibrary]?.description}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(libraryInfo[activeLibrary]?.website, '_blank')}
                    className="flex items-center gap-2"
                  >
                    <InfoIcon className="h-3 w-3" />
                    Documentation
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Features */}
            <div className="mt-4">
              <h4 className="text-sm font-medium mb-2">Features</h4>
              <div className="flex flex-wrap gap-2">
                {libraryInfo[activeLibrary]?.features.map((feature) => (
                  <span
                    key={feature}
                    className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded flex items-center gap-1"
                  >
                    <CheckIcon className="h-2 w-2" />
                    {feature}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Library Configuration */}
          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <SettingsIcon className="h-4 w-4" />
              Configuration
            </h3>
            <div className="p-4 border rounded-lg">
              {renderLibraryConfig()}
            </div>
          </div>

          {/* Adapter Status */}
          <div className="p-4 border rounded-lg">
            <h3 className="text-sm font-semibold mb-2">Adapter Status</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Adapter Loaded</span>
                <span className={`text-xs px-2 py-1 rounded ${
                  currentAdapter ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {currentAdapter ? 'Yes' : 'No'}
                </span>
              </div>
              {currentAdapter && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Properties Available</span>
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
                      {Object.keys(currentAdapter.getProperties()).length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Utility Classes</span>
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
                      {currentAdapter.getUtilityClasses?.()?.length || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Built-in Presets</span>
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
                      {currentAdapter.getPresets?.()?.length || 0}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}