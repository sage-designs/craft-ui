// Types for specialized artifact editors

export type ArtifactType = 
  | 'particle-system'
  | 'gradient'
  | '3d-model'
  | 'material'
  | 'texture'
  | 'animation'
  | 'filter-effect'
  | 'lighting'
  | 'environment'
  | 'sound'
  | 'physics'
  | 'shader';

export interface ArtifactEditorProps {
  artifactId: string;
  artifactType: ArtifactType;
  value: any;
  onChange: (value: any) => void;
  onReset?: () => void;
  className?: string;
}

// Particle System Types
export interface ParticleSystemConfig {
  // Emission
  emissionRate: number;
  maxParticles: number;
  lifetime: { min: number; max: number };
  
  // Position
  position: { x: number; y: number; z?: number };
  positionVariance: { x: number; y: number; z?: number };
  
  // Velocity
  velocity: { x: number; y: number; z?: number };
  velocityVariance: { x: number; y: number; z?: number };
  
  // Appearance
  startColor: string;
  endColor: string;
  startSize: number;
  endSize: number;
  startAlpha: number;
  endAlpha: number;
  
  // Physics
  gravity: { x: number; y: number; z?: number };
  friction: number;
  
  // Texture
  texture?: string;
  blendMode: 'normal' | 'add' | 'multiply' | 'screen';
  
  // Animation
  rotationSpeed: number;
  rotationVariance: number;
}

// Gradient Types
export interface GradientConfig {
  type: 'linear' | 'radial' | 'conic' | 'diamond';
  colors: Array<{
    color: string;
    position: number; // 0-1
    alpha?: number;
  }>;
  
  // Linear/Radial specific
  angle?: number; // degrees
  centerX?: number; // 0-1
  centerY?: number; // 0-1
  
  // Radial specific
  radiusX?: number;
  radiusY?: number;
  
  // Advanced
  interpolation: 'linear' | 'smooth' | 'sharp';
  repeat: 'none' | 'repeat' | 'mirror';
}

// 3D Model Types
export interface Model3DConfig {
  // Model
  modelUrl?: string;
  modelType: 'gltf' | 'fbx' | 'obj' | 'dae' | 'primitive';
  
  // Primitive (if modelType is 'primitive')
  primitiveType?: 'box' | 'sphere' | 'cylinder' | 'cone' | 'plane' | 'torus';
  primitiveArgs?: number[];
  
  // Transform
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  scale: { x: number; y: number; z: number };
  
  // Material Override
  materialOverride?: MaterialConfig;
  
  // Animation
  animations?: string[];
  activeAnimation?: string;
  animationSpeed: number;
  animationLoop: boolean;
  
  // Physics
  physics?: {
    type: 'static' | 'dynamic' | 'kinematic';
    mass: number;
    friction: number;
    restitution: number;
  };
  
  // Rendering
  castShadow: boolean;
  receiveShadow: boolean;
  frustumCulled: boolean;
  renderOrder: number;
}

// Material Types
export interface MaterialConfig {
  type: 'standard' | 'basic' | 'phong' | 'lambert' | 'physical' | 'toon' | 'shader' | 'glass' | 'fabric';
  
  // Basic Properties
  color?: string;
  albedo?: string;
  opacity?: number;
  transparent?: boolean;
  alphaTest?: number;
  transparency?: number;
  
  // Standard/Physical Material
  metalness?: number;
  metallic?: number;
  roughness?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  
  // Maps
  map?: string; // diffuse/albedo
  normalMap?: string;
  normal?: string;
  roughnessMap?: string;
  metalnessMap?: string;
  aoMap?: string;
  emissiveMap?: string;
  bumpMap?: string;
  displacementMap?: string;
  
  // Emissive
  emissive?: string;
  emission?: string;
  emissiveIntensity?: number;
  emissionIntensity?: number;
  
  // Physical properties
  ior?: number; // index of refraction
  
  // Advanced
  side?: 'front' | 'back' | 'double';
  wireframe?: boolean;
  flatShading?: boolean;
  
  // Shader Material (if type is 'shader')
  vertexShader?: string;
  fragmentShader?: string;
  uniforms?: Record<string, any>;
}

