import { BaseLibraryAdapter } from './base-adapter';
import { BaseProperty } from '../stores/design-editor-store';

export class R3FAdapter extends BaseLibraryAdapter {
  library = 'r3f' as const;

  // React Three Fiber specific mappings
  private r3fMaterials = {
    meshBasicMaterial: 'MeshBasicMaterial',
    meshStandardMaterial: 'MeshStandardMaterial',
    meshPhysicalMaterial: 'MeshPhysicalMaterial',
    meshLambertMaterial: 'MeshLambertMaterial',
    meshPhongMaterial: 'MeshPhongMaterial',
    meshToonMaterial: 'MeshToonMaterial',
    meshNormalMaterial: 'MeshNormalMaterial',
    meshMatcapMaterial: 'MeshMatcapMaterial',
    pointsMaterial: 'PointsMaterial',
    lineBasicMaterial: 'LineBasicMaterial',
    lineDashedMaterial: 'LineDashedMaterial',
    shaderMaterial: 'ShaderMaterial',
  };

  private r3fGeometries = {
    boxGeometry: 'BoxGeometry',
    sphereGeometry: 'SphereGeometry',
    cylinderGeometry: 'CylinderGeometry',
    coneGeometry: 'ConeGeometry',
    planeGeometry: 'PlaneGeometry',
    circleGeometry: 'CircleGeometry',
    ringGeometry: 'RingGeometry',
    torusGeometry: 'TorusGeometry',
    torusKnotGeometry: 'TorusKnotGeometry',
    dodecahedronGeometry: 'DodecahedronGeometry',
    icosahedronGeometry: 'IcosahedronGeometry',
    octahedronGeometry: 'OctahedronGeometry',
    tetrahedronGeometry: 'TetrahedronGeometry',
  };

  private r3fLights = {
    ambientLight: 'AmbientLight',
    directionalLight: 'DirectionalLight',
    pointLight: 'PointLight',
    spotLight: 'SpotLight',
    hemisphereLight: 'HemisphereLight',
    rectAreaLight: 'RectAreaLight',
  };

