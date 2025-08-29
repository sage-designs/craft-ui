import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// Supported styling libraries
export type StyleLibrary = 'tailwind' | 'pixijs' | 'css' | 'styled-components' | 'r3f' | 'drei';

// Property categories
export type PropertyCategory = 
  | 'layout' 
  | 'typography' 
  | 'colors' 
  | 'spacing' 
  | 'borders' 
  | 'effects' 
  | 'transforms' 
  | 'animations';

// Base property interface
export interface BaseProperty {
  id: string;
  name: string;
  category: PropertyCategory;
  value: any;
  defaultValue: any;
  type: 'string' | 'number' | 'boolean' | 'color' | 'select' | 'range' | 'object';
  library: StyleLibrary;
  cssProperty?: string;
  options?: Array<{ label: string; value: any }>;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}

// Style preset interface
export interface StylePreset {
  id: string;
  name: string;
  description?: string;
  library: StyleLibrary;
  properties: Record<string, any>;
  category: string;
  tags: string[];
}

// Design editor state interface
export interface DesignEditorState {
  // Current active library
  activeLibrary: StyleLibrary;
  
  // Current selected element/component
  selectedElement: string | null;
  
  // Properties for the selected element
  properties: Record<string, BaseProperty>;
  
  // Property panel state
  expandedSections: Set<PropertyCategory>;
  
  // Style presets
  presets: StylePreset[];
  
  // History for undo/redo
  history: Array<Record<string, any>>;
  historyIndex: number;
  
  // Preview mode
  previewMode: boolean;
  
  // Library adapters state
  libraryConfigs: Record<StyleLibrary, any>;
}

// Design editor actions interface
export interface DesignEditorActions {
  // Library management
  setActiveLibrary: (library: StyleLibrary) => void;
  
  // Element selection
  selectElement: (elementId: string | null) => void;
  
  // Property management
  updateProperty: (propertyId: string, value: any) => void;
  setProperties: (properties: Record<string, BaseProperty>) => void;
  resetProperty: (propertyId: string) => void;
  
  // Section management
  toggleSection: (section: PropertyCategory) => void;
  expandSection: (section: PropertyCategory) => void;
  collapseSection: (section: PropertyCategory) => void;
  
  // Preset management
  savePreset: (preset: Omit<StylePreset, 'id'>) => void;
  loadPreset: (presetId: string) => void;
  deletePreset: (presetId: string) => void;
  
  // History management
  addToHistory: (state: Record<string, any>) => void;
  undo: () => void;
  redo: () => void;
  clearHistory: () => void;
  
  // Preview mode
  togglePreviewMode: () => void;
  
  // Library configuration
  updateLibraryConfig: (library: StyleLibrary, config: any) => void;
  
  // Utility actions
  resetAllProperties: () => void;
  exportStyles: () => string;
  importStyles: (styles: string) => void;
}

// Combined store type
export type DesignEditorStore = DesignEditorState & DesignEditorActions;

// Initial state
const initialState: DesignEditorState = {
  activeLibrary: 'tailwind',
  selectedElement: null,
  properties: {},
  expandedSections: new Set(['layout', 'typography', 'colors']),
  presets: [],
  history: [],
  historyIndex: -1,
  previewMode: false,
  libraryConfigs: {
    tailwind: {
      prefix: '',
      important: false,
      darkMode: 'class',
    },
    pixijs: {
      renderer: 'webgl',
      antialias: true,
    },
    css: {
      autoprefixer: true,
    },
    'styled-components': {
      theme: {},
    },
  },
};