// Texture Types
export interface TextureConfig {
  // Source
  url?: string;
  type: 'image' | 'canvas' | 'video' | 'procedural';
  
  // Procedural (if type is 'procedural')
  proceduralType?: 'noise' | 'checker' | 'gradient' | 'pattern';
  proceduralParams?: Record<string, any>;
  
  // Procedural pattern properties
  pattern?: 'noise' | 'fbm' | 'voronoi' | 'checkerboard' | 'stripes' | 'dots' | 'brick' | 'wood' | 'marble' | 'clouds';
  scale?: number;
  octaves?: number;
  persistence?: number;
  lacunarity?: number;
  seed?: number;
  colors?: string[];
  
  // Transform
  repeat: { x: number; y: number };
  offset: { x: number; y: number };
  rotation: number;
  center: { x: number; y: number };
  
  // Filtering
  magFilter: 'nearest' | 'linear';
  minFilter: 'nearest' | 'linear' | 'nearestMipmapNearest' | 'linearMipmapNearest' | 'nearestMipmapLinear' | 'linearMipmapLinear';
  
  // Wrapping
  wrapS: 'repeat' | 'clampToEdge' | 'mirroredRepeat';
  wrapT: 'repeat' | 'clampToEdge' | 'mirroredRepeat';
  
  // Advanced
  flipY: boolean;
  generateMipmaps: boolean;
  anisotropy: number;
  format: 'rgba' | 'rgb' | 'alpha' | 'luminance' | 'luminanceAlpha';
}

// Animation Types
export interface AnimationConfig {
  type: 'keyframe' | 'tween' | 'spring' | 'physics';
  
  // Keyframe Animation
  keyframes?: Array<{
    time: number; // 0-1
    values: Record<string, any>;
    easing?: 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | 'bounce' | 'elastic';
  }>;
  
  // Tween Animation
  from?: Record<string, any>;
  to?: Record<string, any>;
  duration: number; // seconds
  delay: number;
  easing: string;
  
  // Spring Animation
  springConfig?: {
    tension: number;
    friction: number;
    mass: number;
  };
  
  // Control
  loop: boolean | number; // true, false, or number of loops
  yoyo: boolean;
  autoPlay: boolean;
  playbackRate: number;
  
  // Events
  onStart?: string; // function name or code
  onUpdate?: string;
  onComplete?: string;
}

// Filter Effect Types
export interface FilterEffectConfig {
  type: 'blur' | 'brightness' | 'contrast' | 'saturation' | 'hue' | 'sepia' | 'grayscale' | 'invert' | 'custom';
  
  // Common
  intensity: number; // 0-1 or specific range
  
  // Blur
  blurRadius?: number;
  blurType?: 'gaussian' | 'motion' | 'radial';
  
  // Color Adjustments
  brightness?: number; // -1 to 1
  contrast?: number; // -1 to 1
  saturation?: number; // -1 to 1
  hue?: number; // 0-360
  
  // Custom Filter
  customShader?: string;
  customUniforms?: Record<string, any>;
  
  // Blend
  blendMode: 'normal' | 'multiply' | 'screen' | 'overlay' | 'softLight' | 'hardLight';
}

// Lighting Types
export interface LightingConfig {
  type: 'directional' | 'point' | 'spot' | 'ambient' | 'hemisphere' | 'area';
  
  // Basic Properties
  color: string;
  intensity: number;
  
  // Position (for point, spot)
  position?: { x: number; y: number; z: number };
  
  // Direction (for directional, spot)
  target?: { x: number; y: number; z: number };
  
  // Spot Light Specific
  angle?: number; // radians
  penumbra?: number; // 0-1
  decay?: number;
  distance?: number;
  
  // Shadows
  castShadow: boolean;
  shadowMapSize: number;
  shadowBias: number;
  shadowRadius: number;
  
  // Hemisphere Light Specific
  groundColor?: string;
  
  // Area Light Specific (if supported)
  width?: number;
  height?: number;
}

// Environment Types
export interface EnvironmentConfig {
  type: 'skybox' | 'hdri' | 'procedural' | 'gradient';
  
