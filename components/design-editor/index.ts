// Main Components
export { DesignEditor } from './design-editor';
export { PropertyPanel } from './property-panel';
export { PropertyEditor } from './property-editor';
export { StyleManager } from './style-manager';
export { LibraryAdapterInterface } from './library-adapter-interface';
export { PropertyInspector } from './property-inspector';
export { DesignEditorExample } from './example-usage';

// Store and Services
export { useDesignEditorStore } from '@/lib/stores/design-editor-store';
export { designEditorService, useDesignEditorService } from '@/lib/services/design-editor-service';

// Adapters
export { 
  getAdapter, 
  getAllAdapters, 
  getSupportedLibraries, 
  registerAdapter 
} from '@/lib/adapters/adapter-registry';

export { BaseLibraryAdapter } from '@/lib/adapters/base-adapter';
export { TailwindAdapter } from '@/lib/adapters/tailwind-adapter';
export { CSSAdapter } from '@/lib/adapters/css-adapter';
export { PixiJSAdapter } from '@/lib/adapters/pixijs-adapter';
export { R3FAdapter } from '@/lib/adapters/r3f-adapter';
export { DreiAdapter } from '@/lib/adapters/drei-adapter';

// Types
export type {
  StyleLibrary,
  PropertyCategory,
  BaseProperty,
  StylePreset,
  DesignEditorState,
  DesignEditorActions,
  DesignEditorStore,
} from '@/lib/stores/design-editor-store';

export type { LibraryAdapter } from '@/lib/adapters/base-adapter';