// Artifact Editor Components
export { ArtifactEditor } from './artifact-editor';
export { ArtifactLibrary } from './artifact-library';

// Specialized Editors
export { ParticleSystemEditor } from './particle-system-editor';
export { GradientEditor } from './gradient-editor';
export { Model3DEditor } from './model-3d-editor';
export { MaterialEditor } from './material-editor';
export { TextureEditor } from './texture-editor';
export { AnimationEditor } from './animation-editor';
export { FilterEffectEditor } from './filter-effect-editor';
export { LightingEditor } from './lighting-editor';
export { EnvironmentEditor } from './environment-editor';
export { SoundEditor } from './sound-editor';
export { PhysicsEditor } from './physics-editor';
export { ShaderEditor } from './shader-editor';

// Types
export type {
  ArtifactType,
  ArtifactConfig,
  Artifact,
  ArtifactMetadata,
  ArtifactEditorProps,
  ParticleSystemConfig,
  GradientConfig,
  Model3DConfig,
  MaterialConfig,
  TextureConfig,
  AnimationConfig,
  FilterEffectConfig,
  LightingConfig,
  EnvironmentConfig,
  SoundConfig,
  PhysicsConfig,
  ShaderConfig
} from './types';