import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ArtifactService } from '@/lib/services/artifact-service';
import type { Artifact, ArtifactType } from '@/components/design-editor/artifact-editors/types';

interface ArtifactFilters {
  searchQuery: string;
  selectedCategory: string;
  selectedType: string;
  sortBy: 'name' | 'date' | 'type';
  viewMode: 'grid' | 'list';
}

interface ArtifactStore extends ArtifactFilters {
  // State
  artifacts: Artifact[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  setSelectedType: (type: string) => void;
  setSortBy: (sortBy: 'name' | 'date' | 'type') => void;
  setViewMode: (viewMode: 'grid' | 'list') => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // Artifact operations
  loadArtifacts: () => Promise<void>;
  saveArtifact: (artifact: Artifact) => Promise<void>;
  deleteArtifact: (id: string) => Promise<void>;
  duplicateArtifact: (id: string) => Promise<void>;
  exportArtifact: (id: string) => void;
  importArtifacts: (files: FileList) => Promise<void>;
  
  // Utility functions
  getFilteredArtifacts: () => Artifact[];
  createDefaultArtifact: (type: ArtifactType) => Artifact;
  getArtifactById: (id: string) => Artifact | undefined;
}

const ARTIFACT_CATEGORIES = {
  visual: ['particle-system', 'gradient', '3d-model', 'material', 'texture', 'animation', 'filter-effect', 'lighting', 'environment'],
  audio: ['sound'],
  physics: ['physics'],
  code: ['shader']
};

const DEFAULT_CONFIGS = {
  'particle-system': {
    emissionRate: 50,
    maxParticles: 1000,
    lifetime: { min: 1.0, max: 3.0 },
    position: { x: 0, y: 0, z: 0 },
    positionVariance: { x: 10, y: 10, z: 10 },
    velocity: { x: 0, y: 100, z: 0 },
    velocityVariance: { x: 50, y: 50, z: 50 },
    startColor: '#ffffff',
    endColor: '#000000',
    startSize: 10,
    endSize: 0,
    startAlpha: 1,
    endAlpha: 0,
    gravity: { x: 0, y: -98, z: 0 },
    friction: 0.98,
    texture: '',
    blendMode: 'normal',
    rotationSpeed: 0,
    rotationVariance: 0,
  },
  'gradient': {
    type: 'linear',
    colors: [
      { color: '#ff0000', position: 0, alpha: 1 },
      { color: '#0000ff', position: 1, alpha: 1 }
    ],
    angle: 0,
    centerX: 0.5,
    centerY: 0.5,
    radiusX: 0.5,
    radiusY: 0.5,
    interpolation: 'linear',
    repeat: 'none'
  },
  '3d-model': {
    type: 'primitive',
    primitive: 'cube',
    dimensions: { width: 1, height: 1, depth: 1 },
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    material: 'standard',
    color: '#ffffff',
    wireframe: false
  },
  'material': {
    type: 'standard',
    albedo: '#ffffff',
    metallic: 0,
    roughness: 0.5,
    normal: '',
    emission: '#000000',
    emissionIntensity: 0,
    transparency: 1,
    ior: 1.5
  },
  'texture': {
    type: 'procedural',
    pattern: 'noise',
    scale: 1,
    octaves: 4,
    persistence: 0.5,
    lacunarity: 2,
    seed: 0,
    colors: ['#000000', '#ffffff']
  },
  'animation': {
    type: 'keyframe',
    duration: 1000,
    easing: 'ease-in-out',
    loop: false,
    keyframes: []
  },
  'filter-effect': {
    type: 'blur',
    intensity: 1,
    radius: 5,
    quality: 'medium'
  },
  'lighting': {
    type: 'directional',
    color: '#ffffff',
    intensity: 1,
    position: { x: 0, y: 10, z: 0 },
    target: { x: 0, y: 0, z: 0 },
    castShadows: true
  },
  'environment': {
    type: 'skybox',
    texture: '',
    color: '#87CEEB',
    fog: {
      enabled: false,
      color: '#ffffff',
      near: 1,
      far: 1000
    }
  },
  'sound': {
    type: 'effect',
    url: '',
    volume: 1,
    pitch: 1,
    loop: false,
    spatial: false,
    position: { x: 0, y: 0, z: 0 }
  },
  'physics': {
    gravity: { x: 0, y: -9.81, z: 0 },
    timeStep: 1/60,
    iterations: 10,
    broadphase: 'naive',
    solver: 'gs'
  },
  'shader': {
    type: 'fragment',
    vertexShader: '',
    fragmentShader: '',
    uniforms: {},
    attributes: {}
  }
};

export const useArtifactStore = create<ArtifactStore>()(
  persist(
    (set, get) => ({
      // Initial state
      artifacts: [],
      isLoading: false,
      error: null,
      searchQuery: '',
      selectedCategory: 'all',
      selectedType: 'all',
      sortBy: 'date',
      viewMode: 'grid',

      // Filter actions
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
      setSelectedType: (selectedType) => set({ selectedType }),
      setSortBy: (sortBy) => set({ sortBy }),
      setViewMode: (viewMode) => set({ viewMode }),
      setError: (error) => set({ error }),
      clearError: () => set({ error: null }),

      // Artifact operations
      loadArtifacts: async () => {
        set({ isLoading: true, error: null });
        try {
          // In a real app, this would load from an API
          // For now, we'll use localStorage data
          const stored = localStorage.getItem('artifacts');
          if (stored) {
            const artifacts = JSON.parse(stored);
            set({ artifacts, isLoading: false });
          } else {
            set({ artifacts: [], isLoading: false });
          }
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to load artifacts',
            isLoading: false 
          });
        }
      },

      saveArtifact: async (artifact) => {
        set({ isLoading: true, error: null });
        try {
          const artifactService = ArtifactService.getInstance();
          const validation = artifactService.validateArtifact(artifact);
          
          if (!validation.isValid) {
            throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
          }

          const { artifacts } = get();
          const existingIndex = artifacts.findIndex(a => a.metadata.id === artifact.metadata.id);
          
          let newArtifacts;
          if (existingIndex >= 0) {
            // Update existing
            newArtifacts = [...artifacts];
            newArtifacts[existingIndex] = {
              ...artifact,
              metadata: {
                ...artifact.metadata,
                updatedAt: new Date()
              }
            };
          } else {
            // Add new
            newArtifacts = [...artifacts, {
              ...artifact,
              metadata: {
                ...artifact.metadata,
                createdAt: new Date(),
                updatedAt: new Date()
              }
            }];
          }

          set({ artifacts: newArtifacts, isLoading: false });
          
          // Persist to localStorage
          localStorage.setItem('artifacts', JSON.stringify(newArtifacts));
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to save artifact',
            isLoading: false 
          });
          throw error;
        }
      },

