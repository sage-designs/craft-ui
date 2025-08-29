/**
 * Artifact System - Production Ready MVP
 * 
 * This module provides a complete artifact creation and editing system
 * with real-time preview, code generation, and export capabilities.
 */

export { ArtifactEditor } from '@/components/design-editor/artifact-editors/artifact-editor';
export { ArtifactLibrary } from '@/components/design-editor/artifact-editors/artifact-library';
export { ParticleSystemEditor } from '@/components/design-editor/artifact-editors/particle-system-editor';
export { GradientEditor } from '@/components/design-editor/artifact-editors/gradient-editor';
export { MaterialEditor } from '@/components/design-editor/artifact-editors/material-editor';
export { TextureEditor } from '@/components/design-editor/artifact-editors/texture-editor';

export { ArtifactService } from '@/lib/services/artifact-service';
export { useArtifactStore, initializeArtifactStore } from '@/lib/stores/artifact-store';

export type {
  Artifact,
  ArtifactType,
  ArtifactMetadata,
  ArtifactConfig,
  ArtifactEditorProps,
  ParticleSystemConfig,
  GradientConfig,
  MaterialConfig,
  TextureConfig
} from '@/components/design-editor/artifact-editors/types';

// Initialize the artifact system
export const initializeArtifactSystem = () => {
  // Initialize the store
  initializeArtifactStore();
  
  // Set up any global configurations
  console.log('Artifact System initialized');
};

// Utility functions for common operations
export const createArtifact = (type: string, name?: string) => {
  const { createDefaultArtifact } = useArtifactStore.getState();
  return createDefaultArtifact(type as any);
};

export const validateArtifact = (artifact: any) => {
  const service = ArtifactService.getInstance();
  return service.validateArtifact(artifact);
};

export const generateCode = (artifact: any, format: string) => {
  const service = ArtifactService.getInstance();
  return service.generateCode(artifact, format);
};

export const exportArtifact = (artifact: any, format: 'json' | 'code' = 'json') => {
  const service = ArtifactService.getInstance();
  return service.exportArtifact(artifact, format);
};