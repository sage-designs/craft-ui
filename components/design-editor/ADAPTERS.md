# Design Editor Adapters

This document provides detailed information about the library adapters available in the Design Editor, including the newly added PixiJS, React Three Fiber, and Drei adapters.

## Overview

The Design Editor supports multiple styling and graphics libraries through a flexible adapter system. Each adapter translates universal property definitions into library-specific code and configurations.

## Available Adapters

### 1. Tailwind CSS Adapter (`TailwindAdapter`)

**Purpose**: Generates Tailwind utility classes for rapid UI development.

**Key Features**:
- Utility class generation
- Responsive design support
- Color system integration
- Spacing and sizing utilities

**Example Output**:
```html
<div className="bg-blue-500 text-white p-4 rounded-lg shadow-md">
  Content
</div>
```

**Properties Supported**:
- Layout: `display`, `position`, `width`, `height`
- Typography: `fontSize`, `fontWeight`, `textAlign`
- Colors: `textColor`, `backgroundColor`
- Spacing: `padding`, `margin`
- Borders: `borderRadius`, `borderWidth`
- Effects: `opacity`

### 2. CSS Adapter (`CSSAdapter`)

**Purpose**: Generates standard CSS properties for maximum compatibility.

**Key Features**:
- Standard CSS property generation
- Flexbox and Grid support
- Animation and transition support
- Cross-browser compatibility

**Example Output**:
```css
.element {
  background-color: #3b82f6;
  color: white;
  padding: 16px;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}
```

**Properties Supported**:
- All standard CSS properties
- Transform properties
- Animation properties
- Filter effects

### 3. PixiJS Adapter (`PixiJSAdapter`)

**Purpose**: Generates PixiJS code for 2D WebGL graphics and interactive content.

**Key Features**:
- Sprite management
- Graphics drawing
- Text rendering
- Animation support
- Filter effects
- Interactive elements

**Example Output**:
```javascript
// Create Sprite
const sprite = new PIXI.Sprite(PIXI.Texture.from('path/to/texture.png'));

sprite.x = 400;
sprite.y = 300;
sprite.anchor.x = 0.5;
sprite.anchor.y = 0.5;
sprite.scale.x = 1.5;
sprite.scale.y = 1.5;
sprite.rotation = 0.785; // 45°
sprite.alpha = 0.8;
sprite.tint = 0xff0000;
sprite.interactive = true;
sprite.buttonMode = true;
```

**Properties Supported**:
- **Transform**: `x`, `y`, `scaleX`, `scaleY`, `rotation`, `skewX`, `skewY`
- **Anchor**: `anchorX`, `anchorY`
- **Display**: `alpha`, `visible`, `interactive`, `buttonMode`
- **Effects**: `blendMode`, `tint`, `filters`
- **Graphics**: `fillColor`, `fillAlpha`, `lineColor`, `lineWidth`, `lineAlpha`
- **Text**: `fontFamily`, `fontSize`, `fontWeight`, `fontStyle`, `textAlign`
- **Animation**: `animationSpeed`, `loop`, `autoPlay`

**Specialized Methods**:
- `generatePixiCode()`: Generates complete PixiJS application code
- `transformPixiValue()`: Converts property values to PixiJS format
- `parseFilters()`: Handles filter configuration

### 4. React Three Fiber Adapter (`R3FAdapter`)

**Purpose**: Generates React Three Fiber JSX for 3D graphics and WebGL content.

**Key Features**:
- 3D object creation
- Material system
- Lighting setup
- Camera configuration
- Animation support
- Physics integration

**Example Output**:
```jsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

function R3FObject() {
  const meshRef = useRef();

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 1;
      meshRef.current.rotation.y += delta * 1;
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={[2, 1, 0]}
      rotation={[0.785, 0.785, 0]}
      scale={[1.5, 1.5, 1.5]}
      castShadow={true}
      receiveShadow={true}
    >
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial 
        color="#4A90E2" 
        metalness={0.8} 
        roughness={0.2} 
      />
    </mesh>
  );
}
```

**Properties Supported**:
- **Transform**: `positionX`, `positionY`, `positionZ`, `rotationX`, `rotationY`, `rotationZ`, `scaleX`, `scaleY`, `scaleZ`
- **Geometry**: `geometryType`, `boxWidth`, `boxHeight`, `boxDepth`, `sphereRadius`, `cylinderHeight`
- **Material**: `materialType`, `color`, `emissive`, `metalness`, `roughness`, `opacity`, `transparent`
- **Textures**: `map`, `normalMap`, `roughnessMap`, `metalnessMap`, `envMap`
- **Lighting**: `lightType`, `lightColor`, `lightIntensity`, `castShadow`, `receiveShadow`
- **Animation**: `animationEnabled`, `animationSpeed`, `animationType`

