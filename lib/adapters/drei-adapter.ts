import { BaseLibraryAdapter } from './base-adapter';
import { BaseProperty } from '../stores/design-editor-store';

export class DreiAdapter extends BaseLibraryAdapter {
  library = 'drei' as const;

  // Drei component mappings
  private dreiComponents = {
    // Cameras
    perspectiveCamera: 'PerspectiveCamera',
    orthographicCamera: 'OrthographicCamera',
    
    // Controls
    orbitControls: 'OrbitControls',
    flyControls: 'FlyControls',
    firstPersonControls: 'FirstPersonControls',
    pointerLockControls: 'PointerLockControls',
    trackballControls: 'TrackballControls',
    transformControls: 'TransformControls',
    
    // Shapes
    box: 'Box',
    sphere: 'Sphere',
    cylinder: 'Cylinder',
    cone: 'Cone',
    plane: 'Plane',
    circle: 'Circle',
    ring: 'Ring',
    torus: 'Torus',
    torusKnot: 'TorusKnot',
    
    // Text
    text: 'Text',
    text3D: 'Text3D',
    
    // Loaders
    gltf: 'useGLTF',
    fbx: 'useFBX',
    texture: 'useTexture',
    
    // Environment
    environment: 'Environment',
    sky: 'Sky',
    stars: 'Stars',
    cloud: 'Cloud',
    
    // Effects
    sparkles: 'Sparkles',
    float: 'Float',
    wobble: 'Wobble',
    
    // Helpers
    grid: 'Grid',
    axes: 'Axes',
    wireframe: 'Wireframe',
    edges: 'Edges',
    
    // Staging
    stage: 'Stage',
    backdrop: 'Backdrop',
    lightformer: 'Lightformer',
    
    // Materials
    meshReflectorMaterial: 'MeshReflectorMaterial',
    meshWobbleMaterial: 'MeshWobbleMaterial',
    meshDistortMaterial: 'MeshDistortMaterial',
    shaderMaterial: 'shaderMaterial',
  };

  private environmentPresets = [
    'sunset', 'dawn', 'night', 'warehouse', 'forest', 'apartment', 'studio', 'city', 'park', 'lobby'
  ];

