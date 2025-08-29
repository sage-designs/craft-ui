import type { Artifact, ArtifactType, ParticleSystemConfig, GradientConfig } from '@/components/design-editor/artifact-editors/types';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class ArtifactService {
  private static instance: ArtifactService;

  static getInstance(): ArtifactService {
    if (!ArtifactService.instance) {
      ArtifactService.instance = new ArtifactService();
    }
    return ArtifactService.instance;
  }

  validateArtifact(artifact: Artifact): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Basic metadata validation
    if (!artifact.metadata.name?.trim()) {
      errors.push('Artifact name is required');
    }

    if (!artifact.metadata.type) {
      errors.push('Artifact type is required');
    }

    // Type-specific validation
    switch (artifact.metadata.type) {
      case 'particle-system':
        this.validateParticleSystem(artifact.config as ParticleSystemConfig, errors, warnings);
        break;
      case 'gradient':
        this.validateGradient(artifact.config as GradientConfig, errors, warnings);
        break;
      case 'animation':
        this.validateAnimation(artifact.config as any, errors, warnings);
        break;
      case 'shader':
        this.validateShader(artifact.config as any, errors, warnings);
        break;
      case '3d-model':
        this.validateModel3D(artifact.config as any, errors, warnings);
        break;
      case 'lighting':
        this.validateLighting(artifact.config as any, errors, warnings);
        break;
      case 'environment':
        this.validateEnvironment(artifact.config as any, errors, warnings);
        break;
      // Add other type validations as needed
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  private validateParticleSystem(config: ParticleSystemConfig, errors: string[], warnings: string[]) {
    if (config.emissionRate <= 0) {
      errors.push('Emission rate must be greater than 0');
    }

    if (config.maxParticles <= 0) {
      errors.push('Max particles must be greater than 0');
    }

    if (config.maxParticles > 10000) {
      warnings.push('High particle count may impact performance');
    }

    if (config.lifetime.min >= config.lifetime.max) {
      errors.push('Minimum lifetime must be less than maximum lifetime');
    }

    if (config.startSize <= 0 || config.endSize <= 0) {
      errors.push('Particle sizes must be greater than 0');
    }
  }

  private validateGradient(config: GradientConfig, errors: string[], warnings: string[]) {
    if (!config.colors || config.colors.length < 2) {
      errors.push('Gradient must have at least 2 colors');
    }

    if (config.colors) {
      const positions = config.colors.map(c => c.position);
      const sortedPositions = [...positions].sort((a, b) => a - b);
      
      if (positions.some(p => p < 0 || p > 1)) {
        errors.push('Color positions must be between 0 and 1');
      }

      if (config.colors.some(c => !c.color || !/^#[0-9A-Fa-f]{6}$/.test(c.color))) {
        errors.push('Invalid color format - use hex colors (#RRGGBB)');
      }
    }

    if (config.type === 'linear' && config.angle !== undefined && (config.angle < 0 || config.angle > 360)) {
      warnings.push('Angle should be between 0 and 360 degrees');
    }
  }

  private validateAnimation(config: any, errors: string[], warnings: string[]) {
    if (!config.type) {
      errors.push('Animation type is required');
    }

    if (config.type === 'keyframe') {
      if (!config.keyframes || config.keyframes.length < 2) {
        errors.push('Keyframe animation must have at least 2 keyframes');
      }

      if (config.keyframes) {
        config.keyframes.forEach((kf: any, index: number) => {
          if (typeof kf.time !== 'number' || kf.time < 0 || kf.time > 1) {
            errors.push(`Keyframe ${index + 1}: time must be between 0 and 1`);
          }
          if (!kf.values || typeof kf.values !== 'object') {
            errors.push(`Keyframe ${index + 1}: values object is required`);
          }
        });
      }
    }

    if (config.duration && config.duration <= 0) {
      errors.push('Animation duration must be greater than 0');
    }

    if (config.duration && config.duration > 60000) {
      warnings.push('Very long animation duration may impact performance');
    }
  }

  private validateShader(config: any, errors: string[], warnings: string[]) {
    if (!config.type) {
      errors.push('Shader type is required');
    }

    if (config.type === 'fragment' && !config.fragmentShader) {
      errors.push('Fragment shader code is required');
    }

    if (config.type === 'vertex' && !config.vertexShader) {
      errors.push('Vertex shader code is required');
    }

    if (config.fragmentShader && !config.fragmentShader.includes('gl_FragColor')) {
      warnings.push('Fragment shader should set gl_FragColor');
    }

    if (config.vertexShader && !config.vertexShader.includes('gl_Position')) {
      warnings.push('Vertex shader should set gl_Position');
    }

    if (config.uniforms) {
      Object.entries(config.uniforms).forEach(([name, uniform]: [string, any]) => {
        if (!uniform.type) {
          errors.push(`Uniform '${name}': type is required`);
        }
        if (uniform.value === undefined) {
          errors.push(`Uniform '${name}': value is required`);
        }
      });
    }
  }

  private validateModel3D(config: any, errors: string[], warnings: string[]) {
    if (!config.modelType) {
      errors.push('Model type is required');
    }

    if (config.modelType === 'primitive' && !config.primitiveType) {
      errors.push('Primitive type is required for primitive models');
    }

    if (config.modelType !== 'primitive' && !config.modelUrl) {
      errors.push('Model URL is required for non-primitive models');
    }

    if (config.physics && config.physics.mass <= 0) {
      errors.push('Physics mass must be greater than 0');
    }

    if (config.scale) {
      ['x', 'y', 'z'].forEach(axis => {
        if (config.scale[axis] <= 0) {
          errors.push(`Scale ${axis} must be greater than 0`);
        }
      });
    }
  }

  private validateLighting(config: any, errors: string[], warnings: string[]) {
    if (!config.type) {
      errors.push('Light type is required');
    }

    if (!config.color || !/^#[0-9A-Fa-f]{6}$/.test(config.color)) {
      errors.push('Valid light color is required');
    }

    if (config.intensity < 0) {
      errors.push('Light intensity cannot be negative');
    }

    if (config.intensity > 10) {
      warnings.push('Very high light intensity may cause overexposure');
    }

    if (config.type === 'spot') {
      if (!config.angle || config.angle <= 0 || config.angle > Math.PI) {
        errors.push('Spot light angle must be between 0 and π radians');
      }
    }

    if (config.castShadow && config.shadowMapSize) {
      if (config.shadowMapSize > 4096) {
        warnings.push('Large shadow map size may impact performance');
      }
    }
  }

  private validateEnvironment(config: any, errors: string[], warnings: string[]) {
    if (!config.type) {
      errors.push('Environment type is required');
    }

    if (config.type === 'skybox' && config.skyboxTextures) {
      const requiredFaces = ['px', 'nx', 'py', 'ny', 'pz', 'nz'];
      const missingFaces = requiredFaces.filter(face => !config.skyboxTextures[face]);
      if (missingFaces.length > 0) {
        warnings.push(`Missing skybox textures: ${missingFaces.join(', ')}`);
      }
    }

    if (config.type === 'hdri' && !config.hdriUrl) {
      errors.push('HDRI URL is required for HDRI environment');
    }

    if (config.fog && config.fog.enabled) {
      if (config.fog.type === 'linear') {
        if (config.fog.near >= config.fog.far) {
          errors.push('Fog near distance must be less than far distance');
        }
      }
      if (config.fog.type === 'exponential' && config.fog.density <= 0) {
        errors.push('Fog density must be greater than 0');
      }
    }
  }

  generateCode(artifact: Artifact, format: string): string {
    switch (artifact.metadata.type) {
      case 'particle-system':
        return this.generateParticleSystemCode(artifact.config as ParticleSystemConfig, format);
      case 'gradient':
        return this.generateGradientCode(artifact.config as GradientConfig, format);
      default:
        return JSON.stringify(artifact.config, null, 2);
    }
  }

  private generateParticleSystemCode(config: ParticleSystemConfig, format: string): string {
    switch (format) {
      case 'threejs':
        return this.generateThreeJSParticleCode(config);
      case 'pixijs':
        return this.generatePixiJSParticleCode(config);
      case 'babylonjs':
        return this.generateBabylonJSParticleCode(config);
      case 'json':
        return JSON.stringify(config, null, 2);
      default:
        return JSON.stringify(config, null, 2);
    }
  }

  private generateThreeJSParticleCode(config: ParticleSystemConfig): string {
    return `// Three.js Particle System
import * as THREE from 'three';

class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.geometry = new THREE.BufferGeometry();
    this.material = new THREE.PointsMaterial({
      color: '${config.startColor}',
      size: ${config.startSize},
      transparent: true,
      opacity: ${config.startAlpha},
      blending: THREE.${config.blendMode === 'add' ? 'AdditiveBlending' : 'NormalBlending'}
    });
    
    this.particleSystem = new THREE.Points(this.geometry, this.material);
    this.scene.add(this.particleSystem);
    
    this.emissionRate = ${config.emissionRate};
    this.maxParticles = ${config.maxParticles};
    this.lastEmission = 0;
  }
  
  update(deltaTime) {
    // Emit new particles
    this.lastEmission += deltaTime;
    const emissionInterval = 1000 / this.emissionRate;
    
    while (this.lastEmission >= emissionInterval && this.particles.length < this.maxParticles) {
      this.emitParticle();
      this.lastEmission -= emissionInterval;
    }
    
    // Update existing particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.life += deltaTime;
      
      if (particle.life >= particle.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      
      // Update position
      particle.velocity.y += ${config.gravity?.y || 0} * deltaTime;
      particle.position.add(particle.velocity.clone().multiplyScalar(deltaTime));
      
      // Apply friction
      particle.velocity.multiplyScalar(${config.friction || 1});
      
      // Update visual properties
      const lifeRatio = particle.life / particle.maxLife;
      particle.size = THREE.MathUtils.lerp(${config.startSize}, ${config.endSize}, lifeRatio);
      particle.alpha = THREE.MathUtils.lerp(${config.startAlpha}, ${config.endAlpha}, lifeRatio);
    }
    
    this.updateGeometry();
  }
  
  emitParticle() {
    const particle = {
      position: new THREE.Vector3(
        ${config.position.x} + (Math.random() - 0.5) * ${config.positionVariance.x * 2},
        ${config.position.y} + (Math.random() - 0.5) * ${config.positionVariance.y * 2},
        ${config.position.z !== undefined ? config.position.z : 0} + (Math.random() - 0.5) * ${config.positionVariance.z !== undefined ? config.positionVariance.z * 2 : 0}
      ),
      velocity: new THREE.Vector3(
        ${config.velocity.x} + (Math.random() - 0.5) * ${config.velocityVariance.x * 2},
        ${config.velocity.y} + (Math.random() - 0.5) * ${config.velocityVariance.y * 2},
        ${config.velocity.z !== undefined ? config.velocity.z : 0} + (Math.random() - 0.5) * ${config.velocityVariance.z !== undefined ? config.velocityVariance.z * 2 : 0}
      ),
      life: 0,
      maxLife: ${config.lifetime.min} + Math.random() * ${config.lifetime.max - config.lifetime.min},
      size: ${config.startSize},

    };
    
    this.particles.push(particle);
  }
  
  updateGeometry() {
    const positions = new Float32Array(this.particles.length * 3);
    const colors = new Float32Array(this.particles.length * 3);
    const sizes = new Float32Array(this.particles.length);
    
    for (let i = 0; i < this.particles.length; i++) {
      const particle = this.particles[i];
      
      positions[i * 3] = particle.position.x;
      positions[i * 3 + 1] = particle.position.y;
      positions[i * 3 + 2] = particle.position.z;
      
      // Color interpolation would go here
      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = 1.0;
      colors[i * 3 + 2] = 1.0;
      
      sizes[i] = particle.size;
    }
    
    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  }
}

export default ParticleSystem;`;
  }

  private generatePixiJSParticleCode(config: ParticleSystemConfig): string {
    return `// PixiJS Particle System
import * as PIXI from 'pixi.js';

class ParticleSystem extends PIXI.Container {
  constructor() {
    super();
    this.particles = [];
    this.emissionRate = ${config.emissionRate};
    this.maxParticles = ${config.maxParticles};
    this.lastEmission = 0;
  }
  
  update(deltaTime) {
    // Emit new particles
    this.lastEmission += deltaTime;
    const emissionInterval = 1000 / this.emissionRate;
    
    while (this.lastEmission >= emissionInterval && this.particles.length < this.maxParticles) {
      this.emitParticle();
      this.lastEmission -= emissionInterval;
    }
    
    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.update(deltaTime);
      
      if (particle.isDead()) {
        this.removeChild(particle.sprite);
        this.particles.splice(i, 1);
      }
    }
  }
  
  emitParticle() {
    const particle = new Particle({
      x: ${config.position.x} + (Math.random() - 0.5) * ${config.positionVariance.x * 2},
      y: ${config.position.y} + (Math.random() - 0.5) * ${config.positionVariance.y * 2},
      vx: ${config.velocity.x} + (Math.random() - 0.5) * ${config.velocityVariance.x * 2},
      vy: ${config.velocity.y} + (Math.random() - 0.5) * ${config.velocityVariance.y * 2},
      life: ${config.lifetime.min} + Math.random() * ${config.lifetime.max - config.lifetime.min},
      startSize: ${config.startSize},
      endSize: ${config.endSize},
      startAlpha: ${config.startAlpha},
      endAlpha: ${config.endAlpha}
    });
    
    this.addChild(particle.sprite);
    this.particles.push(particle);
  }
}

export default ParticleSystem;`;
  }

  private generateBabylonJSParticleCode(config: ParticleSystemConfig): string {
    return `// Babylon.js Particle System
import * as BABYLON from 'babylonjs';

export function createParticleSystem(scene) {
  const particleSystem = new BABYLON.ParticleSystem("particles", ${config.maxParticles}, scene);
  
  // Texture
  particleSystem.particleTexture = new BABYLON.Texture("${config.texture || 'flare.png'}", scene);
  
  // Position
  particleSystem.emitter = new BABYLON.Vector3(${config.position.x}, ${config.position.y}, ${config.position.z});
  particleSystem.minEmitBox = new BABYLON.Vector3(-${config.positionVariance.x}, -${config.positionVariance.y}, -${config.positionVariance.z});
  particleSystem.maxEmitBox = new BABYLON.Vector3(${config.positionVariance.x}, ${config.positionVariance.y}, ${config.positionVariance.z});
  
  // Colors
  particleSystem.color1 = BABYLON.Color3.FromHexString("${config.startColor}");
  particleSystem.color2 = BABYLON.Color3.FromHexString("${config.endColor}");
  particleSystem.colorDead = new BABYLON.Color3(0, 0, 0);
  
  // Size
  particleSystem.minSize = ${config.endSize};
  particleSystem.maxSize = ${config.startSize};
  
  // Life time
  particleSystem.minLifeTime = ${config.lifetime.min};
  particleSystem.maxLifeTime = ${config.lifetime.max};
  
  // Emission rate
  particleSystem.emitRate = ${config.emissionRate};
  
  // Blend mode
  particleSystem.blendMode = BABYLON.ParticleSystem.${config.blendMode === 'add' ? 'BLENDMODE_ADD' : 'BLENDMODE_ONEONE'};
  
  // Direction
  particleSystem.direction1 = new BABYLON.Vector3(
    ${config.velocity.x - config.velocityVariance.x}, 
    ${config.velocity.y - config.velocityVariance.y}, 
    ${config.velocity.z !== undefined ? config.velocity.z : 0 - (config.velocityVariance.z || 0)}
  );
  particleSystem.direction2 = new BABYLON.Vector3(
    ${config.velocity.x + config.velocityVariance.x}, 
    ${config.velocity.y + config.velocityVariance.y}, 
    ${config.velocity.z !== undefined ? config.velocity.z : 0 + (config.velocityVariance.z || 0)}
  );
  
  // Gravity
  particleSystem.gravity = new BABYLON.Vector3(${config.gravity?.x || 0}, ${config.gravity?.y || 0}, ${config.gravity?.z || 0});
  
  return particleSystem;
}`;
  }

  private generateGradientCode(config: GradientConfig, format: string): string {
    switch (format) {
      case 'css':
        return this.generateCSSGradient(config);
      case 'svg':
        return this.generateSVGGradient(config);
      case 'canvas':
        return this.generateCanvasGradient(config);
      case 'webgl':
        return this.generateWebGLGradient(config);
      case 'json':
        return JSON.stringify(config, null, 2);
      default:
        return this.generateCSSGradient(config);
    }
  }

  private generateCSSGradient(config: GradientConfig): string {
    const colorStops = config.colors
      .sort((a, b) => a.position - b.position)
      .map(color => {
        const alpha = color.alpha !== undefined ? color.alpha : 1;
        const colorWithAlpha = alpha < 1 
          ? `${color.color}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`
          : color.color;
        return `${colorWithAlpha} ${(color.position * 100).toFixed(1)}%`;
      })
      .join(', ');

    switch (config.type) {
      case 'linear':
        return `background: linear-gradient(${config.angle || 0}deg, ${colorStops});`;
      case 'radial':
        const centerX = ((config.centerX || 0.5) * 100).toFixed(1);
        const centerY = ((config.centerY || 0.5) * 100).toFixed(1);
        return `background: radial-gradient(circle at ${centerX}% ${centerY}%, ${colorStops});`;
      case 'conic':
        const cCenterX = ((config.centerX || 0.5) * 100).toFixed(1);
        const cCenterY = ((config.centerY || 0.5) * 100).toFixed(1);
        return `background: conic-gradient(from ${config.angle || 0}deg at ${cCenterX}% ${cCenterY}%, ${colorStops});`;
      default:
        return `background: linear-gradient(${config.angle || 0}deg, ${colorStops});`;
    }
  }

  private generateSVGGradient(config: GradientConfig): string {
    const stops = config.colors
      .sort((a, b) => a.position - b.position)
      .map(color => 
        `<stop offset="${(color.position * 100).toFixed(1)}%" stop-color="${color.color}" stop-opacity="${color.alpha || 1}" />`
      )
      .join('\n    ');

    switch (config.type) {
      case 'linear':
        const angle = (config.angle || 0) * Math.PI / 180;
        const x1 = 50 + 50 * Math.cos(angle + Math.PI);
        const y1 = 50 + 50 * Math.sin(angle + Math.PI);
        const x2 = 50 + 50 * Math.cos(angle);
        const y2 = 50 + 50 * Math.sin(angle);
        
        return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
  <defs>
    <linearGradient id="gradient" x1="${x1.toFixed(1)}%" y1="${y1.toFixed(1)}%" x2="${x2.toFixed(1)}%" y2="${y2.toFixed(1)}%">
      ${stops}
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#gradient)" />
</svg>`;

      case 'radial':
        const cx = ((config.centerX || 0.5) * 100).toFixed(1);
        const cy = ((config.centerY || 0.5) * 100).toFixed(1);
        
        return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
  <defs>
    <radialGradient id="gradient" cx="${cx}%" cy="${cy}%">
      ${stops}
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#gradient)" />
</svg>`;

      default:
        return this.generateSVGGradient({ ...config, type: 'linear' });
    }
  }

  private generateCanvasGradient(config: GradientConfig): string {
    const colorStops = config.colors
      .sort((a, b) => a.position - b.position)
      .map(color => `gradient.addColorStop(${color.position}, '${color.color}');`)
      .join('\n  ');

    switch (config.type) {
      case 'linear':
        const angle = (config.angle || 0) * Math.PI / 180;
        return `// Canvas Linear Gradient
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const gradient = ctx.createLinearGradient(
  canvas.width * 0.5 + canvas.width * 0.5 * Math.cos(${angle} + Math.PI),
  canvas.height * 0.5 + canvas.height * 0.5 * Math.sin(${angle} + Math.PI),
  canvas.width * 0.5 + canvas.width * 0.5 * Math.cos(${angle}),
  canvas.height * 0.5 + canvas.height * 0.5 * Math.sin(${angle})
);

${colorStops}

ctx.fillStyle = gradient;
ctx.fillRect(0, 0, canvas.width, canvas.height);`;

      case 'radial':
        const centerX = config.centerX || 0.5;
        const centerY = config.centerY || 0.5;
        
        return `// Canvas Radial Gradient
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const gradient = ctx.createRadialGradient(
  canvas.width * ${centerX}, canvas.height * ${centerY}, 0,
  canvas.width * ${centerX}, canvas.height * ${centerY}, Math.max(canvas.width, canvas.height) * 0.5
);

${colorStops}

ctx.fillStyle = gradient;
ctx.fillRect(0, 0, canvas.width, canvas.height);`;

      default:
        return this.generateCanvasGradient({ ...config, type: 'linear' });
    }
  }

  private generateWebGLGradient(config: GradientConfig): string {
    return `// WebGL Gradient Shader
const vertexShaderSource = \`
attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
  v_uv = (a_position + 1.0) * 0.5;
}
\`;

const fragmentShaderSource = \`
precision mediump float;
varying vec2 v_uv;

vec3 gradient(float t) {
  // Color interpolation based on your gradient stops
  ${config.colors.map((color, index) => {
    const r = parseInt(color.color.slice(1, 3), 16) / 255;
    const g = parseInt(color.color.slice(3, 5), 16) / 255;
    const b = parseInt(color.color.slice(5, 7), 16) / 255;
    return `  if (t <= ${color.position.toFixed(3)}) return vec3(${r.toFixed(3)}, ${g.toFixed(3)}, ${b.toFixed(3)});`;
  }).join('\n')}
  return vec3(1.0);
}

void main() {
  ${config.type === 'linear' 
    ? `float t = dot(v_uv, vec2(cos(${(config.angle || 0) * Math.PI / 180}), sin(${(config.angle || 0) * Math.PI / 180})));`
    : `float t = distance(v_uv, vec2(${config.centerX || 0.5}, ${config.centerY || 0.5}));`
  }
  gl_FragColor = vec4(gradient(t), 1.0);
}
\`;`;
  }

  generatePreview(artifact: Artifact): string {
    switch (artifact.metadata.type) {
      case 'gradient':
        return this.generateCSSGradient(artifact.config as GradientConfig);
      case 'particle-system':
        // Return a data URL for particle preview or placeholder
        return 'data:image/svg+xml;base64,' + btoa(`
          <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
            <rect width="200" height="200" fill="#000"/>
            <circle cx="100" cy="100" r="3" fill="${(artifact.config as ParticleSystemConfig).startColor}" opacity="0.8"/>
            <circle cx="90" cy="80" r="2" fill="${(artifact.config as ParticleSystemConfig).startColor}" opacity="0.6"/>
            <circle cx="110" cy="120" r="4" fill="${(artifact.config as ParticleSystemConfig).startColor}" opacity="0.7"/>
            <circle cx="85" cy="110" r="2" fill="${(artifact.config as ParticleSystemConfig).startColor}" opacity="0.5"/>
            <circle cx="115" cy="90" r="3" fill="${(artifact.config as ParticleSystemConfig).startColor}" opacity="0.9"/>
          </svg>
        `);
      default:
        return '';
    }
  }

  exportArtifact(artifact: Artifact, format: 'json' | 'code' = 'json'): Blob {
    if (format === 'json') {
      return new Blob([JSON.stringify(artifact, null, 2)], { type: 'application/json' });
    } else {
      const code = this.generateCode(artifact, 'json');
      return new Blob([code], { type: 'text/plain' });
    }
  }

  importArtifact(file: File): Promise<Artifact> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const artifact = JSON.parse(e.target?.result as string) as Artifact;
          const validation = this.validateArtifact(artifact);
          
          if (!validation.isValid) {
            reject(new Error(`Invalid artifact: ${validation.errors.join(', ')}`));
            return;
          }
          
          resolve(artifact);
        } catch (error) {
          reject(new Error('Failed to parse artifact file'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }
}