# Artifact System - Production Ready MVP

A comprehensive visual design tool system for creating, editing, and managing digital artifacts including particle systems, gradients, materials, textures, and more.

## Features

### 🎨 Artifact Types
- **Particle Systems**: Create dynamic particle effects with full physics simulation
- **Gradients**: Design linear, radial, and conic gradients with multiple color stops
- **Materials**: PBR materials with texture mapping and advanced properties
- **Textures**: Procedural texture generation with various patterns
- **3D Models**: Basic 3D model configuration and primitives
- **Animations**: Keyframe-based animation system
- **Lighting**: Scene lighting configuration
- **Shaders**: Custom shader development

### 🛠️ Core Capabilities
- **Real-time Preview**: Live preview of all artifacts as you edit
- **Code Generation**: Export to multiple formats (Three.js, PixiJS, Babylon.js, CSS, SVG, etc.)
- **Validation**: Real-time validation with error reporting
- **Import/Export**: JSON-based artifact sharing and backup
- **Library Management**: Organize artifacts with search, filtering, and categorization
- **Version Control**: Track changes and maintain artifact history

### 🏗️ Architecture

#### Components
```
components/design-editor/artifact-editors/
├── artifact-editor.tsx          # Main editor with tabs and validation
├── artifact-library.tsx         # Library browser with search/filter
├── particle-system-editor.tsx   # Particle system configuration
├── gradient-editor.tsx          # Gradient design tool
├── material-editor.tsx          # PBR material editor
├── texture-editor.tsx           # Procedural texture generator
└── types.ts                     # TypeScript definitions
```

#### Services
```
lib/services/
└── artifact-service.ts          # Core business logic and code generation
```

#### Store
```
lib/stores/
└── artifact-store.ts            # Zustand store for state management
```

## Usage

### Basic Setup

```tsx
import { DesignEditor } from '@/components/design-editor/design-editor';

export default function MyApp() {
  return <DesignEditor />;
}
```

### Direct Component Usage

```tsx
import { ArtifactLibrary, ArtifactEditor } from '@/lib/artifact-system';

function MyArtifactTool() {
  const [selectedArtifact, setSelectedArtifact] = useState(null);

  return (
    <div className="flex h-screen">
      <ArtifactLibrary 
        onEditArtifact={setSelectedArtifact}
        className="w-1/3"
      />
      {selectedArtifact && (
        <ArtifactEditor 
          artifact={selectedArtifact}
          onSave={(artifact) => console.log('Saved:', artifact)}
          className="flex-1"
        />
      )}
    </div>
  );
}
```

### Using the Store

```tsx
import { useArtifactStore } from '@/lib/stores/artifact-store';

function MyComponent() {
  const { 
    artifacts, 
    createDefaultArtifact, 
    saveArtifact,
    getFilteredArtifacts 
  } = useArtifactStore();

  const createParticleSystem = () => {
    const artifact = createDefaultArtifact('particle-system');
    saveArtifact(artifact);
  };

  return (
    <div>
      <button onClick={createParticleSystem}>
        Create Particle System
      </button>
      <div>
        {getFilteredArtifacts().map(artifact => (
          <div key={artifact.metadata.id}>
            {artifact.metadata.name}
          </div>
        ))}
      </div>
    </div>
  );
}
```

### Code Generation

```tsx
import { ArtifactService } from '@/lib/services/artifact-service';

const service = ArtifactService.getInstance();

// Generate Three.js code for a particle system
const threeJsCode = service.generateCode(particleArtifact, 'threejs');

// Generate CSS for a gradient
const cssCode = service.generateCode(gradientArtifact, 'css');

// Validate an artifact
const validation = service.validateArtifact(artifact);
if (!validation.isValid) {
  console.error('Validation errors:', validation.errors);
}
```

## Artifact Types

### Particle System
```typescript
interface ParticleSystemConfig {
  emissionRate: number;
  maxParticles: number;
  lifetime: { min: number; max: number };
  position: { x: number; y: number; z: number };
  velocity: { x: number; y: number; z: number };
  startColor: string;
  endColor: string;
  startSize: number;
  endSize: number;
  gravity: { x: number; y: number; z: number };
  // ... more properties
}
```