  getProperties(): Record<string, BaseProperty> {
    return {
      // Transform Properties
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

      scaleX: this.createProperty(
        'scaleX',
        'Scale X',
        'transforms',
        'number',
        1,
        {
          min: 0.1,
          max: 10,
          step: 0.1,
        }
      ),

      scaleY: this.createProperty(
        'scaleY',
        'Scale Y',
        'transforms',
        'number',
        1,
        {
          min: 0.1,
          max: 10,
          step: 0.1,
        }
      ),

      scaleZ: this.createProperty(
        'scaleZ',
        'Scale Z',
        'transforms',
        'number',
        1,
        {
          min: 0.1,
          max: 10,
          step: 0.1,
        }
      ),

      // Geometry Properties
      geometryType: this.createProperty(
        'geometryType',
        'Geometry Type',
        'layout',
        'select',
        'boxGeometry',
        {
          options: Object.entries(this.r3fGeometries).map(([key, value]) => ({
            label: value.replace(/([A-Z])/g, ' $1').trim(),
            value: key,
          })),
        }
      ),

      // Box Geometry
      boxWidth: this.createProperty(
        'boxWidth',
        'Box Width',
        'layout',
        'number',
        1,
        {
          min: 0.1,
          max: 10,
          step: 0.1,
          unit: 'units',
        }
      ),

      boxHeight: this.createProperty(
        'boxHeight',
        'Box Height',
        'layout',
        'number',
        1,
        {
          min: 0.1,
          max: 10,
          step: 0.1,
          unit: 'units',
        }
      ),

      boxDepth: this.createProperty(
        'boxDepth',
        'Box Depth',
        'layout',
        'number',
        1,
        {
          min: 0.1,
          max: 10,
          step: 0.1,
          unit: 'units',
        }
      ),

      // Sphere Geometry
      sphereRadius: this.createProperty(
        'sphereRadius',
        'Sphere Radius',
        'layout',
        'number',
        1,
        {
          min: 0.1,
          max: 10,
          step: 0.1,
          unit: 'units',
        }
      ),

      sphereWidthSegments: this.createProperty(
        'sphereWidthSegments',
        'Width Segments',
        'layout',
        'number',
        32,
        {
          min: 3,
          max: 64,
          step: 1,
        }
      ),

      sphereHeightSegments: this.createProperty(
        'sphereHeightSegments',
        'Height Segments',
        'layout',
        'number',
        16,
        {
          min: 2,
          max: 32,
          step: 1,
        }
      ),

      // Cylinder Geometry
      cylinderRadiusTop: this.createProperty(
        'cylinderRadiusTop',
        'Top Radius',
        'layout',
        'number',
        1,
        {
          min: 0,
          max: 10,
          step: 0.1,
          unit: 'units',
        }
      ),

      cylinderRadiusBottom: this.createProperty(
        'cylinderRadiusBottom',
        'Bottom Radius',
        'layout',
        'number',
        1,
        {
          min: 0,
          max: 10,
          step: 0.1,
          unit: 'units',
        }
      ),

      cylinderHeight: this.createProperty(
        'cylinderHeight',
        'Cylinder Height',
        'layout',
        'number',
        1,
        {
          min: 0.1,
          max: 10,
          step: 0.1,
          unit: 'units',
        }
      ),

      // Material Properties
      materialType: this.createProperty(
        'materialType',
        'Material Type',
        'colors',
        'select',
        'meshStandardMaterial',
        {
          options: Object.entries(this.r3fMaterials).map(([key, value]) => ({
            label: value.replace(/([A-Z])/g, ' $1').trim(),
            value: key,
          })),
        }
      ),

      color: this.createProperty(
        'color',
        'Color',
        'colors',
        'color',
        '#ffffff'
      ),

      emissive: this.createProperty(
        'emissive',
        'Emissive',
        'colors',
        'color',
        '#000000'
      ),

      emissiveIntensity: this.createProperty(
        'emissiveIntensity',
        'Emissive Intensity',
        'colors',
        'range',
        0,
        {
          min: 0,
          max: 2,
          step: 0.01,
        }
      ),

      opacity: this.createProperty(
        'opacity',
        'Opacity',
        'effects',
        'range',
        1,
        {
          min: 0,
          max: 1,
          step: 0.01,
        }
      ),

      transparent: this.createProperty(
        'transparent',
        'Transparent',
        'effects',
        'boolean',
        false
      ),

      metalness: this.createProperty(
        'metalness',
        'Metalness',
        'effects',
        'range',
        0,
        {
          min: 0,
          max: 1,
          step: 0.01,
        }
      ),

      roughness: this.createProperty(
        'roughness',
        'Roughness',
        'effects',
        'range',
        1,
        {
          min: 0,
          max: 1,
          step: 0.01,
        }
      ),

      clearcoat: this.createProperty(
        'clearcoat',
        'Clearcoat',
        'effects',
        'range',
        0,
        {
          min: 0,
          max: 1,
          step: 0.01,
        }
      ),

      clearcoatRoughness: this.createProperty(
        'clearcoatRoughness',
        'Clearcoat Roughness',
        'effects',
        'range',
        0,
        {
          min: 0,
          max: 1,
          step: 0.01,
        }
      ),

      // Texture Properties
      map: this.createProperty(
        'map',
        'Texture Map',
        'colors',
        'string',
        '',
        {
          placeholder: 'Enter texture URL or path',
        }
      ),

      normalMap: this.createProperty(
        'normalMap',
        'Normal Map',
        'effects',
        'string',
        '',
        {
          placeholder: 'Enter normal map URL or path',
        }
      ),

      roughnessMap: this.createProperty(
        'roughnessMap',
        'Roughness Map',
        'effects',
        'string',
        '',
        {
          placeholder: 'Enter roughness map URL or path',
        }
      ),

      metalnessMap: this.createProperty(
        'metalnessMap',
        'Metalness Map',
        'effects',
        'string',
        '',
        {
          placeholder: 'Enter metalness map URL or path',
        }
      ),

      envMap: this.createProperty(
        'envMap',
        'Environment Map',
        'effects',
        'string',
        '',
        {
          placeholder: 'Enter environment map URL or path',
        }
      ),

      envMapIntensity: this.createProperty(
        'envMapIntensity',
        'Environment Map Intensity',
        'effects',
        'range',
        1,
        {
          min: 0,
          max: 3,
          step: 0.01,
        }
      ),

      // Lighting Properties (when object is a light)
      lightType: this.createProperty(
        'lightType',
        'Light Type',
        'effects',
        'select',
        'directionalLight',
        {
          options: Object.entries(this.r3fLights).map(([key, value]) => ({
            label: value.replace(/([A-Z])/g, ' $1').trim(),
            value: key,
          })),
        }
      ),

      lightColor: this.createProperty(
        'lightColor',
        'Light Color',
        'colors',
        'color',
        '#ffffff'
      ),

      lightIntensity: this.createProperty(
        'lightIntensity',
        'Light Intensity',
        'effects',
        'range',
        1,
        {
          min: 0,
          max: 10,
          step: 0.1,
        }
      ),

      castShadow: this.createProperty(
        'castShadow',
        'Cast Shadow',
        'effects',
        'boolean',
        false
      ),

      receiveShadow: this.createProperty(
        'receiveShadow',
        'Receive Shadow',
        'effects',
        'boolean',
        false
      ),

      // Animation Properties
      animationEnabled: this.createProperty(
        'animationEnabled',
        'Animation Enabled',
        'animations',
        'boolean',
        false
      ),

      animationSpeed: this.createProperty(
        'animationSpeed',
        'Animation Speed',
        'animations',
        'range',
        1,
        {
          min: 0.1,
          max: 5,
          step: 0.1,
        }
      ),

      animationType: this.createProperty(
        'animationType',
        'Animation Type',
        'animations',
        'select',
        'rotation',
        {
          options: [
            { label: 'Rotation', value: 'rotation' },
            { label: 'Position', value: 'position' },
            { label: 'Scale', value: 'scale' },
            { label: 'Float', value: 'float' },
            { label: 'Bounce', value: 'bounce' },
          ],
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

      frustumCulled: this.createProperty(
        'frustumCulled',
        'Frustum Culled',
        'layout',
        'boolean',
        true
      ),

      renderOrder: this.createProperty(
        'renderOrder',
        'Render Order',
        'layout',
        'number',
        0,
        {
          min: -1000,
          max: 1000,
          step: 1,
        }
      ),

      // Wireframe
      wireframe: this.createProperty(
        'wireframe',
        'Wireframe',
        'effects',
        'boolean',
        false
      ),

      wireframeLinewidth: this.createProperty(
        'wireframeLinewidth',
        'Wireframe Line Width',
        'effects',
        'number',
        1,
        {
          min: 1,
          max: 10,
          step: 1,
        }
      ),
    };
  }

  generateStyles(properties: Record<string, BaseProperty>): string {
    // Generate R3F JSX component
    const config = this.buildR3FConfig(properties);
    return this.generateJSXComponent(config);
  }

  parseStyles(styles: string): Record<string, BaseProperty> {
    const properties = this.getProperties();
    
    try {
      // Parse JSX or JSON configuration
      const config = this.parseR3FComponent(styles);
      
      Object.entries(config).forEach(([key, value]) => {
        if (properties[key]) {
          properties[key].value = value;
        }
      });
    } catch (error) {
      console.error('Failed to parse R3F configuration:', error);
    }

    return properties;
  }

  generateCSS(properties: Record<string, BaseProperty>): string {
    // R3F doesn't use CSS, but we can generate equivalent CSS transforms for reference
    const cssRules: string[] = [];
    const config = this.buildR3FConfig(properties);

    if (config.position) {
      cssRules.push(`transform: translate3d(${config.position[0]}px, ${-config.position[1]}px, ${config.position[2]}px);`);
    }

    if (config.rotation) {
      cssRules.push(`transform: rotateX(${config.rotation[0]}rad) rotateY(${config.rotation[1]}rad) rotateZ(${config.rotation[2]}rad);`);
    }

    if (config.scale) {
      cssRules.push(`transform: scale3d(${config.scale[0]}, ${config.scale[1]}, ${config.scale[2]});`);
    }

    if (config.visible === false) {
      cssRules.push('display: none;');
    }

    return cssRules.join('\n');
  }

  generateR3FCode(properties: Record<string, BaseProperty>): string {
    const config = this.buildR3FConfig(properties);
    return this.generateJSXComponent(config);
  }

  getPresets() {
    return [
      {
        name: 'Basic Cube',
        properties: {
          geometryType: 'boxGeometry',
          materialType: 'meshStandardMaterial',
          color: '#4A90E2',
          boxWidth: 1,
          boxHeight: 1,
          boxDepth: 1,
        },
      },
      {
        name: 'Metallic Sphere',
        properties: {
          geometryType: 'sphereGeometry',
          materialType: 'meshStandardMaterial',
          color: '#C0C0C0',
          metalness: 0.8,
          roughness: 0.2,
          sphereRadius: 1,
        },
      },
      {
        name: 'Glowing Object',
        properties: {
          geometryType: 'sphereGeometry',
          materialType: 'meshStandardMaterial',
          color: '#ffffff',
          emissive: '#ff6600',
          emissiveIntensity: 0.5,
        },
      },
      {
        name: 'Glass Material',
        properties: {
          materialType: 'meshPhysicalMaterial',
          color: '#ffffff',
          transparent: true,
          opacity: 0.1,
          roughness: 0,
          metalness: 0,
          clearcoat: 1,
          clearcoatRoughness: 0,
        },
      },
      {
        name: 'Rotating Animation',
        properties: {
          animationEnabled: true,
          animationType: 'rotation',
          animationSpeed: 1,
        },
      },
      {
        name: 'Directional Light',
        properties: {
          lightType: 'directionalLight',
          lightColor: '#ffffff',
          lightIntensity: 1,
          positionX: 5,
          positionY: 5,
          positionZ: 5,
          castShadow: true,
        },
      },
    ];
  }

  private buildR3FConfig(properties: Record<string, BaseProperty>): any {
    const config: any = {};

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

    const scale = [
      properties.scaleX?.value || 1,
      properties.scaleY?.value || 1,
      properties.scaleZ?.value || 1,
    ];
    if (scale.some(v => v !== 1)) config.scale = scale;

    // Geometry
    config.geometryType = properties.geometryType?.value || 'boxGeometry';
    config.geometryArgs = this.getGeometryArgs(properties);

    // Material
    config.materialType = properties.materialType?.value || 'meshStandardMaterial';
    config.materialProps = this.getMaterialProps(properties);

    // Other properties
    Object.values(properties).forEach(property => {
      if (property.value !== property.defaultValue) {
        switch (property.id) {
          case 'visible':
          case 'frustumCulled':
          case 'renderOrder':
          case 'castShadow':
          case 'receiveShadow':
            config[property.id] = property.value;
            break;
        }
      }
    });

    return config;
  }

  private getGeometryArgs(properties: Record<string, BaseProperty>): any[] {
    const geometryType = properties.geometryType?.value || 'boxGeometry';

    switch (geometryType) {
      case 'boxGeometry':
        return [
          properties.boxWidth?.value || 1,
          properties.boxHeight?.value || 1,
          properties.boxDepth?.value || 1,
        ];
      case 'sphereGeometry':
        return [
          properties.sphereRadius?.value || 1,
          properties.sphereWidthSegments?.value || 32,
          properties.sphereHeightSegments?.value || 16,
        ];
      case 'cylinderGeometry':
        return [
          properties.cylinderRadiusTop?.value || 1,
          properties.cylinderRadiusBottom?.value || 1,
          properties.cylinderHeight?.value || 1,
        ];
      default:
        return [];
    }
  }

  private getMaterialProps(properties: Record<string, BaseProperty>): any {
    const props: any = {};

    // Color properties
    if (properties.color?.value !== '#ffffff') {
      props.color = properties.color.value;
    }

    if (properties.emissive?.value !== '#000000') {
      props.emissive = properties.emissive.value;
    }

    // Numeric properties
    ['opacity', 'metalness', 'roughness', 'clearcoat', 'clearcoatRoughness', 'emissiveIntensity', 'envMapIntensity'].forEach(prop => {
      const property = properties[prop];
      if (property && property.value !== property.defaultValue) {
        props[prop] = property.value;
      }
    });

    // Boolean properties
    ['transparent', 'wireframe'].forEach(prop => {
      const property = properties[prop];
      if (property && property.value !== property.defaultValue) {
        props[prop] = property.value;
      }
    });

    // Texture properties
    ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'envMap'].forEach(prop => {
      const property = properties[prop];
      if (property && property.value) {
        props[prop] = `useTexture('${property.value}')`;
      }
    });

    return props;
  }

  private generateJSXComponent(config: any): string {
    const lines: string[] = [];
    
    // Import statements
    lines.push("import { useRef } from 'react';");
    lines.push("import { useFrame } from '@react-three/fiber';");
    if (Object.values(config.materialProps || {}).some(v => typeof v === 'string' && v.includes('useTexture'))) {
      lines.push("import { useTexture } from '@react-three/drei';");
    }
    lines.push('');

    // Component start
    lines.push('function R3FObject() {');
    lines.push('  const meshRef = useRef();');
    lines.push('');

    // Animation
    if (config.animationEnabled) {
      lines.push('  useFrame((state, delta) => {');
      lines.push('    if (meshRef.current) {');
      switch (config.animationType) {
        case 'rotation':
          lines.push(`      meshRef.current.rotation.x += delta * ${config.animationSpeed || 1};`);
          lines.push(`      meshRef.current.rotation.y += delta * ${config.animationSpeed || 1};`);
          break;
        case 'float':
          lines.push(`      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * ${config.animationSpeed || 1}) * 0.5;`);
          break;
      }
      lines.push('    }');
      lines.push('  });');
      lines.push('');
    }

    // JSX
    lines.push('  return (');
    lines.push('    <mesh');
    lines.push('      ref={meshRef}');

    // Transform props
    if (config.position) {
      lines.push(`      position={[${config.position.join(', ')}]}`);
    }
    if (config.rotation) {
      lines.push(`      rotation={[${config.rotation.join(', ')}]}`);
    }
    if (config.scale) {
      lines.push(`      scale={[${config.scale.join(', ')}]}`);
    }

    // Other props
    ['visible', 'frustumCulled', 'renderOrder', 'castShadow', 'receiveShadow'].forEach(prop => {
      if (config[prop] !== undefined) {
        lines.push(`      ${prop}={${JSON.stringify(config[prop])}}`);
      }
    });

    lines.push('    >');

    // Geometry
    const geometryComponent = config.geometryType.replace('Geometry', '');
    lines.push(`      <${geometryComponent}Geometry args={[${config.geometryArgs.join(', ')}]} />`);

    // Material
    const materialComponent = config.materialType.replace('Material', '');
    const materialPropsStr = Object.entries(config.materialProps || {})
      .map(([key, value]) => `${key}={${JSON.stringify(value)}}`)
      .join(' ');
    
    if (materialPropsStr) {
      lines.push(`      <${materialComponent}Material ${materialPropsStr} />`);
    } else {
      lines.push(`      <${materialComponent}Material />`);
    }

    lines.push('    </mesh>');
    lines.push('  );');
    lines.push('}');
    lines.push('');
    lines.push('export default R3FObject;');

    return lines.join('\n');
  }

  private parseR3FComponent(componentString: string): any {
    // Basic parsing - in a real implementation, you'd use a proper JSX parser
    const config: any = {};
    
    // Extract position
    const positionMatch = componentString.match(/position=\{?\[([^\]]+)\]\}?/);
    if (positionMatch) {
      const [x, y, z] = positionMatch[1].split(',').map(v => parseFloat(v.trim()));
      config.positionX = x;
      config.positionY = y;
      config.positionZ = z;
    }

    // Extract rotation
    const rotationMatch = componentString.match(/rotation=\{?\[([^\]]+)\]\}?/);
    if (rotationMatch) {
      const [x, y, z] = rotationMatch[1].split(',').map(v => parseFloat(v.trim()));
      config.rotationX = this.radiansToDegrees(x);
      config.rotationY = this.radiansToDegrees(y);
      config.rotationZ = this.radiansToDegrees(z);
    }

    // Extract scale
    const scaleMatch = componentString.match(/scale=\{?\[([^\]]+)\]\}?/);
    if (scaleMatch) {
      const [x, y, z] = scaleMatch[1].split(',').map(v => parseFloat(v.trim()));
      config.scaleX = x;
      config.scaleY = y;
      config.scaleZ = z;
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