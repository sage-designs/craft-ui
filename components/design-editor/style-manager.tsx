'use client';

import React, { useState } from 'react';
import { 
  SaveIcon, 
  FolderOpenIcon, 
  DownloadIcon, 
  UploadIcon, 
  TrashIcon,
  PlusIcon,
  TagIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useDesignEditorStore } from '@/lib/stores/design-editor-store';
import { getAdapter } from '@/lib/adapters/adapter-registry';
import type { StylePreset } from '@/lib/stores/design-editor-store';

interface StyleManagerProps {
  className?: string;
}

export function StyleManager({ className }: StyleManagerProps) {
  const {
    activeLibrary,
    properties,
    presets,
    savePreset,
    loadPreset,
    deletePreset,
    exportStyles,
    importStyles,
  } = useDesignEditorStore();

  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [presetDescription, setPresetDescription] = useState('');
  const [presetCategory, setPresetCategory] = useState('custom');
  const [presetTags, setPresetTags] = useState('');
  const [importData, setImportData] = useState('');

  const adapter = getAdapter(activeLibrary);

  const handleSavePreset = () => {
    if (!presetName.trim()) return;

    const currentProperties: Record<string, any> = {};
    Object.entries(properties).forEach(([key, property]) => {
      if (property.value !== property.defaultValue) {
        currentProperties[key] = property.value;
      }
    });

    const preset: Omit<StylePreset, 'id'> = {
      name: presetName.trim(),
      description: presetDescription.trim() || undefined,
      library: activeLibrary,
      properties: currentProperties,
      category: presetCategory,
      tags: presetTags.split(',').map(tag => tag.trim()).filter(Boolean),
    };

    savePreset(preset);
    
    // Reset form
    setPresetName('');
    setPresetDescription('');
    setPresetCategory('custom');
    setPresetTags('');
    setShowSaveDialog(false);
  };

  const handleLoadPreset = (presetId: string) => {
    loadPreset(presetId);
  };

  const handleDeletePreset = (presetId: string) => {
    if (confirm('Are you sure you want to delete this preset?')) {
      deletePreset(presetId);
    }
  };

  const handleExport = () => {
    const styles = exportStyles();
    const blob = new Blob([styles], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `styles-${activeLibrary}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (!importData.trim()) return;
    
    try {
      importStyles(importData);
      setImportData('');
      setShowImportDialog(false);
    } catch (error) {
      alert('Invalid import data. Please check the format and try again.');
    }
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setImportData(content);
    };
    reader.readAsText(file);
  };

  // Get library presets
  const libraryPresets = adapter?.getPresets?.() || [];

  // Group presets by category
  const presetsByCategory = React.useMemo(() => {
    const grouped: Record<string, StylePreset[]> = {};
    
    presets.forEach(preset => {
      if (!grouped[preset.category]) {
        grouped[preset.category] = [];
      }
      grouped[preset.category].push(preset);
    });

    return grouped;
  }, [presets]);

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div>
          <h2 className="text-lg font-semibold">Style Manager</h2>
          <p className="text-sm text-muted-foreground">
            Save and manage style presets
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowImportDialog(true)}
            className="flex items-center gap-2"
          >
            <UploadIcon className="h-4 w-4" />
            Import
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            className="flex items-center gap-2"
          >
            <DownloadIcon className="h-4 w-4" />
            Export
          </Button>
          <Button
            size="sm"
            onClick={() => setShowSaveDialog(true)}
            className="flex items-center gap-2"
          >
            <PlusIcon className="h-4 w-4" />
            Save Preset
          </Button>
        </div>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Library Presets */}
          {libraryPresets.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <span className="text-lg">📚</span>
                {activeLibrary} Presets
              </h3>
              <div className="grid gap-2">
                {libraryPresets.map((preset, index) => (
                  <div
                    key={`library-${index}`}
                    className="p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium">{preset.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
                            Built-in
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          // Apply library preset
                          Object.entries(preset.properties).forEach(([key, value]) => {
                            if (properties[key]) {
                              useDesignEditorStore.getState().updateProperty(key, value);
                            }
                          });
                        }}
                        className="flex items-center gap-2"
                      >
                        <FolderOpenIcon className="h-3 w-3" />
                        Apply
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Custom Presets */}
          {Object.entries(presetsByCategory).map(([category, categoryPresets]) => (
            <div key={category}>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <span className="text-lg">🎨</span>
                {category.charAt(0).toUpperCase() + category.slice(1)} Presets
              </h3>
              <div className="grid gap-2">
                {categoryPresets.map((preset) => (
                  <div
                    key={preset.id}
                    className="p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium">{preset.name}</h4>
                        {preset.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {preset.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-xs px-2 py-1 bg-muted rounded">
                            {preset.library}
                          </span>
                          {preset.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded flex items-center gap-1"
                            >
                              <TagIcon className="h-2 w-2" />
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleLoadPreset(preset.id)}
                          className="flex items-center gap-2"
                        >
                          <FolderOpenIcon className="h-3 w-3" />
                          Load
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeletePreset(preset.id)}
                          className="flex items-center gap-2 text-red-600 hover:text-red-700"
                        >
                          <TrashIcon className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {presets.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <div className="text-4xl mb-2">🎨</div>
              <p>No custom presets saved yet</p>
              <p className="text-sm">Create your first preset to get started</p>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Save Preset Dialog */}
      {showSaveDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background p-6 rounded-lg w-96 max-w-[90vw]">
            <h3 className="text-lg font-semibold mb-4">Save Style Preset</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Name *</label>
                <Input
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  placeholder="Enter preset name"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={presetDescription}
                  onChange={(e) => setPresetDescription(e.target.value)}
                  placeholder="Optional description"
                  className="mt-1"
                  rows={2}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Category</label>
                <Input
                  value={presetCategory}
                  onChange={(e) => setPresetCategory(e.target.value)}
                  placeholder="e.g., buttons, cards, layouts"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Tags</label>
                <Input
                  value={presetTags}
                  onChange={(e) => setPresetTags(e.target.value)}
                  placeholder="Comma-separated tags"
                  className="mt-1"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setShowSaveDialog(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSavePreset}
                disabled={!presetName.trim()}
                className="flex items-center gap-2"
              >
                <SaveIcon className="h-4 w-4" />
                Save Preset
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Import Dialog */}
      {showImportDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background p-6 rounded-lg w-96 max-w-[90vw]">
            <h3 className="text-lg font-semibold mb-4">Import Styles</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Import from file</label>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileImport}
                  className="mt-1 w-full text-sm"
                />
              </div>
              <div className="text-center text-muted-foreground">or</div>
              <div>
                <label className="text-sm font-medium">Paste JSON data</label>
                <Textarea
                  value={importData}
                  onChange={(e) => setImportData(e.target.value)}
                  placeholder="Paste exported JSON data here"
                  className="mt-1 font-mono text-sm"
                  rows={8}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => {
                  setShowImportDialog(false);
                  setImportData('');
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleImport}
                disabled={!importData.trim()}
                className="flex items-center gap-2"
              >
                <UploadIcon className="h-4 w-4" />
                Import
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}