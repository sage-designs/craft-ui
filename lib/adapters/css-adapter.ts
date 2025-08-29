import { BaseLibraryAdapter } from './base-adapter';
import { BaseProperty } from '../stores/design-editor-store';

export class CSSAdapter extends BaseLibraryAdapter {
  library = 'css' as const;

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
          cssProperty: 'display',
          options: [
            { label: 'Block', value: 'block' },
            { label: 'Inline Block', value: 'inline-block' },
            { label: 'Inline', value: 'inline' },
            { label: 'Flex', value: 'flex' },
            { label: 'Inline Flex', value: 'inline-flex' },
            { label: 'Grid', value: 'grid' },
            { label: 'Inline Grid', value: 'inline-grid' },
            { label: 'None', value: 'none' },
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
          cssProperty: 'position',
          options: [
            { label: 'Static', value: 'static' },
            { label: 'Fixed', value: 'fixed' },
            { label: 'Absolute', value: 'absolute' },
            { label: 'Relative', value: 'relative' },
            { label: 'Sticky', value: 'sticky' },
          ],
        }
      ),

      top: this.createProperty(
        'top',
        'Top',
        'layout',
        'number',
        0,
        {
          cssProperty: 'top',
          unit: 'px',
        }
      ),

      left: this.createProperty(
        'left',
        'Left',
        'layout',
        'number',
        0,
        {
          cssProperty: 'left',
          unit: 'px',
        }
      ),

      width: this.createProperty(
        'width',
        'Width',
        'layout',
        'number',
        100,
        {
          cssProperty: 'width',
          unit: 'px',
          min: 0,
        }
      ),

      height: this.createProperty(
        'height',
        'Height',
        'layout',
        'number',
        100,
        {
          cssProperty: 'height',
          unit: 'px',
          min: 0,
        }
      ),

      // Flexbox Properties
      flexDirection: this.createProperty(
        'flexDirection',
        'Flex Direction',
        'layout',
        'select',
        'row',
        {
          cssProperty: 'flex-direction',
          options: [
            { label: 'Row', value: 'row' },
            { label: 'Row Reverse', value: 'row-reverse' },
            { label: 'Column', value: 'column' },
            { label: 'Column Reverse', value: 'column-reverse' },
          ],
        }
      ),

      justifyContent: this.createProperty(
        'justifyContent',
        'Justify Content',
        'layout',
        'select',
        'flex-start',
        {
          cssProperty: 'justify-content',
          options: [
            { label: 'Flex Start', value: 'flex-start' },
            { label: 'Flex End', value: 'flex-end' },
            { label: 'Center', value: 'center' },
            { label: 'Space Between', value: 'space-between' },
            { label: 'Space Around', value: 'space-around' },
            { label: 'Space Evenly', value: 'space-evenly' },
          ],
        }
      ),

      alignItems: this.createProperty(
        'alignItems',
        'Align Items',
        'layout',
        'select',
        'stretch',
        {
          cssProperty: 'align-items',
          options: [
            { label: 'Stretch', value: 'stretch' },
            { label: 'Flex Start', value: 'flex-start' },
            { label: 'Flex End', value: 'flex-end' },
            { label: 'Center', value: 'center' },
            { label: 'Baseline', value: 'baseline' },
          ],
        }
      ),

      // Typography Properties
      fontFamily: this.createProperty(
        'fontFamily',
        'Font Family',
        'typography',
        'select',
        'Arial, sans-serif',
        {
          cssProperty: 'font-family',
          options: [
            { label: 'Arial', value: 'Arial, sans-serif' },
            { label: 'Helvetica', value: 'Helvetica, sans-serif' },
            { label: 'Times New Roman', value: 'Times New Roman, serif' },
            { label: 'Georgia', value: 'Georgia, serif' },
            { label: 'Courier New', value: 'Courier New, monospace' },
            { label: 'Verdana', value: 'Verdana, sans-serif' },
          ],
        }
      ),

      fontSize: this.createProperty(
        'fontSize',
        'Font Size',
        'typography',
        'number',
        16,
        {
          cssProperty: 'font-size',
          unit: 'px',
          min: 8,
          max: 72,
          step: 1,
        }
      ),

      fontWeight: this.createProperty(
        'fontWeight',
        'Font Weight',
        'typography',
        'select',
        'normal',
        {
          cssProperty: 'font-weight',
          options: [
            { label: 'Thin (100)', value: '100' },
            { label: 'Light (300)', value: '300' },
            { label: 'Normal (400)', value: 'normal' },
            { label: 'Medium (500)', value: '500' },
            { label: 'Semibold (600)', value: '600' },
            { label: 'Bold (700)', value: 'bold' },
            { label: 'Extra Bold (800)', value: '800' },
            { label: 'Black (900)', value: '900' },
          ],
        }
      ),

      lineHeight: this.createProperty(
        'lineHeight',
        'Line Height',
        'typography',
        'number',
        1.5,
        {
          cssProperty: 'line-height',
          min: 0.5,
          max: 3,
          step: 0.1,
        }
      ),

      letterSpacing: this.createProperty(
        'letterSpacing',
        'Letter Spacing',
        'typography',
        'number',
        0,
        {
          cssProperty: 'letter-spacing',
          unit: 'px',
          min: -2,
          max: 10,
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
          cssProperty: 'text-align',
          options: [
            { label: 'Left', value: 'left' },
            { label: 'Center', value: 'center' },
            { label: 'Right', value: 'right' },
            { label: 'Justify', value: 'justify' },
          ],
        }
      ),

      textDecoration: this.createProperty(
        'textDecoration',
        'Text Decoration',
        'typography',
        'select',
        'none',
        {
          cssProperty: 'text-decoration',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Underline', value: 'underline' },
            { label: 'Overline', value: 'overline' },
            { label: 'Line Through', value: 'line-through' },
          ],
        }
      ),

      // Color Properties
      color: this.createProperty(
        'color',
        'Text Color',
        'colors',
        'color',
        '#000000',
        {
          cssProperty: 'color',
        }
      ),

      backgroundColor: this.createProperty(
        'backgroundColor',
        'Background Color',
        'colors',
        'color',
        'transparent',
        {
          cssProperty: 'background-color',
        }
      ),

      // Spacing Properties
      margin: this.createProperty(
        'margin',
        'Margin',
        'spacing',
        'number',
        0,
        {
          cssProperty: 'margin',
          unit: 'px',
          min: 0,
          max: 100,
        }
      ),

      marginTop: this.createProperty(
        'marginTop',
        'Margin Top',
        'spacing',
        'number',
        0,
        {
          cssProperty: 'margin-top',
          unit: 'px',
          min: 0,
          max: 100,
        }
      ),

      marginRight: this.createProperty(
        'marginRight',
        'Margin Right',
        'spacing',
        'number',
        0,
        {
          cssProperty: 'margin-right',
          unit: 'px',
          min: 0,
          max: 100,
        }
      ),

      marginBottom: this.createProperty(
        'marginBottom',
        'Margin Bottom',
        'spacing',
        'number',
        0,
        {
          cssProperty: 'margin-bottom',
          unit: 'px',
          min: 0,
          max: 100,
        }
      ),

      marginLeft: this.createProperty(
        'marginLeft',
        'Margin Left',
        'spacing',
        'number',
        0,
        {
          cssProperty: 'margin-left',
          unit: 'px',
          min: 0,
          max: 100,
        }
      ),

      padding: this.createProperty(
        'padding',
        'Padding',
        'spacing',
        'number',
        0,
        {
          cssProperty: 'padding',
          unit: 'px',
          min: 0,
          max: 100,
        }
      ),

      paddingTop: this.createProperty(
        'paddingTop',
        'Padding Top',
        'spacing',
        'number',
        0,
        {
          cssProperty: 'padding-top',
          unit: 'px',
          min: 0,
          max: 100,
        }
      ),

      paddingRight: this.createProperty(
        'paddingRight',
        'Padding Right',
        'spacing',
        'number',
        0,
        {
          cssProperty: 'padding-right',
          unit: 'px',
          min: 0,
          max: 100,
        }
      ),

      paddingBottom: this.createProperty(
        'paddingBottom',
        'Padding Bottom',
        'spacing',
        'number',
        0,
        {
          cssProperty: 'padding-bottom',
          unit: 'px',
          min: 0,
          max: 100,
        }
      ),

      paddingLeft: this.createProperty(
        'paddingLeft',
        'Padding Left',
        'spacing',
        'number',
        0,
        {
          cssProperty: 'padding-left',
          unit: 'px',
          min: 0,
          max: 100,
        }
      ),

      // Border Properties
      border: this.createProperty(
        'border',
        'Border',
        'borders',
        'string',
        'none',
        {
          cssProperty: 'border',
        }
      ),

      borderWidth: this.createProperty(
        'borderWidth',
        'Border Width',
        'borders',
        'number',
        0,
        {
          cssProperty: 'border-width',
          unit: 'px',
          min: 0,
          max: 20,
        }
      ),

      borderStyle: this.createProperty(
        'borderStyle',
        'Border Style',
        'borders',
        'select',
        'solid',
        {
          cssProperty: 'border-style',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Solid', value: 'solid' },
            { label: 'Dashed', value: 'dashed' },
            { label: 'Dotted', value: 'dotted' },
            { label: 'Double', value: 'double' },
            { label: 'Groove', value: 'groove' },
            { label: 'Ridge', value: 'ridge' },
            { label: 'Inset', value: 'inset' },
            { label: 'Outset', value: 'outset' },
          ],
        }
      ),

      borderColor: this.createProperty(
        'borderColor',
        'Border Color',
        'borders',
        'color',
        '#000000',
        {
          cssProperty: 'border-color',
        }
      ),

      borderRadius: this.createProperty(
        'borderRadius',
        'Border Radius',
        'borders',
        'number',
        0,
        {
          cssProperty: 'border-radius',
          unit: 'px',
          min: 0,
          max: 50,
        }
      ),

      // Effects Properties
      opacity: this.createProperty(
        'opacity',
        'Opacity',
        'effects',
        'range',
        1,
        {
          cssProperty: 'opacity',
          min: 0,
          max: 1,
          step: 0.01,
        }
      ),

      boxShadow: this.createProperty(
        'boxShadow',
        'Box Shadow',
        'effects',
        'string',
        'none',
        {
          cssProperty: 'box-shadow',
        }
      ),

      // Transform Properties
      transform: this.createProperty(
        'transform',
        'Transform',
        'transforms',
        'string',
        'none',
        {
          cssProperty: 'transform',
        }
      ),

      // Animation Properties
      transition: this.createProperty(
        'transition',
        'Transition',
        'animations',
        'string',
        'none',
        {
          cssProperty: 'transition',
        }
      ),
    };
  }

  generateStyles(properties: Record<string, BaseProperty>): string {
    // For CSS adapter, we generate CSS rules
    return this.generateCSS(properties);
  }

  parseStyles(styles: string): Record<string, BaseProperty> {
    const properties = this.getProperties();
    
    // Parse CSS rules
    const rules = styles.split(';').filter(rule => rule.trim());
    
    rules.forEach(rule => {
      const [property, value] = rule.split(':').map(s => s.trim());
      if (property && value) {
        // Find matching property by CSS property name
        const matchingProperty = Object.values(properties).find(
          prop => prop.cssProperty === property
        );
        
        if (matchingProperty) {
          // Parse value based on property type
          matchingProperty.value = this.parseValue(matchingProperty, value);
        }
      }
    });

    return properties;
  }

  getPresets() {
    return [
      {
        name: 'Card',
        properties: {
          backgroundColor: '#ffffff',
          borderRadius: 8,
          padding: 16,
          borderWidth: 1,
          borderColor: '#e5e7eb',
          borderStyle: 'solid',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
        },
      },
      {
        name: 'Button Primary',
        properties: {
          backgroundColor: '#3b82f6',
          color: '#ffffff',
          padding: 12,
          borderRadius: 6,
          fontWeight: '600',
          border: 'none',
          cursor: 'pointer',
        },
      },
      {
        name: 'Button Secondary',
        properties: {
          backgroundColor: '#6b7280',
          color: '#ffffff',
          padding: 12,
          borderRadius: 6,
          fontWeight: '600',
          border: 'none',
          cursor: 'pointer',
        },
      },
      {
        name: 'Heading',
        properties: {
          fontSize: 24,
          fontWeight: 'bold',
          color: '#111827',
          marginBottom: 16,
          lineHeight: 1.25,
        },
      },
      {
        name: 'Centered Container',
        properties: {
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: 300,
          height: 200,
        },
      },
    ];
  }

  private parseValue(property: BaseProperty, value: string): any {
    switch (property.type) {
      case 'number':
      case 'range':
        // Remove units and parse as number
        const numericValue = parseFloat(value.replace(/[^\d.-]/g, ''));
        return isNaN(numericValue) ? property.defaultValue : numericValue;
      case 'boolean':
        return value === 'true';
      case 'color':
        return value;
      case 'select':
        // Check if value is in options
        const option = property.options?.find(opt => opt.value === value);
        return option ? value : property.defaultValue;
      default:
        return value;
    }
  }
}