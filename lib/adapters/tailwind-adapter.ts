import { BaseLibraryAdapter } from './base-adapter';
import { BaseProperty } from '../stores/design-editor-store';

export class TailwindAdapter extends BaseLibraryAdapter {
  library = 'tailwind' as const;

  // Tailwind utility class mappings
  private tailwindClasses = {
    // Layout
    display: {
      block: 'block',
      'inline-block': 'inline-block',
      inline: 'inline',
      flex: 'flex',
      'inline-flex': 'inline-flex',
      grid: 'grid',
      'inline-grid': 'inline-grid',
      hidden: 'hidden',
    },
    position: {
      static: 'static',
      fixed: 'fixed',
      absolute: 'absolute',
      relative: 'relative',
      sticky: 'sticky',
    },
    // Typography
    fontSize: {
      xs: 'text-xs',
      sm: 'text-sm',
      base: 'text-base',
      lg: 'text-lg',
      xl: 'text-xl',
      '2xl': 'text-2xl',
      '3xl': 'text-3xl',
      '4xl': 'text-4xl',
    },
    fontWeight: {
      thin: 'font-thin',
      light: 'font-light',
      normal: 'font-normal',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
      extrabold: 'font-extrabold',
    },
    textAlign: {
      left: 'text-left',
      center: 'text-center',
      right: 'text-right',
      justify: 'text-justify',
    },
    // Colors
    textColor: {
      black: 'text-black',
      white: 'text-white',
      gray: 'text-gray-500',
      red: 'text-red-500',
      blue: 'text-blue-500',
      green: 'text-green-500',
    },
    backgroundColor: {
      transparent: 'bg-transparent',
      black: 'bg-black',
      white: 'bg-white',
      gray: 'bg-gray-500',
      red: 'bg-red-500',
      blue: 'bg-blue-500',
      green: 'bg-green-500',
    },
    // Spacing
    padding: {
      0: 'p-0',
      1: 'p-1',
      2: 'p-2',
      3: 'p-3',
      4: 'p-4',
      6: 'p-6',
      8: 'p-8',
    },
    margin: {
      0: 'm-0',
      1: 'm-1',
      2: 'm-2',
      3: 'm-3',
      4: 'm-4',
      6: 'm-6',
      8: 'm-8',
      auto: 'm-auto',
    },
    // Borders
    borderRadius: {
      none: 'rounded-none',
      sm: 'rounded-sm',
      md: 'rounded-md',
      lg: 'rounded-lg',
      xl: 'rounded-xl',
      full: 'rounded-full',
    },
    borderWidth: {
      0: 'border-0',
      1: 'border',
      2: 'border-2',
      4: 'border-4',
      8: 'border-8',
    },
  };