  getProperties(): Record<string, BaseProperty> {
    return {
      // Component Selection
      componentType: this.createProperty(
        'componentType',
        'Component Type',
        'layout',
        'select',
        'box',
        {
          options: Object.entries(this.dreiComponents).map(([key, value]) => ({
            label: value,
            value: key,
          })),
        }
      ),

      // Transform Properties (inherited from R3F)
      positionX: this.createProperty(
        'positionX',
        'Position X',
        'layout',
        'number',
        0,
        {
          min: -50,
          max: 50,
          step: 0.1,
          unit: 'units',
        }
      ),

      positionY: this.createProperty(
        'positionY',
        'Position Y',
        'layout',
        'number',
        0,
        {
          min: -50,
          max: 50,
          step: 0.1,
          unit: 'units',
        }
      ),

      positionZ: this.createProperty(
        'positionZ',
        'Position Z',
        'layout',
        'number',
        0,
        {
          min: -50,
          max: 50,
          step: 0.1,
          unit: 'units',
        }
      ),

      rotationX: this.createProperty(
        'rotationX',
        'Rotation X',
        'transforms',
        'range',
        0,
        {
          min: 0,
          max: 360,
          step: 1,
          unit: '°',
        }
      ),

      rotationY: this.createProperty(
        'rotationY',
        'Rotation Y',
        'transforms',
        'range',
        0,
        {
          min: 0,
          max: 360,
          step: 1,
          unit: '°',
        }
      ),

      rotationZ: this.createProperty(
        'rotationZ',
        'Rotation Z',
        'transforms',
        'range',
        0,
        {
          min: 0,
          max: 360,
          step: 1,
          unit: '°',
        }
      ),

      scale: this.createProperty(
        'scale',
        'Scale',
        'transforms',
        'number',
        1,
        {
          min: 0.1,
          max: 10,
          step: 0.1,
        }
      ),

      // Shape Properties
      args: this.createProperty(
        'args',
        'Arguments',
        'layout',
        'string',
        '[1, 1, 1]',
        {
          placeholder: 'Enter array of arguments, e.g., [1, 1, 1]',
        }
      ),

      // Material Properties
      color: this.createProperty(
        'color',
        'Color',
        'colors',
        'color',
        '#ffffff'
      ),

      // Text Properties
      text: this.createProperty(
        'text',
        'Text Content',
        'typography',
        'string',
        'Hello World',
        {
          placeholder: 'Enter text content',
        }
      ),

      font: this.createProperty(
        'font',
        'Font',
        'typography',
        'string',
        '',
        {
          placeholder: 'Enter font URL or path',
        }
      ),

      fontSize: this.createProperty(
        'fontSize',
        'Font Size',
        'typography',
        'number',
        1,
        {
          min: 0.1,
          max: 10,
          step: 0.1,
          unit: 'units',
        }
      ),

      letterSpacing: this.createProperty(
        'letterSpacing',
        'Letter Spacing',
        'typography',
        'number',
        0,
        {
          min: -0.5,
          max: 1,
          step: 0.01,
          unit: 'units',
        }
      ),

      lineHeight: this.createProperty(
        'lineHeight',
        'Line Height',
        'typography',
        'number',
        1,
        {
          min: 0.5,
          max: 3,
          step: 0.1,
        }
      ),

      textAlign: this.createProperty(
        'textAlign',
        'Text Align',
        'typography',
        'select',
        'left',
        {
          options: [
            { label: 'Left', value: 'left' },
            { label: 'Center', value: 'center' },
            { label: 'Right', value: 'right' },
            { label: 'Justify', value: 'justify' },
          ],
        }
      ),

      // Environment Properties
      environmentPreset: this.createProperty(
        'environmentPreset',
        'Environment Preset',
        'effects',
        'select',
        'sunset',
        {
          options: this.environmentPresets.map(preset => ({
            label: preset.charAt(0).toUpperCase() + preset.slice(1),
            value: preset,
          })),
        }
      ),

      environmentIntensity: this.createProperty(
        'environmentIntensity',
        'Environment Intensity',
        'effects',
        'range',
        1,
        {
          min: 0,
          max: 3,
          step: 0.1,
        }
      ),

      environmentBackground: this.createProperty(
        'environmentBackground',
        'Environment Background',
        'effects',
        'boolean',
        false
      ),

      // Sky Properties
      skyDistance: this.createProperty(
        'skyDistance',
        'Sky Distance',
        'effects',
        'number',
        450000,
        {
          min: 1000,
          max: 1000000,
          step: 1000,
          unit: 'units',
        }
      ),

      skyTurbidity: this.createProperty(
        'skyTurbidity',
        'Sky Turbidity',
        'effects',
        'range',
        10,
        {
          min: 0,
          max: 20,
          step: 0.1,
        }
      ),

      skyRayleigh: this.createProperty(
        'skyRayleigh',
        'Sky Rayleigh',
        'effects',
        'range',
        3,
        {
          min: 0,
          max: 10,
          step: 0.1,
        }
      ),

      skyMieCoefficient: this.createProperty(
        'skyMieCoefficient',
        'Sky Mie Coefficient',
        'effects',
        'range',
        0.005,
        {
          min: 0,
          max: 0.1,
          step: 0.001,
        }
      ),

      skyMieDirectionalG: this.createProperty(
        'skyMieDirectionalG',
        'Sky Mie Directional G',
        'effects',
        'range',
        0.7,
        {
          min: 0,
          max: 1,
          step: 0.01,
        }
      ),

      // Stars Properties
      starsRadius: this.createProperty(
        'starsRadius',
        'Stars Radius',
        'effects',
        'number',
        100,
        {
          min: 10,
          max: 1000,
          step: 10,
          unit: 'units',
        }
      ),

      starsDepth: this.createProperty(
        'starsDepth',
        'Stars Depth',
        'effects',
        'number',
        50,
        {
          min: 10,
          max: 200,
          step: 5,
          unit: 'units',
        }
      ),

      starsCount: this.createProperty(
        'starsCount',
        'Stars Count',
        'effects',
        'number',
        5000,
        {
          min: 100,
          max: 20000,
          step: 100,
        }
      ),

      starsFactor: this.createProperty(
        'starsFactor',
        'Stars Factor',
        'effects',
        'range',
        4,
        {
          min: 1,
          max: 10,
          step: 0.1,
        }
      ),

      starsSaturation: this.createProperty(
        'starsSaturation',
        'Stars Saturation',
        'effects',
        'range',
        0,
        {
          min: 0,
          max: 1,
          step: 0.01,
        }
      ),

      starsFade: this.createProperty(
        'starsFade',
        'Stars Fade',
        'effects',
        'boolean',
        false
      ),

      // Cloud Properties
      cloudOpacity: this.createProperty(
        'cloudOpacity',
        'Cloud Opacity',
        'effects',
        'range',
        0.5,
        {
          min: 0,
          max: 1,
          step: 0.01,
        }
      ),

      cloudSpeed: this.createProperty(
        'cloudSpeed',
        'Cloud Speed',
        'effects',
        'range',
        0.4,
        {
          min: 0,
          max: 2,
          step: 0.1,
        }
      ),

      cloudWidth: this.createProperty(
        'cloudWidth',
        'Cloud Width',
        'effects',
        'number',
        10,
        {
          min: 1,
          max: 50,
          step: 1,
          unit: 'units',
        }
      ),

      cloudDepth: this.createProperty(
        'cloudDepth',
        'Cloud Depth',
        'effects',
        'number',
        1.5,
        {
          min: 0.1,
          max: 10,
          step: 0.1,
          unit: 'units',
        }
      ),

      cloudSegments: this.createProperty(
        'cloudSegments',
        'Cloud Segments',
        'effects',
        'number',
        20,
        {
          min: 5,
          max: 100,
          step: 1,
        }
      ),

      // Sparkles Properties
      sparklesCount: this.createProperty(
        'sparklesCount',
        'Sparkles Count',
        'effects',
        'number',
        100,
        {
          min: 10,
          max: 1000,
          step: 10,
        }
      ),

      sparklesSize: this.createProperty(
        'sparklesSize',
        'Sparkles Size',
        'effects',
        'number',
        1,
        {
          min: 0.1,
          max: 10,
          step: 0.1,
          unit: 'units',
        }
      ),

      sparklesSpeed: this.createProperty(
        'sparklesSpeed',
        'Sparkles Speed',
        'effects',
        'range',
        1,
        {
          min: 0.1,
          max: 5,
          step: 0.1,
        }
      ),

      sparklesNoise: this.createProperty(
        'sparklesNoise',
        'Sparkles Noise',
        'effects',
        'range',
        1,
        {
          min: 0,
          max: 10,
          step: 0.1,
        }
      ),

      // Float Properties
      floatSpeed: this.createProperty(
        'floatSpeed',
        'Float Speed',
        'animations',
        'range',
        1,
        {
          min: 0.1,
          max: 5,
          step: 0.1,
        }
      ),

      floatRotationIntensity: this.createProperty(
        'floatRotationIntensity',
        'Float Rotation Intensity',
        'animations',
        'range',
        1,
        {
          min: 0,
          max: 5,
          step: 0.1,
        }
      ),

      floatFloatIntensity: this.createProperty(
        'floatFloatIntensity',
        'Float Float Intensity',
        'animations',
        'range',
        1,
        {
          min: 0,
          max: 5,
          step: 0.1,
        }
      ),

      // Controls Properties
      controlsEnabled: this.createProperty(
        'controlsEnabled',
        'Controls Enabled',
        'layout',
        'boolean',
        true
      ),

      controlsEnableZoom: this.createProperty(
        'controlsEnableZoom',
        'Enable Zoom',
        'layout',
        'boolean',
        true
      ),

      controlsEnableRotate: this.createProperty(
        'controlsEnableRotate',
        'Enable Rotate',
        'layout',
        'boolean',
        true
      ),

      controlsEnablePan: this.createProperty(
        'controlsEnablePan',
        'Enable Pan',
        'layout',
        'boolean',
        true
      ),

      controlsAutoRotate: this.createProperty(
        'controlsAutoRotate',
        'Auto Rotate',
        'animations',
        'boolean',
        false
      ),

      controlsAutoRotateSpeed: this.createProperty(
        'controlsAutoRotateSpeed',
        'Auto Rotate Speed',
        'animations',
        'range',
        2,
        {
          min: 0.1,
          max: 10,
          step: 0.1,
        }
      ),

      // Grid Properties
      gridSize: this.createProperty(
        'gridSize',
        'Grid Size',
        'layout',
        'number',
        10,
        {
          min: 1,
          max: 100,
          step: 1,
          unit: 'units',
        }
      ),

      gridDivisions: this.createProperty(
        'gridDivisions',
        'Grid Divisions',
        'layout',
        'number',
        10,
        {
          min: 1,
          max: 100,
          step: 1,
        }
      ),

      gridColorCenterLine: this.createProperty(
        'gridColorCenterLine',
        'Grid Center Line Color',
        'colors',
        'color',
        '#444444'
      ),

      gridColorGrid: this.createProperty(
        'gridColorGrid',
        'Grid Color',
        'colors',
        'color',
        '#888888'
      ),

      // Stage Properties
      stageIntensity: this.createProperty(
        'stageIntensity',
        'Stage Intensity',
        'effects',
        'range',
        1,
        {
          min: 0,
          max: 3,
          step: 0.1,
        }
      ),

      stageEnvironment: this.createProperty(
        'stageEnvironment',
        'Stage Environment',
        'effects',
        'select',
        'city',
        {
          options: this.environmentPresets.map(preset => ({
            label: preset.charAt(0).toUpperCase() + preset.slice(1),
            value: preset,
          })),
        }
      ),

      stagePreset: this.createProperty(
        'stagePreset',
        'Stage Preset',
        'effects',
        'select',
        'rembrandt',
        {
          options: [
            { label: 'Rembrandt', value: 'rembrandt' },
            { label: 'Portrait', value: 'portrait' },
            { label: 'Upfront', value: 'upfront' },
            { label: 'Soft', value: 'soft' },
          ],
        }
      ),

      stageShadows: this.createProperty(
        'stageShadows',
        'Stage Shadows',
        'effects',
        'boolean',
        true
      ),

      // Model Loading Properties
      modelUrl: this.createProperty(
        'modelUrl',
        'Model URL',
        'layout',
        'string',
        '',
        {
          placeholder: 'Enter GLTF/GLB model URL',
        }
      ),

      // Visibility
      visible: this.createProperty(
        'visible',
        'Visible',
        'layout',
        'boolean',
        true
      ),
    };
  }