**Specialized Methods**:
- `generateR3FCode()`: Generates complete React Three Fiber component
- `buildR3FConfig()`: Builds configuration object from properties
- `getGeometryArgs()`: Generates geometry-specific arguments
- `getMaterialProps()`: Generates material properties

### 5. Drei Adapter (`DreiAdapter`)

**Purpose**: Generates Drei component JSX for enhanced React Three Fiber functionality.

**Key Features**:
- Helper components
- Environment setup
- Control systems
- Effect components
- Staging utilities
- Asset loading

**Example Output**:
```jsx
import { useRef } from 'react';
import { Text, Environment, Stars, Float } from '@react-three/drei';

function DreiComponent() {
  return (
    <>
      <Environment preset="sunset" intensity={1.5} background={true} />
      
      <Stars 
        radius={200} 
        depth={50} 
        count={10000} 
        factor={6} 
        fade={true} 
      />
      
      <Float speed={2} rotationIntensity={1} floatIntensity={0.5}>
        <Text
          position={[0, 2, 0]}
          fontSize={2}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          Hello 3D World
        </Text>
      </Float>
    </>
  );
}
```

**Properties Supported**:
- **Components**: `componentType` (text, environment, sky, stars, cloud, sparkles, float, etc.)
- **Transform**: `positionX`, `positionY`, `positionZ`, `rotationX`, `rotationY`, `rotationZ`, `scale`
- **Text**: `text`, `font`, `fontSize`, `letterSpacing`, `lineHeight`, `textAlign`
- **Environment**: `environmentPreset`, `environmentIntensity`, `environmentBackground`
- **Sky**: `skyDistance`, `skyTurbidity`, `skyRayleigh`, `skyMieCoefficient`
- **Stars**: `starsRadius`, `starsDepth`, `starsCount`, `starsFactor`, `starsSaturation`, `starsFade`
- **Effects**: `sparklesCount`, `sparklesSize`, `sparklesSpeed`, `cloudOpacity`, `cloudSpeed`
- **Animation**: `floatSpeed`, `floatRotationIntensity`, `floatFloatIntensity`
- **Controls**: `controlsEnabled`, `controlsAutoRotate`, `controlsAutoRotateSpeed`

**Specialized Methods**:
- `generateDreiJSX()`: Generates complete Drei component JSX
- `buildDreiConfig()`: Builds configuration from properties
- `getJSXPropName()`: Maps property names to JSX prop names
- `formatJSXValue()`: Formats values for JSX output

## Preview Components

Each adapter comes with specialized preview components for real-time visualization:

### PixiJSPreview
- Canvas-based 2D rendering
- Mock PixiJS object visualization
- Real-time property updates
- Debug information display
- Generated code preview

### R3FPreview
- 3D scene visualization
- Geometry and material preview
- Lighting simulation
- Animation preview
- Coordinate system display

### DreiPreview
- Component-specific previews
- Environment and effect visualization
- Animation and interaction preview
- Dynamic background rendering
- Component-aware rendering

## Usage Examples

### Switching Between Adapters

```typescript
import { designEditorService } from '@/components/design-editor';

// Switch to PixiJS
designEditorService.switchLibrary('pixijs');
designEditorService.selectElement('pixi-sprite');

// Switch to React Three Fiber
designEditorService.switchLibrary('r3f');
designEditorService.selectElement('r3f-cube');

// Switch to Drei
designEditorService.switchLibrary('drei');
designEditorService.selectElement('drei-text');
```

### Generating Code

```typescript
import { getAdapter } from '@/components/design-editor';

const pixiAdapter = getAdapter('pixijs');
const r3fAdapter = getAdapter('r3f');
const dreiAdapter = getAdapter('drei');

// Generate PixiJS code
const pixiCode = pixiAdapter?.generatePixiCode?.(properties);

// Generate R3F code
const r3fCode = r3fAdapter?.generateR3FCode?.(properties);

// Generate Drei code
const dreiCode = dreiAdapter?.generateDreiJSX?.(properties);
```

### Creating Custom Presets

