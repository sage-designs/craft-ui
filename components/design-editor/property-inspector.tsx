'use client';

import React, { useState } from 'react';
import { 
  EyeIcon, 
  EyeOffIcon, 
  CodeIcon, 
  CopyIcon, 
  RefreshCwIcon,
  SearchIcon,
  FilterIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDesignEditorStore } from '@/lib/stores/design-editor-store';
import { getAdapter } from '@/lib/adapters/adapter-registry';
import type { PropertyCategory } from '@/lib/stores/design-editor-store';

interface PropertyInspectorProps {
  className?: string;
}

export function PropertyInspector({ className }: PropertyInspectorProps) {
  const {
    activeLibrary,
    selectedElement,
    properties,
    previewMode,
    togglePreviewMode,
  } = useDesignEditorStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<PropertyCategory | 'all'>('all');
  const [showOnlyModified, setShowOnlyModified] = useState(false);
  const [viewMode, setViewMode] = useState<'properties' | 'css' | 'output'>('properties');

  const adapter = getAdapter(activeLibrary);

  // Filter properties based on search and filters
  const filteredProperties = React.useMemo(() => {
    let filtered = Object.entries(properties);

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(([key, property]) =>
        property.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        key.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.cssProperty?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (filterCategory !== 'all') {
      filtered = filtered.filter(([, property]) => property.category === filterCategory);
    }

    // Modified only filter
    if (showOnlyModified) {
      filtered = filtered.filter(([, property]) => property.value !== property.defaultValue);
    }

    return filtered;
  }, [properties, searchTerm, filterCategory, showOnlyModified]);

  // Generate output based on current library
  const generateOutput = () => {
    if (!adapter) return '';

    switch (viewMode) {
      case 'css':
        return adapter.generateCSS(properties);
      case 'output':
        return adapter.generateStyles(properties);
      default:
        return '';
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      // Could add a toast notification here
    });
  };

  const refreshPreview = () => {
    // Force re-render of preview
    window.dispatchEvent(new CustomEvent('design-editor-refresh'));
  };

  if (!selectedElement) {
    return (
      <div className={`flex items-center justify-center p-8 text-muted-foreground ${className}`}>
        <div className="text-center">
          <div className="text-4xl mb-2">🔍</div>
          <p>Select an element to inspect its properties</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div>
          <h2 className="text-lg font-semibold">Property Inspector</h2>
          <p className="text-sm text-muted-foreground">
            Detailed inspection and real-time preview
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={refreshPreview}
            className="flex items-center gap-2"
          >
            <RefreshCwIcon className="h-4 w-4" />
            Refresh
          </Button>
          <Button
            variant={previewMode ? "default" : "outline"}
            size="sm"
            onClick={togglePreviewMode}
            className="flex items-center gap-2"
          >
            {previewMode ? <EyeIcon className="h-4 w-4" /> : <EyeOffIcon className="h-4 w-4" />}
            Preview
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 border-b space-y-3">
        {/* Search */}
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search properties..."
            className="pl-10"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <Select
            value={filterCategory}
            onValueChange={(value) => setFilterCategory(value as PropertyCategory | 'all')}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="layout">Layout</SelectItem>
              <SelectItem value="typography">Typography</SelectItem>
              <SelectItem value="colors">Colors</SelectItem>
              <SelectItem value="spacing">Spacing</SelectItem>
              <SelectItem value="borders">Borders</SelectItem>
              <SelectItem value="effects">Effects</SelectItem>
              <SelectItem value="transforms">Transforms</SelectItem>
              <SelectItem value="animations">Animations</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant={showOnlyModified ? "default" : "outline"}
            size="sm"
            onClick={() => setShowOnlyModified(!showOnlyModified)}
            className="flex items-center gap-2"
          >
            <FilterIcon className="h-4 w-4" />
            Modified Only
          </Button>
        </div>

        {/* View Mode */}
        <div className="flex items-center gap-1 p-1 bg-muted rounded-lg">
          <Button
            variant={viewMode === 'properties' ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode('properties')}
            className="flex-1"
          >
            Properties
          </Button>
          <Button
            variant={viewMode === 'css' ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode('css')}
            className="flex-1"
          >
            CSS
          </Button>
          <Button
            variant={viewMode === 'output' ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode('output')}
            className="flex-1"
          >
            Output
          </Button>
        </div>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        <div className="p-4">
          {viewMode === 'properties' ? (
            <div className="space-y-4">
              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 p-3 bg-muted/20 rounded-lg">
                <div className="text-center">
                  <div className="text-lg font-semibold">{Object.keys(properties).length}</div>
                  <div className="text-xs text-muted-foreground">Total</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-blue-600">
                    {Object.values(properties).filter(p => p.value !== p.defaultValue).length}
                  </div>
                  <div className="text-xs text-muted-foreground">Modified</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-green-600">
                    {filteredProperties.length}
                  </div>
                  <div className="text-xs text-muted-foreground">Filtered</div>
                </div>
              </div>

              {/* Properties List */}
              <div className="space-y-3">
                {filteredProperties.map(([key, property]) => {
                  const isModified = property.value !== property.defaultValue;
                  
                  return (
                    <div
                      key={key}
                      className={`p-3 border rounded-lg ${
                        isModified ? 'border-blue-200 bg-blue-50/50' : 'border-border'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{property.name}</h4>
                            {isModified && (
                              <span className="h-2 w-2 bg-blue-500 rounded-full" />
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground mt-1">
                            <div>ID: {key}</div>
                            <div>Type: {property.type}</div>
                            <div>Category: {property.category}</div>
                            {property.cssProperty && (
                              <div>CSS: {property.cssProperty}</div>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono text-sm">
                            {typeof property.value === 'object' 
                              ? JSON.stringify(property.value)
                              : String(property.value)
                            }
                            {property.unit && property.unit}
                          </div>
                          {isModified && (
                            <div className="text-xs text-muted-foreground mt-1">
                              Default: {String(property.defaultValue)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {filteredProperties.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <div className="text-4xl mb-2">🔍</div>
                    <p>No properties match your filters</p>
                    <p className="text-sm">Try adjusting your search or filters</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Output Header */}
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">
                  {viewMode === 'css' ? 'Generated CSS' : `${activeLibrary} Output`}
                </h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(generateOutput())}
                  className="flex items-center gap-2"
                >
                  <CopyIcon className="h-4 w-4" />
                  Copy
                </Button>
              </div>

              {/* Output Content */}
              <div className="relative">
                <pre className="p-4 bg-muted rounded-lg text-sm font-mono overflow-x-auto whitespace-pre-wrap">
                  {generateOutput() || 'No output generated'}
                </pre>
                {generateOutput() && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(generateOutput())}
                    className="absolute top-2 right-2 opacity-0 hover:opacity-100 transition-opacity"
                  >
                    <CopyIcon className="h-3 w-3" />
                  </Button>
                )}
              </div>

              {/* Output Stats */}
              <div className="grid grid-cols-2 gap-4 p-3 bg-muted/20 rounded-lg">
                <div className="text-center">
                  <div className="text-lg font-semibold">
                    {generateOutput().split('\n').filter(line => line.trim()).length}
                  </div>
                  <div className="text-xs text-muted-foreground">Lines</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold">
                    {generateOutput().length}
                  </div>
                  <div className="text-xs text-muted-foreground">Characters</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}