  generateStyles(properties: Record<string, BaseProperty>): string {
    const config = this.buildDreiConfig(properties);
    return this.generateDreiJSX(config);
  }

  parseStyles(styles: string): Record<string, BaseProperty> {
    const properties = this.getProperties();
    
    try {
      const config = this.parseDreiJSX(styles);
      
      Object.entries(config).forEach(([key, value]) => {
        if (properties[key]) {
          properties[key].value = value;
        }
      });
    } catch (error) {
      console.error('Failed to parse Drei configuration:', error);
    }

    return properties;
  }

  generateCSS(properties: Record<string, BaseProperty>): string {
    // Drei doesn't use CSS, return empty or equivalent transforms
    return '/* Drei components don\'t use CSS */';
  }

  getPresets() {
    return [
      {
        name: 'Basic Scene',
        properties: {
          componentType: 'box',
          color: '#4A90E2',
          environmentPreset: 'sunset',
          environmentBackground: true,
        },
      },
      {
        name: 'Floating Text',
        properties: {
          componentType: 'text',
          text: 'Hello 3D World',
          fontSize: 2,
          color: '#ffffff',
          floatSpeed: 2,
          floatFloatIntensity: 0.5,
        },
      },
      {
        name: 'Starry Night',
        properties: {
          componentType: 'stars',
          starsCount: 10000,
          starsRadius: 200,
          starsFactor: 6,
          starsFade: true,
        },
      },
      {
        name: 'Cloudy Sky',
        properties: {
          componentType: 'cloud',
          cloudOpacity: 0.8,
          cloudSpeed: 0.6,
          cloudWidth: 20,
          cloudSegments: 40,
        },
      },
      {
        name: 'Sparkle Effect',
        properties: {
          componentType: 'sparkles',
          sparklesCount: 500,
          sparklesSize: 2,
          sparklesSpeed: 1.5,
          sparklesNoise: 2,
        },
      },
      {
        name: 'Studio Setup',
        properties: {
          componentType: 'stage',
          stagePreset: 'portrait',
          stageEnvironment: 'studio',
          stageIntensity: 1.5,
          stageShadows: true,
        },
      },
    ];
  }