      deleteArtifact: async (id) => {
        set({ isLoading: true, error: null });
        try {
          const { artifacts } = get();
          const newArtifacts = artifacts.filter(a => a.metadata.id !== id);
          set({ artifacts: newArtifacts, isLoading: false });
          
          // Persist to localStorage
          localStorage.setItem('artifacts', JSON.stringify(newArtifacts));
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to delete artifact',
            isLoading: false 
          });
        }
      },

      duplicateArtifact: async (id) => {
        set({ isLoading: true, error: null });
        try {
          const { artifacts } = get();
          const original = artifacts.find(a => a.metadata.id === id);
          
          if (!original) {
            throw new Error('Artifact not found');
          }

          const duplicate: Artifact = {
            ...original,
            metadata: {
              ...original.metadata,
              id: `${original.metadata.id}_copy_${Date.now()}`,
              name: `${original.metadata.name} (Copy)`,
              createdAt: new Date(),
              updatedAt: new Date()
            }
          };

          const newArtifacts = [...artifacts, duplicate];
          set({ artifacts: newArtifacts, isLoading: false });
          
          // Persist to localStorage
          localStorage.setItem('artifacts', JSON.stringify(newArtifacts));
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to duplicate artifact',
            isLoading: false 
          });
        }
      },

      exportArtifact: (id) => {
        try {
          const { artifacts } = get();
          const artifact = artifacts.find(a => a.metadata.id === id);
          
          if (!artifact) {
            throw new Error('Artifact not found');
          }

          const artifactService = ArtifactService.getInstance();
          const blob = artifactService.exportArtifact(artifact);
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `${artifact.metadata.name.replace(/\s+/g, '_')}.json`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to export artifact' });
        }
      },

      importArtifacts: async (files) => {
        set({ isLoading: true, error: null });
        try {
          const artifactService = ArtifactService.getInstance();
          const { artifacts } = get();
          const newArtifacts = [...artifacts];

          for (const file of Array.from(files)) {
            try {
              const artifact = await artifactService.importArtifact(file);
              // Ensure unique ID
              artifact.metadata.id = `${artifact.metadata.id}_${Date.now()}`;
              newArtifacts.push(artifact);
            } catch (error) {
              console.error(`Failed to import ${file.name}:`, error);
            }
          }

          set({ artifacts: newArtifacts, isLoading: false });
          
          // Persist to localStorage
          localStorage.setItem('artifacts', JSON.stringify(newArtifacts));
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to import artifacts',
            isLoading: false 
          });
        }
      },

      // Utility functions
      getFilteredArtifacts: () => {
        const { 
          artifacts, 
          searchQuery, 
          selectedCategory, 
          selectedType, 
          sortBy 
        } = get();

        let filtered = artifacts.filter(artifact => {
          const matchesSearch = !searchQuery || 
            artifact.metadata.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            artifact.metadata.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            artifact.metadata.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
          
          const matchesCategory = selectedCategory === 'all' || 
                                 Object.entries(ARTIFACT_CATEGORIES).find(([cat, types]) => 
                                   cat === selectedCategory && types.includes(artifact.metadata.type)
                                 );
          
          const matchesType = selectedType === 'all' || artifact.metadata.type === selectedType;
          
          return matchesSearch && matchesCategory && matchesType;
        });

        filtered.sort((a, b) => {
          switch (sortBy) {
            case 'name':
              return a.metadata.name.localeCompare(b.metadata.name);
            case 'date':
              return b.metadata.updatedAt.getTime() - a.metadata.updatedAt.getTime();
            case 'type':
              return a.metadata.type.localeCompare(b.metadata.type);
            default:
              return 0;
          }
        });

        return filtered;
      },

      createDefaultArtifact: (type) => {
        const config = DEFAULT_CONFIGS[type] || {};
        
        return {
          metadata: {
            id: `artifact_${type}_${Date.now()}`,
            name: `New ${type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}`,
            type,
            description: '',
            tags: [],
            createdAt: new Date(),
            updatedAt: new Date(),
            version: '1.0.0'
          },
          config
        };
      },

      getArtifactById: (id) => {
        const { artifacts } = get();
        return artifacts.find(a => a.metadata.id === id);
      }
    }),
    {
      name: 'artifact-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        artifacts: state.artifacts,
        searchQuery: state.searchQuery,
        selectedCategory: state.selectedCategory,
        selectedType: state.selectedType,
        sortBy: state.sortBy,
        viewMode: state.viewMode
      })
    }
  )
);

// Initialize store
export const initializeArtifactStore = () => {
  const store = useArtifactStore.getState();
  store.loadArtifacts();
};