### Gradient
```typescript
interface GradientConfig {
  type: 'linear' | 'radial' | 'conic';
  colors: Array<{
    color: string;
    position: number;
    alpha: number;
  }>;
  angle?: number;
  centerX?: number;
  centerY?: number;
  // ... more properties
}
```

### Material
```typescript
interface MaterialConfig {
  type: 'standard' | 'unlit' | 'toon' | 'glass';
  albedo: string;
  metallic: number;
  roughness: number;
  transparency: number;
  emission: string;
  emissionIntensity: number;
  // ... texture maps and more
}
```

## Export Formats

### Particle Systems
- **Three.js**: Complete particle system class
- **PixiJS**: PIXI particle container
- **Babylon.js**: Babylon particle system
- **JSON**: Raw configuration data

### Gradients
- **CSS**: `background` property with gradient
- **SVG**: Complete SVG with gradient definition
- **Canvas**: JavaScript canvas gradient code
- **WebGL**: Fragment shader for gradient rendering

### Materials
- **glTF**: Standard 3D material format
- **Three.js**: Three.js material configuration
- **Babylon.js**: Babylon material setup
- **JSON**: Raw material data

## API Reference

### ArtifactService

#### `validateArtifact(artifact: Artifact): ValidationResult`
Validates an artifact configuration and returns errors/warnings.

#### `generateCode(artifact: Artifact, format: string): string`
Generates code in the specified format for the given artifact.

#### `generatePreview(artifact: Artifact): string`
Generates a preview URL or CSS for the artifact.

#### `exportArtifact(artifact: Artifact, format?: 'json' | 'code'): Blob`
Exports an artifact as a downloadable file.

### useArtifactStore

#### State
- `artifacts: Artifact[]` - All artifacts
- `isLoading: boolean` - Loading state
- `error: string | null` - Error message
- `searchQuery: string` - Current search
- `selectedCategory: string` - Filter category
- `viewMode: 'grid' | 'list'` - Display mode

#### Actions
- `saveArtifact(artifact: Artifact)` - Save/update artifact
- `deleteArtifact(id: string)` - Delete artifact
- `duplicateArtifact(id: string)` - Duplicate artifact
- `createDefaultArtifact(type: ArtifactType)` - Create new artifact
- `getFilteredArtifacts()` - Get filtered artifact list

## Development

### Adding New Artifact Types

1. **Define the config interface** in `types.ts`:
```typescript
interface MyArtifactConfig {
  property1: string;
  property2: number;
}
```

2. **Create the editor component**:
```tsx
export function MyArtifactEditor({ value, onChange }: ArtifactEditorProps) {
  const config = (value as MyArtifactConfig) || DEFAULT_CONFIG;
  // ... editor implementation
}
```

3. **Add code generation** in `ArtifactService`:
```typescript
private generateMyArtifactCode(config: MyArtifactConfig, format: string): string {
  // ... code generation logic
}
```

4. **Register in the system**:
- Add to `ARTIFACT_TYPES` in `artifact-editor.tsx`
- Add to `DEFAULT_CONFIGS` in `artifact-store.ts`
- Add editor to switch statement in `artifact-editor.tsx`

### Testing

The system includes comprehensive validation and error handling:
- Real-time validation with user feedback
- Type safety with TypeScript
- Error boundaries for component failures
- Graceful degradation for unsupported features

## Performance Considerations

- **Lazy Loading**: Editors are loaded only when needed
- **Debounced Updates**: Real-time preview updates are debounced
- **Memory Management**: Large textures and previews are cleaned up
- **Efficient Rendering**: Canvas operations are optimized
- **Store Persistence**: State is persisted to localStorage

## Browser Support

- **Modern Browsers**: Chrome 90+, Firefox 88+, Safari 14+
- **Canvas 2D**: Required for texture generation
- **File API**: Required for import/export
- **Local Storage**: Required for persistence

## License

This artifact system is part of the Emporium project and follows the same licensing terms.