  private buildDreiConfig(properties: Record<string, BaseProperty>): any {
    const config: any = {};

    // Component type
    config.componentType = properties.componentType?.value || 'box';

    // Transform properties
    const position = [
      properties.positionX?.value || 0,
      properties.positionY?.value || 0,
      properties.positionZ?.value || 0,
    ];
    if (position.some(v => v !== 0)) config.position = position;

    const rotation = [
      this.degreesToRadians(properties.rotationX?.value || 0),
      this.degreesToRadians(properties.rotationY?.value || 0),
      this.degreesToRadians(properties.rotationZ?.value || 0),
    ];
    if (rotation.some(v => v !== 0)) config.rotation = rotation;

    if (properties.scale?.value !== 1) {
      config.scale = properties.scale.value;
    }

    // Component-specific properties
    Object.values(properties).forEach(property => {
      if (property.value !== property.defaultValue && !['positionX', 'positionY', 'positionZ', 'rotationX', 'rotationY', 'rotationZ', 'scale', 'componentType'].includes(property.id)) {
        config[property.id] = property.value;
      }
    });

    return config;
  }

  private generateDreiJSX(config: any): string {
    const lines: string[] = [];
    const componentType = config.componentType;
    const componentName = this.dreiComponents[componentType as keyof typeof this.dreiComponents];

    // Import statements
    lines.push("import { useRef } from 'react';");
    lines.push(`import { ${componentName} } from '@react-three/drei';`);
    
    // Add additional imports based on component type
    if (['float', 'wobble'].includes(componentType)) {
      lines.push("import { useFrame } from '@react-three/fiber';");
    }
    
    lines.push('');

    // Component start
    lines.push('function DreiComponent() {');
    
    if (['float', 'wobble'].includes(componentType)) {
      lines.push('  const ref = useRef();');
      lines.push('');
    }

    // JSX
    lines.push('  return (');

    // Handle different component types
    switch (componentType) {
      case 'text':
        lines.push(`    <${componentName}`);
        this.addJSXProps(lines, config, ['text', 'font', 'fontSize', 'letterSpacing', 'lineHeight', 'textAlign', 'color']);
        lines.push('    >');
        lines.push(`      ${config.text || 'Hello World'}`);
        lines.push(`    </${componentName}>`);
        break;

      case 'environment':
        lines.push(`    <${componentName}`);
        this.addJSXProps(lines, config, ['environmentPreset', 'environmentIntensity', 'environmentBackground']);
        lines.push('    />');
        break;

      case 'sky':
        lines.push(`    <${componentName}`);
        this.addJSXProps(lines, config, ['skyDistance', 'skyTurbidity', 'skyRayleigh', 'skyMieCoefficient', 'skyMieDirectionalG']);
        lines.push('    />');
        break;

      case 'stars':
        lines.push(`    <${componentName}`);
        this.addJSXProps(lines, config, ['starsRadius', 'starsDepth', 'starsCount', 'starsFactor', 'starsSaturation', 'starsFade']);
        lines.push('    />');
        break;

      case 'cloud':
        lines.push(`    <${componentName}`);
        this.addJSXProps(lines, config, ['cloudOpacity', 'cloudSpeed', 'cloudWidth', 'cloudDepth', 'cloudSegments']);
        lines.push('    />');
        break;

      case 'sparkles':
        lines.push(`    <${componentName}`);
        this.addJSXProps(lines, config, ['sparklesCount', 'sparklesSize', 'sparklesSpeed', 'sparklesNoise']);
        lines.push('    />');
        break;

      case 'float':
        lines.push(`    <${componentName}`);
        this.addJSXProps(lines, config, ['floatSpeed', 'floatRotationIntensity', 'floatFloatIntensity']);
        lines.push('    >');
        lines.push('      {/* Add your 3D objects here */}');
        lines.push(`    </${componentName}>`);
        break;

      case 'orbitControls':
        lines.push(`    <${componentName}`);
        this.addJSXProps(lines, config, ['controlsEnabled', 'controlsEnableZoom', 'controlsEnableRotate', 'controlsEnablePan', 'controlsAutoRotate', 'controlsAutoRotateSpeed']);
        lines.push('    />');
        break;

      case 'grid':
        lines.push(`    <${componentName}`);
        this.addJSXProps(lines, config, ['gridSize', 'gridDivisions', 'gridColorCenterLine', 'gridColorGrid']);
        lines.push('    />');
        break;

      case 'stage':
        lines.push(`    <${componentName}`);
        this.addJSXProps(lines, config, ['stageIntensity', 'stageEnvironment', 'stagePreset', 'stageShadows']);
        lines.push('    >');
        lines.push('      {/* Add your 3D objects here */}');
        lines.push(`    </${componentName}>`);
        break;

      default:
        // Basic shapes
        lines.push(`    <${componentName}`);
        this.addJSXProps(lines, config, ['args', 'color', 'visible']);
        lines.push('    />');
        break;
    }

    lines.push('  );');
    lines.push('}');
    lines.push('');
    lines.push('export default DreiComponent;');

    return lines.join('\n');
  }