  getProperties(): Record<string, BaseProperty> {
    return {
      // Layout Properties
      display: this.createProperty(
        'display',
        'Display',
        'layout',
        'select',
        'block',
        {
          options: [
            { label: 'Block', value: 'block' },
            { label: 'Inline Block', value: 'inline-block' },
            { label: 'Inline', value: 'inline' },
            { label: 'Flex', value: 'flex' },
            { label: 'Inline Flex', value: 'inline-flex' },
            { label: 'Grid', value: 'grid' },
            { label: 'Inline Grid', value: 'inline-grid' },
            { label: 'Hidden', value: 'hidden' },
          ],
        }
      ),

      position: this.createProperty(
        'position',
        'Position',
        'layout',
        'select',
        'static',
        {
          options: [
            { label: 'Static', value: 'static' },
            { label: 'Fixed', value: 'fixed' },
            { label: 'Absolute', value: 'absolute' },
            { label: 'Relative', value: 'relative' },
            { label: 'Sticky', value: 'sticky' },
          ],
        }
      ),

      width: this.createProperty(
        'width',
        'Width',
        'layout',
        'string',
        'auto',
        { cssProperty: 'width' }
      ),

      height: this.createProperty(
        'height',
        'Height',
        'layout',
        'string',
        'auto',
        { cssProperty: 'height' }
      ),

      // Typography Properties
      fontSize: this.createProperty(
        'fontSize',
        'Font Size',
        'typography',
        'select',
        'base',
        {
          options: [
            { label: 'Extra Small', value: 'xs' },
            { label: 'Small', value: 'sm' },
            { label: 'Base', value: 'base' },
            { label: 'Large', value: 'lg' },
            { label: 'Extra Large', value: 'xl' },
            { label: '2X Large', value: '2xl' },
            { label: '3X Large', value: '3xl' },
            { label: '4X Large', value: '4xl' },
          ],
        }
      ),

      fontWeight: this.createProperty(
        'fontWeight',
        'Font Weight',
        'typography',
        'select',
        'normal',
        {
          options: [
            { label: 'Thin', value: 'thin' },
            { label: 'Light', value: 'light' },
            { label: 'Normal', value: 'normal' },
            { label: 'Medium', value: 'medium' },
            { label: 'Semibold', value: 'semibold' },
            { label: 'Bold', value: 'bold' },
            { label: 'Extra Bold', value: 'extrabold' },
          ],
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

      // Color Properties
      textColor: this.createProperty(
        'textColor',
        'Text Color',
        'colors',
        'select',
        'black',
        {
          options: [
            { label: 'Black', value: 'black' },
            { label: 'White', value: 'white' },
            { label: 'Gray', value: 'gray' },
            { label: 'Red', value: 'red' },
            { label: 'Blue', value: 'blue' },
            { label: 'Green', value: 'green' },
          ],
        }
      ),

      backgroundColor: this.createProperty(
        'backgroundColor',
        'Background Color',
        'colors',
        'select',
        'transparent',
        {
          options: [
            { label: 'Transparent', value: 'transparent' },
            { label: 'Black', value: 'black' },
            { label: 'White', value: 'white' },
            { label: 'Gray', value: 'gray' },
            { label: 'Red', value: 'red' },
            { label: 'Blue', value: 'blue' },
            { label: 'Green', value: 'green' },
          ],
        }
      ),

      // Spacing Properties
      padding: this.createProperty(
        'padding',
        'Padding',
        'spacing',
        'select',
        2,
        {
          options: [
            { label: 'None', value: 0 },
            { label: 'XS', value: 1 },
            { label: 'SM', value: 2 },
            { label: 'MD', value: 3 },
            { label: 'LG', value: 4 },
            { label: 'XL', value: 6 },
            { label: '2XL', value: 8 },
          ],
        }
      ),

      margin: this.createProperty(
        'margin',
        'Margin',
        'spacing',
        'select',
        0,
        {
          options: [
            { label: 'None', value: 0 },
            { label: 'XS', value: 1 },
            { label: 'SM', value: 2 },
            { label: 'MD', value: 3 },
            { label: 'LG', value: 4 },
            { label: 'XL', value: 6 },
            { label: '2XL', value: 8 },
            { label: 'Auto', value: 'auto' },
          ],
        }
      ),

      // Border Properties
      borderRadius: this.createProperty(
        'borderRadius',
        'Border Radius',
        'borders',
        'select',
        'none',
        {
          options: [
            { label: 'None', value: 'none' },
            { label: 'Small', value: 'sm' },
            { label: 'Medium', value: 'md' },
            { label: 'Large', value: 'lg' },
            { label: 'Extra Large', value: 'xl' },
            { label: 'Full', value: 'full' },
          ],
        }
      ),

      borderWidth: this.createProperty(
        'borderWidth',
        'Border Width',
        'borders',
        'select',
        0,
        {
          options: [
            { label: 'None', value: 0 },
            { label: 'Thin', value: 1 },
            { label: 'Medium', value: 2 },
            { label: 'Thick', value: 4 },
            { label: 'Extra Thick', value: 8 },
          ],
        }
      ),

      // Effects Properties
      opacity: this.createProperty(
        'opacity',
        'Opacity',
        'effects',
        'range',
        100,
        {
          min: 0,
          max: 100,
          step: 5,
          unit: '%',
        }
      ),
    };
  }

  generateStyles(properties: Record<string, BaseProperty>): string {
    const classes: string[] = [];

    Object.values(properties).forEach(property => {
      const tailwindClass = this.getTailwindClass(property);
      if (tailwindClass) {
        classes.push(tailwindClass);
      }
    });

    return classes.join(' ');
  }

  parseStyles(styles: string): Record<string, BaseProperty> {
    const properties = this.getProperties();
    const classes = styles.split(' ').filter(Boolean);
    
    // Parse Tailwind classes back to properties
    classes.forEach(className => {
      const property = this.parseClassName(className);
      if (property && properties[property.id]) {
        properties[property.id].value = property.value;
      }
    });

    return properties;
  }

  generateCSS(properties: Record<string, BaseProperty>): string {
    // For Tailwind, we typically don't generate custom CSS
    // Instead, we rely on utility classes
    const customCSS: string[] = [];

    Object.values(properties).forEach(property => {
      // Only generate CSS for custom values that don't have Tailwind equivalents
      if (property.cssProperty && !this.hasTailwindEquivalent(property)) {
        const value = this.formatCSSValue(property);
        if (value) {
          customCSS.push(`${property.cssProperty}: ${value};`);
        }
      }
    });

    return customCSS.length > 0 ? customCSS.join('\n') : '';
  }

  getUtilityClasses(): string[] {
    const classes: string[] = [];
    
    Object.values(this.tailwindClasses).forEach(classMap => {
      Object.values(classMap).forEach(className => {
        classes.push(className);
      });
    });

    return classes;
  }

  getPresets() {
    return [
      {
        name: 'Card',
        properties: {
          backgroundColor: 'white',
          borderRadius: 'lg',
          padding: 6,
          borderWidth: 1,
        },
      },
      {
        name: 'Button Primary',
        properties: {
          backgroundColor: 'blue',
          textColor: 'white',
          padding: 3,
          borderRadius: 'md',
          fontWeight: 'medium',
        },
      },
      {
        name: 'Button Secondary',
        properties: {
          backgroundColor: 'gray',
          textColor: 'white',
          padding: 3,
          borderRadius: 'md',
          fontWeight: 'medium',
        },
      },
      {
        name: 'Heading',
        properties: {
          fontSize: '2xl',
          fontWeight: 'bold',
          textColor: 'black',
          margin: 4,
        },
      },
    ];
  }

  private getTailwindClass(property: BaseProperty): string | null {
    const { id, value } = property;

    switch (id) {
      case 'display':
        return this.tailwindClasses.display[value as keyof typeof this.tailwindClasses.display] || null;
      case 'position':
        return this.tailwindClasses.position[value as keyof typeof this.tailwindClasses.position] || null;
      case 'fontSize':
        return this.tailwindClasses.fontSize[value as keyof typeof this.tailwindClasses.fontSize] || null;
      case 'fontWeight':
        return this.tailwindClasses.fontWeight[value as keyof typeof this.tailwindClasses.fontWeight] || null;
      case 'textAlign':
        return this.tailwindClasses.textAlign[value as keyof typeof this.tailwindClasses.textAlign] || null;
      case 'textColor':
        return this.tailwindClasses.textColor[value as keyof typeof this.tailwindClasses.textColor] || null;
      case 'backgroundColor':
        return this.tailwindClasses.backgroundColor[value as keyof typeof this.tailwindClasses.backgroundColor] || null;
      case 'padding':
        return this.tailwindClasses.padding[value as keyof typeof this.tailwindClasses.padding] || null;
      case 'margin':
        return this.tailwindClasses.margin[value as keyof typeof this.tailwindClasses.margin] || null;
      case 'borderRadius':
        return this.tailwindClasses.borderRadius[value as keyof typeof this.tailwindClasses.borderRadius] || null;
      case 'borderWidth':
        return this.tailwindClasses.borderWidth[value as keyof typeof this.tailwindClasses.borderWidth] || null;
      case 'opacity':
        return `opacity-${Math.round(value / 5) * 5}`;
      default:
        return null;
    }
  }

  private parseClassName(className: string): { id: string; value: any } | null {
    // Parse Tailwind classes back to property values
    for (const [propertyId, classMap] of Object.entries(this.tailwindClasses)) {
      for (const [value, tailwindClass] of Object.entries(classMap)) {
        if (tailwindClass === className) {
          return { id: propertyId, value };
        }
      }
    }

    // Handle opacity classes
    const opacityMatch = className.match(/^opacity-(\d+)$/);
    if (opacityMatch) {
      return { id: 'opacity', value: parseInt(opacityMatch[1]) };
    }

    return null;
  }

  private hasTailwindEquivalent(property: BaseProperty): boolean {
    return this.getTailwindClass(property) !== null;
  }
}