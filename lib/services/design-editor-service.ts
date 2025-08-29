import { useDesignEditorStore } from '../stores/design-editor-store';
import { getAdapter } from '../adapters/adapter-registry';
import type { BaseProperty, StyleLibrary, StylePreset } from '../stores/design-editor-store';

export class DesignEditorService {
  private static instance: DesignEditorService;

  private constructor() {}

  static getInstance(): DesignEditorService {
    if (!DesignEditorService.instance) {
      DesignEditorService.instance = new DesignEditorService();
    }
    return DesignEditorService.instance;
  }

  // Element Management
  selectElement(elementId: string, properties?: Record<string, BaseProperty>) {
    const store = useDesignEditorStore.getState();
    store.selectElement(elementId);
    
    if (properties) {
      store.setProperties(properties);
    } else {
      // Load default properties for current library
      const adapter = getAdapter(store.activeLibrary);
      if (adapter) {
        const defaultProperties = adapter.getProperties();
        store.setProperties(defaultProperties);
      }
    }
  }

  // Library Management
  switchLibrary(library: StyleLibrary) {
    const store = useDesignEditorStore.getState();
    const adapter = getAdapter(library);
    
    if (!adapter) {
      throw new Error(`No adapter found for library: ${library}`);
    }

    // Save current state to history
    store.addToHistory(store.properties);
    
    // Switch library
    store.setActiveLibrary(library);
    
    // Load new properties
    const newProperties = adapter.getProperties();
    store.setProperties(newProperties);
  }

  // Style Generation
  generateStyles(library?: StyleLibrary): string {
    const store = useDesignEditorStore.getState();
    const targetLibrary = library || store.activeLibrary;
    const adapter = getAdapter(targetLibrary);
    
    if (!adapter) {
      throw new Error(`No adapter found for library: ${targetLibrary}`);
    }

    return adapter.generateStyles(store.properties);
  }

  generateCSS(library?: StyleLibrary): string {
    const store = useDesignEditorStore.getState();
    const targetLibrary = library || store.activeLibrary;
    const adapter = getAdapter(targetLibrary);
    
    if (!adapter) {
      throw new Error(`No adapter found for library: ${targetLibrary}`);
    }

    return adapter.generateCSS(store.properties);
  }

  // Property Management
  updateProperty(propertyId: string, value: any) {
    const store = useDesignEditorStore.getState();
    const adapter = getAdapter(store.activeLibrary);
    
    if (!adapter) {
      throw new Error(`No adapter found for library: ${store.activeLibrary}`);
    }

    const property = store.properties[propertyId];
    if (!property) {
      throw new Error(`Property not found: ${propertyId}`);
    }

    // Transform and validate value
    const transformedValue = adapter.transformValue(property, value);
    const updatedProperty = { ...property, value: transformedValue };
    
    if (!adapter.validateProperty(updatedProperty)) {
      throw new Error(`Invalid value for property: ${propertyId}`);
    }

    store.updateProperty(propertyId, transformedValue);
  }

  batchUpdateProperties(updates: Record<string, any>) {
    const store = useDesignEditorStore.getState();
    
    // Add current state to history before batch update
    store.addToHistory(store.properties);
    
    // Apply all updates
    Object.entries(updates).forEach(([propertyId, value]) => {
      try {
        this.updateProperty(propertyId, value);
      } catch (error) {
        console.warn(`Failed to update property ${propertyId}:`, error);
      }
    });
  }

  // Preset Management
  createPresetFromCurrentState(
    name: string,
    description?: string,
    category: string = 'custom',
    tags: string[] = []
  ): StylePreset {
    const store = useDesignEditorStore.getState();
    
    // Get only modified properties
    const modifiedProperties: Record<string, any> = {};
    Object.entries(store.properties).forEach(([key, property]) => {
      if (property.value !== property.defaultValue) {
        modifiedProperties[key] = property.value;
      }
    });

    const preset: Omit<StylePreset, 'id'> = {
      name,
      description,
      library: store.activeLibrary,
      properties: modifiedProperties,
      category,
      tags,
    };

    store.savePreset(preset);
    
    return {
      ...preset,
      id: `preset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
  }

  applyPreset(presetId: string) {
    const store = useDesignEditorStore.getState();
    store.loadPreset(presetId);
  }

  // Import/Export
  exportToFile(filename?: string) {
    const store = useDesignEditorStore.getState();
    const data = store.exportStyles();
    
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    a.href = url;
    a.download = filename || `design-editor-export-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  importFromFile(file: File): Promise<void> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const store = useDesignEditorStore.getState();
          store.importStyles(content);
          resolve();
        } catch (error) {
          reject(new Error('Failed to parse import file'));
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }

  // Validation
  validateAllProperties(): { valid: boolean; errors: string[] } {
    const store = useDesignEditorStore.getState();
    const adapter = getAdapter(store.activeLibrary);
    
    if (!adapter) {
      return { valid: false, errors: ['No adapter available'] };
    }

    const errors: string[] = [];
    
    Object.entries(store.properties).forEach(([key, property]) => {
      if (!adapter.validateProperty(property)) {
        errors.push(`Invalid property: ${key} (${property.name})`);
      }
    });

    return { valid: errors.length === 0, errors };
  }

  // Utility Methods
  resetToDefaults() {
    const store = useDesignEditorStore.getState();
    store.resetAllProperties();
  }

  clearHistory() {
    const store = useDesignEditorStore.getState();
    store.clearHistory();
  }

  getPropertyValue(propertyId: string): any {
    const store = useDesignEditorStore.getState();
    return store.properties[propertyId]?.value;
  }

  getModifiedProperties(): Record<string, any> {
    const store = useDesignEditorStore.getState();
    const modified: Record<string, any> = {};
    
    Object.entries(store.properties).forEach(([key, property]) => {
      if (property.value !== property.defaultValue) {
        modified[key] = property.value;
      }
    });

    return modified;
  }

  // Event System
  private listeners: Map<string, Function[]> = new Map();

  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback: Function) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event: string, ...args: any[]) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback(...args));
    }
  }
}

// Singleton instance
export const designEditorService = DesignEditorService.getInstance();

// Convenience hooks
export const useDesignEditorService = () => designEditorService;