  private addJSXProps(lines: string[], config: any, propNames: string[]) {
    // Add position and rotation if they exist
    if (config.position) {
      lines.push(`      position={[${config.position.join(', ')}]}`);
    }
    if (config.rotation) {
      lines.push(`      rotation={[${config.rotation.join(', ')}]}`);
    }
    if (config.scale !== undefined) {
      lines.push(`      scale={${config.scale}}`);
    }

    // Add component-specific props
    propNames.forEach(propName => {
      const value = config[propName];
      if (value !== undefined) {
        const jsxPropName = this.getJSXPropName(propName);
        const jsxValue = this.formatJSXValue(value);
        lines.push(`      ${jsxPropName}={${jsxValue}}`);
      }
    });
  }

  private getJSXPropName(propName: string): string {
    // Convert property names to JSX prop names
    const propMap: Record<string, string> = {
      environmentPreset: 'preset',
      environmentIntensity: 'intensity',
      environmentBackground: 'background',
      skyDistance: 'distance',
      skyTurbidity: 'turbidity',
      skyRayleigh: 'rayleigh',
      skyMieCoefficient: 'mieCoefficient',
      skyMieDirectionalG: 'mieDirectionalG',
      starsRadius: 'radius',
      starsDepth: 'depth',
      starsCount: 'count',
      starsFactor: 'factor',
      starsSaturation: 'saturation',
      starsFade: 'fade',
      cloudOpacity: 'opacity',
      cloudSpeed: 'speed',
      cloudWidth: 'width',
      cloudDepth: 'depth',
      cloudSegments: 'segments',
      sparklesCount: 'count',
      sparklesSize: 'size',
      sparklesSpeed: 'speed',
      sparklesNoise: 'noise',
      floatSpeed: 'speed',
      floatRotationIntensity: 'rotationIntensity',
      floatFloatIntensity: 'floatIntensity',
      controlsEnabled: 'enabled',
      controlsEnableZoom: 'enableZoom',
      controlsEnableRotate: 'enableRotate',
      controlsEnablePan: 'enablePan',
      controlsAutoRotate: 'autoRotate',
      controlsAutoRotateSpeed: 'autoRotateSpeed',
      gridSize: 'size',
      gridDivisions: 'divisions',
      gridColorCenterLine: 'colorCenterLine',
      gridColorGrid: 'colorGrid',
      stageIntensity: 'intensity',
      stageEnvironment: 'environment',
      stagePreset: 'preset',
      stageShadows: 'shadows',
    };

    return propMap[propName] || propName;
  }