// Create the store
export const useDesignEditorStore = create<DesignEditorStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // Library management
      setActiveLibrary: (library) => {
        set({ activeLibrary: library }, false, 'setActiveLibrary');
      },

      // Element selection
      selectElement: (elementId) => {
        set({ selectedElement: elementId }, false, 'selectElement');
      },

      // Property management
      updateProperty: (propertyId, value) => {
        const state = get();
        const property = state.properties[propertyId];
        
        if (property) {
          const updatedProperties = {
            ...state.properties,
            [propertyId]: { ...property, value },
          };
          
          // Add to history before updating
          state.addToHistory(state.properties);
          
          set({ properties: updatedProperties }, false, 'updateProperty');
        }
      },

      setProperties: (properties) => {
        set({ properties }, false, 'setProperties');
      },

      resetProperty: (propertyId) => {
        const state = get();
        const property = state.properties[propertyId];
        
        if (property) {
          state.updateProperty(propertyId, property.defaultValue);
        }
      },

      // Section management
      toggleSection: (section) => {
        const state = get();
        const expandedSections = new Set(state.expandedSections);
        
        if (expandedSections.has(section)) {
          expandedSections.delete(section);
        } else {
          expandedSections.add(section);
        }
        
        set({ expandedSections }, false, 'toggleSection');
      },

      expandSection: (section) => {
        const state = get();
        const expandedSections = new Set(state.expandedSections);
        expandedSections.add(section);
        set({ expandedSections }, false, 'expandSection');
      },

      collapseSection: (section) => {
        const state = get();
        const expandedSections = new Set(state.expandedSections);
        expandedSections.delete(section);
        set({ expandedSections }, false, 'collapseSection');
      },

      // Preset management
      savePreset: (preset) => {
        const state = get();
        const newPreset: StylePreset = {
          ...preset,
          id: `preset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        };
        
        set(
          { presets: [...state.presets, newPreset] },
          false,
          'savePreset'
        );
      },

      loadPreset: (presetId) => {
        const state = get();
        const preset = state.presets.find(p => p.id === presetId);
        
        if (preset) {
          // Add current state to history
          state.addToHistory(state.properties);
          
          // Convert preset properties to BaseProperty format
          const properties: Record<string, BaseProperty> = {};
          Object.entries(preset.properties).forEach(([key, value]) => {
            const existingProperty = state.properties[key];
            if (existingProperty) {
              properties[key] = { ...existingProperty, value };
            }
          });
          
          set({ properties: { ...state.properties, ...properties } }, false, 'loadPreset');
        }
      },

      deletePreset: (presetId) => {
        const state = get();
        const presets = state.presets.filter(p => p.id !== presetId);
        set({ presets }, false, 'deletePreset');
      },

      // History management
      addToHistory: (state) => {
        const currentState = get();
        const history = [...currentState.history];
        
        // Remove any history after current index
        history.splice(currentState.historyIndex + 1);
        
        // Add new state
        history.push(state);
        
        // Limit history size
        if (history.length > 50) {
          history.shift();
        }
        
        set({
          history,
          historyIndex: history.length - 1,
        }, false, 'addToHistory');
      },

      undo: () => {
        const state = get();
        if (state.historyIndex > 0) {
          const previousState = state.history[state.historyIndex - 1];
          set({
            properties: previousState,
            historyIndex: state.historyIndex - 1,
          }, false, 'undo');
        }
      },

      redo: () => {
        const state = get();
        if (state.historyIndex < state.history.length - 1) {
          const nextState = state.history[state.historyIndex + 1];
          set({
            properties: nextState,
            historyIndex: state.historyIndex + 1,
          }, false, 'redo');
        }
      },

      clearHistory: () => {
        set({ history: [], historyIndex: -1 }, false, 'clearHistory');
      },

      // Preview mode
      togglePreviewMode: () => {
        const state = get();
        set({ previewMode: !state.previewMode }, false, 'togglePreviewMode');
      },

      // Library configuration
      updateLibraryConfig: (library, config) => {
        const state = get();
        set({
          libraryConfigs: {
            ...state.libraryConfigs,
            [library]: { ...state.libraryConfigs[library], ...config },
          },
        }, false, 'updateLibraryConfig');
      },

      // Utility actions
      resetAllProperties: () => {
        const state = get();
        const resetProperties: Record<string, BaseProperty> = {};
        
        Object.entries(state.properties).forEach(([key, property]) => {
          resetProperties[key] = { ...property, value: property.defaultValue };
        });
        
        // Add to history before resetting
        state.addToHistory(state.properties);
        
        set({ properties: resetProperties }, false, 'resetAllProperties');
      },

      exportStyles: () => {
        const state = get();
        return JSON.stringify({
          library: state.activeLibrary,
          properties: state.properties,
          presets: state.presets,
        }, null, 2);
      },

      importStyles: (styles) => {
        try {
          const parsed = JSON.parse(styles);
          const state = get();
          
          // Add current state to history
          state.addToHistory(state.properties);
          
          set({
            activeLibrary: parsed.library || state.activeLibrary,
            properties: parsed.properties || {},
            presets: parsed.presets || state.presets,
          }, false, 'importStyles');
        } catch (error) {
          console.error('Failed to import styles:', error);
        }
      },
    }),
    {
      name: 'design-editor-store',
    }
  )
);