import { LibraryAdapter } from './base-adapter';
import { TailwindAdapter } from './tailwind-adapter';
import { CSSAdapter } from './css-adapter';
import { PixiJSAdapter } from './pixijs-adapter';
import { R3FAdapter } from './r3f-adapter';
import { DreiAdapter } from './drei-adapter';
import { StyleLibrary } from '../stores/design-editor-store';

// Registry for all library adapters
export class AdapterRegistry {
  private static instance: AdapterRegistry;
  private adapters: Map<StyleLibrary, LibraryAdapter> = new Map();

  private constructor() {
    this.registerDefaultAdapters();
  }

  static getInstance(): AdapterRegistry {
    if (!AdapterRegistry.instance) {
      AdapterRegistry.instance = new AdapterRegistry();
    }
    return AdapterRegistry.instance;
  }

  private registerDefaultAdapters(): void {
    this.register(new TailwindAdapter());
    this.register(new CSSAdapter());
    this.register(new PixiJSAdapter());
    this.register(new R3FAdapter());
    this.register(new DreiAdapter());
  }

  register(adapter: LibraryAdapter): void {
    this.adapters.set(adapter.library, adapter);
  }

  getAdapter(library: StyleLibrary): LibraryAdapter | null {
    return this.adapters.get(library) || null;
  }

  getAllAdapters(): LibraryAdapter[] {
    return Array.from(this.adapters.values());
  }

  getSupportedLibraries(): StyleLibrary[] {
    return Array.from(this.adapters.keys());
  }

  hasAdapter(library: StyleLibrary): boolean {
    return this.adapters.has(library);
  }
}

// Convenience functions
export const getAdapter = (library: StyleLibrary) => 
  AdapterRegistry.getInstance().getAdapter(library);

export const getAllAdapters = () => 
  AdapterRegistry.getInstance().getAllAdapters();

export const getSupportedLibraries = () => 
  AdapterRegistry.getInstance().getSupportedLibraries();

export const registerAdapter = (adapter: LibraryAdapter) => 
  AdapterRegistry.getInstance().register(adapter);