```typescript
// PixiJS Sprite Preset
const pixiSpritePreset = {
  name: 'Interactive Sprite',
  properties: {
    interactive: true,
    buttonMode: true,
    anchorX: 0.5,
    anchorY: 0.5,
    scaleX: 1.2,
    scaleY: 1.2,
    alpha: 0.9,
  },
};

// R3F Material Preset
const r3fMaterialPreset = {
  name: 'Metallic Surface',
  properties: {
    materialType: 'meshStandardMaterial',
    color: '#C0C0C0',
    metalness: 0.9,
    roughness: 0.1,
    envMapIntensity: 1.5,
  },
};

// Drei Environment Preset
const dreiEnvironmentPreset = {
  name: 'Starry Night Scene',
  properties: {
    componentType: 'stars',
    starsCount: 15000,
    starsRadius: 300,
    starsFactor: 8,
    starsFade: true,
    environmentPreset: 'night',
  },
};
```

## Configuration Options

### PixiJS Configuration
- **Renderer**: WebGL or Canvas fallback
- **Antialias**: Enable/disable antialiasing
- **Resolution**: Display resolution multiplier
- **Background Color**: Default background color

### React Three Fiber Configuration
- **Camera Type**: Perspective or Orthographic
- **Shadows**: Enable shadow mapping
- **Tone Mapping**: Color tone mapping algorithm
- **Color Space**: sRGB, Linear, or Rec2020

### Drei Configuration
- **Performance Monitoring**: Enable performance stats
- **Preload Assets**: Preload common assets
- **Environment Preset**: Default environment
- **Debug Mode**: Show debug helpers

## Best Practices

### PixiJS
1. Use sprites for images and textures
2. Use graphics for vector shapes
3. Optimize texture sizes for performance
4. Use object pooling for many objects
5. Implement proper cleanup for memory management

### React Three Fiber
1. Use `useFrame` for animations
2. Optimize geometry complexity
3. Use instancing for repeated objects
4. Implement proper lighting setup
5. Use `useMemo` for expensive calculations

### Drei
1. Use appropriate helper components
2. Leverage built-in optimizations
3. Use environment maps for realistic lighting
4. Implement proper asset loading
5. Use staging components for quick setup

## Performance Considerations

### PixiJS
- **Texture Management**: Use texture atlases and optimize sizes
- **Draw Calls**: Minimize draw calls with batching
- **Object Pooling**: Reuse objects to reduce garbage collection
- **Culling**: Implement frustum culling for off-screen objects

### React Three Fiber
- **Geometry Optimization**: Use appropriate level of detail
- **Material Sharing**: Share materials between objects
- **Instancing**: Use instanced rendering for repeated objects
- **Shadow Optimization**: Limit shadow-casting objects

### Drei
- **Component Selection**: Use appropriate components for the task
- **Asset Optimization**: Optimize 3D models and textures
- **Environment Maps**: Use appropriate resolution environment maps
- **Effect Moderation**: Don't overuse expensive effects

## Troubleshooting

### Common Issues

1. **Property Not Updating**: Check if the property is supported by the adapter
2. **Code Generation Fails**: Verify all required properties are set
3. **Preview Not Rendering**: Check browser WebGL support
4. **Performance Issues**: Reduce complexity or optimize assets
5. **Import Errors**: Ensure all dependencies are installed

### Debug Tips

1. Use the property inspector to verify values
2. Check the generated code for syntax errors
3. Use browser developer tools for WebGL debugging
4. Monitor performance metrics
5. Test with different property combinations

## Future Enhancements

### Planned Features
- **Babylon.js Adapter**: Support for Babylon.js 3D engine
- **P5.js Adapter**: Creative coding with P5.js
- **Fabric.js Adapter**: Canvas-based 2D graphics
- **Lottie Adapter**: Animation support with Lottie
- **CSS Houdini Adapter**: Advanced CSS features

### Community Contributions
- Custom adapter development
- Additional preview components
- Performance optimizations
- Bug fixes and improvements
- Documentation enhancements

## Resources

### Documentation Links
- [PixiJS Documentation](https://pixijs.download/dev/docs/)
- [React Three Fiber Documentation](https://docs.pmnd.rs/react-three-fiber)
- [Drei Documentation](https://github.com/pmndrs/drei)
- [Three.js Documentation](https://threejs.org/docs/)
- [WebGL Fundamentals](https://webglfundamentals.org/)

### Example Projects
- PixiJS Games and Animations
- React Three Fiber Showcases
- Drei Component Examples
- WebGL Demos and Tutorials
- 3D Art and Visualization Projects