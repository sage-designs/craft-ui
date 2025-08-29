'use client';

import React, { useEffect } from 'react';
import { DesignEditor } from './design-editor';
import { useDesignEditorStore } from '@/lib/stores/design-editor-store';
import { designEditorService } from '@/lib/services/design-editor-service';
import { getAdapter } from '@/lib/adapters/adapter-registry';
import { PixiJSPreview } from './previews/pixijs-preview';
import { R3FPreview } from './previews/r3f-preview';
import { DreiPreview } from './previews/drei-preview';

// Example component that demonstrates the design editor
export function DesignEditorExample() {
  const { activeLibrary, properties, selectedElement } = useDesignEditorStore();

  // Initialize with a sample element
  useEffect(() => {
    // Select a sample element to demonstrate the editor
    designEditorService.selectElement('sample-button');
  }, []);

  // Generate styles based on current properties
  const generatedStyles = React.useMemo(() => {
    const adapter = getAdapter(activeLibrary);
    if (!adapter || !selectedElement) return '';
    
    try {
      return adapter.generateStyles(properties);
    } catch (error) {
      console.error('Failed to generate styles:', error);
      return '';
    }
  }, [activeLibrary, properties, selectedElement]);

  const generatedCSS = React.useMemo(() => {
    const adapter = getAdapter(activeLibrary);
    if (!adapter || !selectedElement) return '';
    
    try {
      return adapter.generateCSS(properties);
    } catch (error) {
      console.error('Failed to generate CSS:', error);
      return '';
    }
  }, [activeLibrary, properties, selectedElement]);

  // Sample preview component
  const PreviewComponent = () => {
    if (!selectedElement) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="text-4xl mb-4">🎨</div>
            <h2 className="text-xl font-semibold mb-2">Design Editor Preview</h2>
            <p className="text-muted-foreground">
              Select an element to see the live preview
            </p>
          </div>
        </div>
      );
    }

    // Use specialized preview components for different libraries
    switch (activeLibrary) {
      case 'pixijs':
        return <PixiJSPreview />;
      case 'r3f':
        return <R3FPreview />;
      case 'drei':
        return <DreiPreview />;
      default:
        // Fall back to the original preview for CSS and Tailwind
        break;
    }

    // Apply styles based on the active library
    const getElementStyles = () => {
      if (activeLibrary === 'tailwind') {
        return { className: generatedStyles };
      } else {
        // For CSS and other libraries, use inline styles
        const styleObj: React.CSSProperties = {};
        
        // Parse CSS string into style object
        if (generatedCSS) {
          generatedCSS.split(';').forEach(rule => {
            const [property, value] = rule.split(':').map(s => s.trim());
            if (property && value) {
              // Convert kebab-case to camelCase
              const camelProperty = property.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
              styleObj[camelProperty as any] = value;
            }
          });
        }
        
        return { style: styleObj };
      }
    };

    const elementProps = getElementStyles();

    return (
      <div className="flex items-center justify-center h-full p-8">
        <div className="max-w-2xl w-full space-y-8">
          {/* Preview Header */}
          <div className="text-center">
            <h2 className="text-2xl font-semibold mb-2">Live Preview</h2>
            <p className="text-muted-foreground">
              {selectedElement} • {activeLibrary}
            </p>
          </div>

          {/* Preview Element */}
          <div className="flex justify-center">
            <div className="p-8 border-2 border-dashed border-muted rounded-lg bg-muted/10">
              {selectedElement === 'sample-button' && (
                <button
                  {...elementProps}
                  className={`px-4 py-2 rounded transition-all ${elementProps.className || ''}`}
                >
                  Sample Button
                </button>
              )}
              {selectedElement === 'sample-card' && (
                <div
                  {...elementProps}
                  className={`p-6 rounded-lg shadow ${elementProps.className || ''}`}
                >
                  <h3 className="text-lg font-semibold mb-2">Sample Card</h3>
                  <p className="text-muted-foreground">
                    This is a sample card component that demonstrates the design editor capabilities.
                  </p>
                </div>
              )}
              {selectedElement === 'sample-text' && (
                <p
                  {...elementProps}
                  className={elementProps.className || ''}
                >
                  Sample text element for typography testing
                </p>
              )}
              {!['sample-button', 'sample-card', 'sample-text'].includes(selectedElement) && (
                <div
                  {...elementProps}
                  className={`p-4 border rounded ${elementProps.className || ''}`}
                >
                  {selectedElement}
                </div>
              )}
            </div>
          </div>

          {/* Generated Code Preview */}
          <div className="space-y-4">
            {activeLibrary === 'tailwind' && generatedStyles && (
              <div>
                <h3 className="text-sm font-semibold mb-2">Generated Tailwind Classes:</h3>
                <code className="block p-3 bg-muted rounded text-sm font-mono">
                  className="{generatedStyles}"
                </code>
              </div>
            )}
            
            {generatedCSS && (
              <div>
                <h3 className="text-sm font-semibold mb-2">Generated CSS:</h3>
                <pre className="p-3 bg-muted rounded text-sm font-mono overflow-x-auto">
                  {generatedCSS}
                </pre>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex justify-center gap-2 flex-wrap">
            {activeLibrary === 'pixijs' ? (
              <>
                <button
                  onClick={() => designEditorService.selectElement('pixi-sprite')}
                  className="px-3 py-1 text-sm border rounded hover:bg-muted"
                >
                  Sprite
                </button>
                <button
                  onClick={() => designEditorService.selectElement('pixi-graphics')}
                  className="px-3 py-1 text-sm border rounded hover:bg-muted"
                >
                  Graphics
                </button>
                <button
                  onClick={() => designEditorService.selectElement('pixi-text')}
                  className="px-3 py-1 text-sm border rounded hover:bg-muted"
                >
                  Text
                </button>
              </>
            ) : activeLibrary === 'r3f' ? (
              <>
                <button
                  onClick={() => designEditorService.selectElement('r3f-cube')}
                  className="px-3 py-1 text-sm border rounded hover:bg-muted"
                >
                  Cube
                </button>
                <button
                  onClick={() => designEditorService.selectElement('r3f-sphere')}
                  className="px-3 py-1 text-sm border rounded hover:bg-muted"
                >
                  Sphere
                </button>
                <button
                  onClick={() => designEditorService.selectElement('r3f-light')}
                  className="px-3 py-1 text-sm border rounded hover:bg-muted"
                >
                  Light
                </button>
              </>
            ) : activeLibrary === 'drei' ? (
              <>
                <button
                  onClick={() => designEditorService.selectElement('drei-text')}
                  className="px-3 py-1 text-sm border rounded hover:bg-muted"
                >
                  3D Text
                </button>
                <button
                  onClick={() => designEditorService.selectElement('drei-environment')}
                  className="px-3 py-1 text-sm border rounded hover:bg-muted"
                >
                  Environment
                </button>
                <button
                  onClick={() => designEditorService.selectElement('drei-stars')}
                  className="px-3 py-1 text-sm border rounded hover:bg-muted"
                >
                  Stars
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => designEditorService.selectElement('sample-button')}
                  className="px-3 py-1 text-sm border rounded hover:bg-muted"
                >
                  Button
                </button>
                <button
                  onClick={() => designEditorService.selectElement('sample-card')}
                  className="px-3 py-1 text-sm border rounded hover:bg-muted"
                >
                  Card
                </button>
                <button
                  onClick={() => designEditorService.selectElement('sample-text')}
                  className="px-3 py-1 text-sm border rounded hover:bg-muted"
                >
                  Text
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <DesignEditor className="h-screen">
      <PreviewComponent />
    </DesignEditor>
  );
}

// Export individual components for custom usage
export {
  DesignEditor,
  PropertyPanel,
  StyleManager,
  LibraryAdapterInterface,
  PropertyInspector,
} from './index';

// Export hooks and services
export {
  useDesignEditorStore,
  designEditorService,
  useDesignEditorService,
} from '../index';