  // Skybox
  skyboxTextures?: {
    px: string; py: string; pz: string;
    nx: string; ny: string; nz: string;
  };
  
  // HDRI
  hdriUrl?: string;
  hdriIntensity?: number;
  hdriRotation?: number;
  
  // Procedural Sky
  sunPosition?: { x: number; y: number; z: number };
  turbidity?: number;
  rayleigh?: number;
  mieCoefficient?: number;
  mieDirectionalG?: number;
  
  // Gradient Sky
  topColor?: string;
  bottomColor?: string;
  
  // Fog
  fog?: {
    enabled: boolean;
    type: 'linear' | 'exponential';
    color: string;
    near: number;
    far: number;
    density?: number; // for exponential fog
  };
  
  // Ground
  ground?: {
    enabled: boolean;
    color: string;
    roughness: number;
    metalness: number;
    size: number;
  };
}

// Sound Types
export interface SoundConfig {
  // Source
  url?: string;
  type: 'positional' | 'ambient' | 'ui';
  
  // Playback
  volume: number; // 0-1
  pitch: number; // 0.5-2
  loop: boolean;
  autoPlay: boolean;
  
  // Positional Audio
  position?: { x: number; y: number; z: number };
  maxDistance: number;
  rolloffFactor: number;
  refDistance: number;
  
  // Effects
  reverb?: {
    enabled: boolean;
    roomSize: number;
    decay: number;
    wetness: number;
  };
  
  // Control
  fadeIn: number; // seconds
  fadeOut: number; // seconds
}

// Physics Types
export interface PhysicsConfig {
  // World Settings
  gravity: { x: number; y: number; z: number };
  timeStep: number;
  
  // Body Properties
  bodyType: 'static' | 'dynamic' | 'kinematic';
  mass: number;
  friction: number;
  restitution: number; // bounciness
  
  // Shape
  shapeType: 'box' | 'sphere' | 'cylinder' | 'capsule' | 'mesh' | 'heightfield';
  shapeSize: { x: number; y: number; z: number };
  
  // Constraints
  constraints?: Array<{
    type: 'fixed' | 'hinge' | 'slider' | 'spring';
    targetBody?: string;
    pivot?: { x: number; y: number; z: number };
    axis?: { x: number; y: number; z: number };
  }>;
  
  // Advanced
  linearDamping: number;
  angularDamping: number;
  sleepSpeedLimit: number;
  sleepTimeLimit: number;
}

// Shader Types
export interface ShaderConfig {
  type: 'vertex' | 'fragment' | 'compute';
  
  // Shader Code
  vertexShader?: string;
  fragmentShader?: string;
  computeShader?: string;
  
  // Uniforms
  uniforms: Record<string, {
    type: 'float' | 'vec2' | 'vec3' | 'vec4' | 'int' | 'bool' | 'sampler2D' | 'samplerCube';
    value: any;
    min?: number;
    max?: number;
    step?: number;
  }>;
  
  // Attributes (for vertex shaders)
  attributes?: Record<string, {
    type: 'float' | 'vec2' | 'vec3' | 'vec4';
    value: number[];
  }>;
  
  // Defines
  defines?: Record<string, string | number | boolean>;
  
  // Advanced
  transparent?: boolean;
  depthTest?: boolean;
  depthWrite?: boolean;
  blending?: 'normal' | 'additive' | 'subtractive' | 'multiply';
}

// Union type for all artifact configs
export type ArtifactConfig = 
  | ParticleSystemConfig
  | GradientConfig
  | Model3DConfig
  | MaterialConfig
  | TextureConfig
  | AnimationConfig
  | FilterEffectConfig
  | LightingConfig
  | EnvironmentConfig
  | SoundConfig
  | PhysicsConfig
  | ShaderConfig;

// Artifact metadata
export interface ArtifactMetadata {
  id: string;
  name: string;
  type: ArtifactType;
  description?: string;
  tags?: string[];
  thumbnail?: string;
  createdAt: Date;
  updatedAt: Date;
  version: string;
}

// Complete artifact definition
export interface Artifact {
  metadata: ArtifactMetadata;
  config: ArtifactConfig;
}