  private formatJSXValue(value: any): string {
    if (typeof value === 'string') {
      return `"${value}"`;
    }
    return JSON.stringify(value);
  }

  private parseDreiJSX(jsxString: string): any {
    // Basic parsing - in a real implementation, you'd use a proper JSX parser
    const config: any = {};
    
    // Extract component type
    const componentMatch = jsxString.match(/<(\w+)/);
    if (componentMatch) {
      const componentName = componentMatch[1];
      // Find the key for this component name
      const componentType = Object.entries(this.dreiComponents).find(([, name]) => name === componentName)?.[0];
      if (componentType) {
        config.componentType = componentType;
      }
    }

    // Extract common props
    const positionMatch = jsxString.match(/position=\{?\[([^\]]+)\]\}?/);
    if (positionMatch) {
      const [x, y, z] = positionMatch[1].split(',').map(v => parseFloat(v.trim()));
      config.positionX = x;
      config.positionY = y;
      config.positionZ = z;
    }

    const rotationMatch = jsxString.match(/rotation=\{?\[([^\]]+)\]\}?/);
    if (rotationMatch) {
      const [x, y, z] = rotationMatch[1].split(',').map(v => parseFloat(v.trim()));
      config.rotationX = this.radiansToDegrees(x);
      config.rotationY = this.radiansToDegrees(y);
      config.rotationZ = this.radiansToDegrees(z);
    }

    return config;
  }

  private degreesToRadians(degrees: number): number {
    return (degrees * Math.PI) / 180;
  }

  private radiansToDegrees(radians: number): number {
    return (radians * 180) / Math.PI;
  }
}