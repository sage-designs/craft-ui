import { BaseProperty, PropertyCategory, StyleLibrary } from '../stores/design-editor-store';

// Base adapter interface that all library adapters must implement
export interface LibraryAdapter {
  library: StyleLibrary;
  
  // Property management
  getProperties(): Record<string, BaseProperty>;
  generateStyles(properties: Record<string, BaseProperty>): string;
  parseStyles(styles: string): Record<string, BaseProperty>;
  
  // Property validation
  validateProperty(property: BaseProperty): boolean;
  
  // Property transformation
  transformValue(property: BaseProperty, value: any): any;
  
  // CSS generation
  generateCSS(properties: Record<string, BaseProperty>): string;
  
  // Library-specific code generation
  generatePixiCode?(properties: Record<string, BaseProperty>): string;
  
  // Library-specific utilities
  getUtilityClasses?(): string[];
  getPresets?(): Array<{ name: string; properties: Record<string, any> }>;
}

// Base adapter class with common functionality
export abstract class BaseLibraryAdapter implements LibraryAdapter {
  abstract library: StyleLibrary;

  // Common property categories and their CSS mappings
  protected commonProperties: Record<PropertyCategory, string[]> = {
    layout: [
      'display', 'position', 'top', 'right', 'bottom', 'left',
      'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height',
      'flex', 'flex-direction', 'flex-wrap', 'justify-content', 'align-items',
      'grid', 'grid-template-columns', 'grid-template-rows', 'gap'
    ],
    typography: [
      'font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing',
      'text-align', 'text-decoration', 'text-transform', 'white-space'
    ],
    colors: [
      'color', 'background-color', 'border-color', 'outline-color'
    ],
    spacing: [
      'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
      'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left'
    ],
    borders: [
      'border', 'border-width', 'border-style', 'border-radius',
      'outline', 'outline-width', 'outline-style'
    ],
    effects: [
      'box-shadow', 'text-shadow', 'opacity', 'filter', 'backdrop-filter'
    ],
    transforms: [
      'transform', 'transform-origin', 'perspective'
    ],
    animations: [
      'transition', 'animation', 'animation-duration', 'animation-timing-function'
    ]
  };

  // Abstract methods that must be implemented by each adapter
  abstract getProperties(): Record<string, BaseProperty>;
  abstract generateStyles(properties: Record<string, BaseProperty>): string;
  abstract parseStyles(styles: string): Record<string, BaseProperty>;

  // Common validation logic
  validateProperty(property: BaseProperty): boolean {
    if (!property.id || !property.name || !property.category) {
      return false;
    }

    // Type-specific validation
    switch (property.type) {
      case 'number':
        return typeof property.value === 'number';
      case 'boolean':
        return typeof property.value === 'boolean';
      case 'color':
        return this.isValidColor(property.value);
      case 'select':
        return property.options?.some(option => option.value === property.value) ?? false;
      case 'range':
        const numValue = Number(property.value);
        return !isNaN(numValue) && 
               (property.min === undefined || numValue >= property.min) &&
               (property.max === undefined || numValue <= property.max);
      default:
        return true;
    }
  }

  // Common value transformation
  transformValue(property: BaseProperty, value: any): any {
    switch (property.type) {
      case 'number':
        const numValue = Number(value);
        return isNaN(numValue) ? property.defaultValue : numValue;
      case 'boolean':
        return Boolean(value);
      case 'color':
        return this.normalizeColor(value);
      case 'range':
        const rangeValue = Number(value);
        if (isNaN(rangeValue)) return property.defaultValue;
        if (property.min !== undefined && rangeValue < property.min) return property.min;
        if (property.max !== undefined && rangeValue > property.max) return property.max;
        return rangeValue;
      default:
        return value;
    }
  }

  // Default CSS generation (can be overridden)
  generateCSS(properties: Record<string, BaseProperty>): string {
    const cssRules: string[] = [];

    Object.values(properties).forEach(property => {
      if (property.cssProperty && property.value !== property.defaultValue) {
        const value = this.formatCSSValue(property);
        if (value) {
          cssRules.push(`${property.cssProperty}: ${value};`);
        }
      }
    });

    return cssRules.join('\n');
  }

  // Helper methods
  protected isValidColor(color: string): boolean {
    if (!color) return false;
    
    // Check for hex colors
    if (/^#([A-Fa-f0-9]{3}){1,2}$/.test(color)) return true;
    
    // Check for rgb/rgba
    if (/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*[\d.]+)?\s*\)$/.test(color)) return true;
    
    // Check for hsl/hsla
    if (/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*[\d.]+)?\s*\)$/.test(color)) return true;
    
    // Check for named colors (basic check)
    const namedColors = ['red', 'blue', 'green', 'black', 'white', 'transparent'];
    return namedColors.includes(color.toLowerCase());
  }

  protected normalizeColor(color: string): string {
    if (!color) return '';
    return color.trim().toLowerCase();
  }

  protected formatCSSValue(property: BaseProperty): string {
    const { value, unit, type } = property;
    
    if (value === null || value === undefined || value === '') {
      return '';
    }

    switch (type) {
      case 'number':
      case 'range':
        return unit ? `${value}${unit}` : String(value);
      case 'color':
        return String(value);
      case 'boolean':
        return value ? 'true' : 'false';
      default:
        return String(value);
    }
  }

  protected createProperty(
    id: string,
    name: string,
    category: PropertyCategory,
    type: BaseProperty['type'],
    defaultValue: any,
    options?: {
      cssProperty?: string;
      options?: Array<{ label: string; value: any }>;
      min?: number;
      max?: number;
      step?: number;
      unit?: string;
    }
  ): BaseProperty {
    return {
      id,
      name,
      category,
      type,
      value: defaultValue,
      defaultValue,
      library: this.library,
      ...options,
    };
  }
}