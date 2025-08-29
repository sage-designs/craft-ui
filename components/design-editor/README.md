# Design Editor Components

A comprehensive, multipurpose frontend design editor for managing properties and styles across multiple styling libraries including Tailwind CSS, PixiJS, CSS, and more.

## Features

- 🎨 **Multi-Library Support**: Switch between Tailwind CSS, PixiJS, CSS, and styled-components
- 🔧 **Property Management**: Visual editors for all CSS properties with type-specific controls
- 💾 **Style Presets**: Save, load, and manage style presets
- 🔍 **Property Inspector**: Detailed property inspection with real-time preview
- 📱 **Responsive Design**: Fully responsive interface with collapsible panels
- ⚡ **Real-time Preview**: Live preview of changes as you edit
- 🔄 **Undo/Redo**: Full history management with undo/redo functionality
- 📤 **Import/Export**: Export and import style configurations
- 🎯 **Type Safety**: Full TypeScript support with comprehensive type definitions

## Components

### DesignEditor
Main container component that orchestrates all panels and functionality.

```tsx
import { DesignEditor } from '@/components/design-editor';

function App() {
  return (
    <DesignEditor>
      {/* Your preview component */}
      <YourPreviewComponent />
    </DesignEditor>
  );
}
```

### PropertyPanel
Collapsible property editing panel organized by categories.

```tsx
import { PropertyPanel } from '@/components/design-editor';

<PropertyPanel className="w-80" />
```

### StyleManager
Manage and organize style presets with save/load functionality.

```tsx
import { StyleManager } from '@/components/design-editor';

<StyleManager className="w-80" />
```

### LibraryAdapterInterface
Switch between different styling libraries and configure their settings.

```tsx
import { LibraryAdapterInterface } from '@/components/design-editor';

<LibraryAdapterInterface className="w-80" />
```

### PropertyInspector
Detailed property inspection with search, filtering, and code generation.

```tsx
import { PropertyInspector } from '@/components/design-editor';

<PropertyInspector className="w-80" />
```

## State Management

The design editor uses Zustand for state management with the following key features:

- **Element Selection**: Track currently selected element
- **Property Management**: Store and update property values
- **Library Switching**: Manage active styling library
- **History Management**: Undo/redo functionality
- **Preset Management**: Save and load style presets

```tsx
import { useDesignEditorStore } from '@/components/design-editor';

function MyComponent() {
  const {
    selectedElement,
    properties,
    activeLibrary,
    updateProperty,
    selectElement,
  } = useDesignEditorStore();

  // Use the store...
}
```

## Services

### DesignEditorService
Centralized service for managing design editor operations.

```tsx
import { designEditorService } from '@/components/design-editor';

// Select an element
designEditorService.selectElement('my-button');

// Update a property
designEditorService.updateProperty('backgroundColor', '#ff0000');

// Switch library
designEditorService.switchLibrary('tailwind');

// Generate styles
const styles = designEditorService.generateStyles();

// Create preset
designEditorService.createPresetFromCurrentState('My Button Style');
```

## Library Adapters

The design editor supports multiple styling libraries through adapters:

### Tailwind CSS Adapter
Generates Tailwind utility classes.

```tsx
import { TailwindAdapter } from '@/components/design-editor';

const adapter = new TailwindAdapter();
const classes = adapter.generateStyles(properties); // "bg-blue-500 text-white p-4"
```

### CSS Adapter
Generates standard CSS properties.

```tsx
import { CSSAdapter } from '@/components/design-editor';

const adapter = new CSSAdapter();
const css = adapter.generateCSS(properties); // "background-color: #3b82f6; color: white; padding: 16px;"
```

### Custom Adapters
Create your own adapters by extending the base adapter:

```tsx
import { BaseLibraryAdapter } from '@/components/design-editor';

class MyCustomAdapter extends BaseLibraryAdapter {
  library = 'my-library' as const;

  getProperties() {
    // Return property definitions
  }

  generateStyles(properties) {
    // Generate library-specific output
  }

  parseStyles(styles) {
    // Parse library-specific input
  }
}

// Register the adapter
import { registerAdapter } from '@/components/design-editor';
registerAdapter(new MyCustomAdapter());
```

## Property Types

The design editor supports various property types:

- **string**: Text input
- **number**: Numeric input with optional min/max/step
- **boolean**: Checkbox
- **color**: Color picker with hex input
- **select**: Dropdown with predefined options
- **range**: Slider with min/max values
- **object**: JSON editor for complex objects

```tsx
const property: BaseProperty = {
  id: 'fontSize',
  name: 'Font Size',
  category: 'typography',
  type: 'number',
  value: 16,
  defaultValue: 16,
  library: 'css',
  cssProperty: 'font-size',
  unit: 'px',
  min: 8,
  max: 72,
  step: 1,
};
```

## Usage Examples

### Basic Usage

```tsx
import { DesignEditorExample } from '@/components/design-editor';

function App() {
  return <DesignEditorExample />;
}
```

### Custom Integration

```tsx
import { 
  DesignEditor, 
  useDesignEditorStore,
  designEditorService 
} from '@/components/design-editor';

function MyDesignTool() {
  const { properties, activeLibrary } = useDesignEditorStore();

  const handleElementClick = (elementId: string) => {
    designEditorService.selectElement(elementId);
  };

  return (
    <DesignEditor>
      <div className="p-8">
        <button 
          onClick={() => handleElementClick('my-button')}
          className="p-4 border rounded"
        >
          Click to edit this button
        </button>
      </div>
    </DesignEditor>
  );
}
```

### Programmatic Control

```tsx
import { designEditorService } from '@/components/design-editor';

// Select element and set properties
designEditorService.selectElement('my-element');
designEditorService.updateProperty('backgroundColor', '#ff0000');
designEditorService.updateProperty('padding', 16);

// Batch update properties
designEditorService.batchUpdateProperties({
  backgroundColor: '#ff0000',
  color: '#ffffff',
  padding: 16,
  borderRadius: 8,
});

// Create and apply presets
const preset = designEditorService.createPresetFromCurrentState(
  'Red Button',
  'A red button style',
  'buttons',
  ['primary', 'red']
);

designEditorService.applyPreset(preset.id);

// Export/Import
designEditorService.exportToFile('my-styles.json');

const fileInput = document.createElement('input');
fileInput.type = 'file';
fileInput.onchange = async (e) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (file) {
    await designEditorService.importFromFile(file);
  }
};
```

## Styling

The components use Tailwind CSS classes and are fully customizable. You can override styles by:

1. **CSS Classes**: Pass custom className props
2. **CSS Variables**: Override CSS custom properties
3. **Theme Configuration**: Customize through your Tailwind config

## Dependencies

- React 18+
- Zustand (for state management)
- Radix UI (for UI components)
- Tailwind CSS (for styling)
- Lucide React (for icons)

## Installation

The design editor is already included in this project. To use it in other projects:

1. Copy the `components/design-editor` directory
2. Copy the `lib/stores/design-editor-store.ts` file
3. Copy the `lib/services/design-editor-service.ts` file
4. Copy the `lib/adapters` directory
5. Install dependencies: `pnpm add zustand`

## Contributing

To add new features or library adapters:

1. **New Property Types**: Extend the `PropertyEditor` component
2. **New Libraries**: Create a new adapter extending `BaseLibraryAdapter`
3. **New Features**: Add to the appropriate service or store

## License

This design editor is part of the Emporium project and follows the same license terms.