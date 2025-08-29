import { BaseLibraryAdapter } from './base-adapter';
import { BaseProperty } from '../stores/design-editor-store';

export class PixiJSAdapter extends BaseLibraryAdapter {
  library = 'pixijs' as const;

  // PixiJS specific property mappings
  private pixiFilters = {
    blur: 'BlurFilter',
    colorMatrix: 'ColorMatrixFilter',
    displacement: 'DisplacementFilter',
    noise: 'NoiseFilter',
    glow: 'GlowFilter',
    outline: 'OutlineFilter',
    drop_shadow: 'DropShadowFilter',
  };

  private pixiBlendModes = {
    normal: 'NORMAL',
    add: 'ADD',
    multiply: 'MULTIPLY',
    screen: 'SCREEN',
    overlay: 'OVERLAY',
    darken: 'DARKEN',
    lighten: 'LIGHTEN',
    color_dodge: 'COLOR_DODGE',
    color_burn: 'COLOR_BURN',
    hard_light: 'HARD_LIGHT',
    soft_light: 'SOFT_LIGHT',
    difference: 'DIFFERENCE',
    exclusion: 'EXCLUSION',
  };

  getProperties(): Record<string, BaseProperty> {
    return {
      // Transform Properties
      x: this.createProperty(
        'x',
        'X Position',
        'layout',
        'number',
        0,
        {
          min: -2000,
          max: 2000,
          step: 1,
          unit: 'px',
        }
      ),

      y: this.createProperty(
        'y',
        'Y Position',
        'layout',
        'number',
        0,
        {
          min: -2000,
          max: 2000,
          step: 1,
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
          min: 0,
          max: 2000,
          step: 1,
          unit: 'px',
        }
      ),

      height: this.createProperty(
        'height',
        'Height',
        'layout',
        'number',
        100,
        {
          min: 0,
          max: 2000,
          step: 1,
          unit: 'px',
        }
      ),

      scaleX: this.createProperty(
        'scaleX',
        'Scale X',
        'transforms',
        'number',
        1,
        {
          min: -5,
          max: 5,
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
          min: -5,
          max: 5,
          step: 0.1,
        }
      ),

      rotation: this.createProperty(
        'rotation',
        'Rotation',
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

      skewX: this.createProperty(
        'skewX',
        'Skew X',
        'transforms',
        'range',
        0,
        {
          min: -45,
          max: 45,
          step: 1,
          unit: '°',
        }
      ),

      skewY: this.createProperty(
        'skewY',
        'Skew Y',
        'transforms',
        'range',
        0,
        {
          min: -45,
          max: 45,
          step: 1,
          unit: '°',
        }
      ),

      // Anchor Properties
      anchorX: this.createProperty(
        'anchorX',
        'Anchor X',
        'layout',
        'range',
        0.5,
        {
          min: 0,
          max: 1,
          step: 0.01,
        }
      ),

      anchorY: this.createProperty(
        'anchorY',
        'Anchor Y',
        'layout',
        'range',
        0.5,
        {
          min: 0,
          max: 1,
          step: 0.01,
        }
      ),

      // Display Properties
      alpha: this.createProperty(
        'alpha',
        'Alpha',
        'effects',
        'range',
        1,
        {
          min: 0,
          max: 1,
          step: 0.01,
        }
      ),

      visible: this.createProperty(
        'visible',
        'Visible',
        'layout',
        'boolean',
        true
      ),

      interactive: this.createProperty(
        'interactive',
        'Interactive',
        'layout',
        'boolean',
        false
      ),

      buttonMode: this.createProperty(
        'buttonMode',
        'Button Mode',
        'layout',
        'boolean',
        false
      ),

      // Blend Mode
      blendMode: this.createProperty(
        'blendMode',
        'Blend Mode',
        'effects',
        'select',
        'normal',
        {
          options: Object.entries(this.pixiBlendModes).map(([key, value]) => ({
            label: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
            value: key,
          })),
        }
      ),

      // Tint
      tint: this.createProperty(
        'tint',
        'Tint',
        'colors',
        'color',
        '#ffffff'
      ),

      // Sprite Properties
      texture: this.createProperty(
        'texture',
        'Texture',
        'layout',
        'string',
        '',
        {
          placeholder: 'Enter texture path or URL',
        }
      ),

      // Graphics Properties
      fillColor: this.createProperty(
        'fillColor',
        'Fill Color',
        'colors',
        'color',
        '#ffffff'
      ),

      fillAlpha: this.createProperty(
        'fillAlpha',
        'Fill Alpha',
        'colors',
        'range',
        1,
        {
          min: 0,
          max: 1,
          step: 0.01,
        }
      ),

      lineColor: this.createProperty(
        'lineColor',
        'Line Color',
        'borders',
        'color',
        '#000000'
      ),

      lineWidth: this.createProperty(
        'lineWidth',
        'Line Width',
        'borders',
        'number',
        1,
        {
          min: 0,
          max: 20,
          step: 0.5,
          unit: 'px',
        }
      ),

      lineAlpha: this.createProperty(
        'lineAlpha',
        'Line Alpha',
        'borders',
        'range',
        1,
        {
          min: 0,
          max: 1,
          step: 0.01,
        }
      ),

      // Text Properties
      fontFamily: this.createProperty(
        'fontFamily',
        'Font Family',
        'typography',
        'select',
        'Arial',
        {
          options: [
            { label: 'Arial', value: 'Arial' },
            { label: 'Helvetica', value: 'Helvetica' },
            { label: 'Times New Roman', value: 'Times New Roman' },
            { label: 'Courier New', value: 'Courier New' },
            { label: 'Georgia', value: 'Georgia' },
            { label: 'Verdana', value: 'Verdana' },
          ],
        }
      ),

      fontSize: this.createProperty(
        'fontSize',
        'Font Size',
        'typography',
        'number',
        24,
        {
          min: 8,
          max: 200,
          step: 1,
          unit: 'px',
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
            { label: 'Normal', value: 'normal' },
            { label: 'Bold', value: 'bold' },
            { label: '100', value: '100' },
            { label: '200', value: '200' },
            { label: '300', value: '300' },
            { label: '400', value: '400' },
            { label: '500', value: '500' },
            { label: '600', value: '600' },
            { label: '700', value: '700' },
            { label: '800', value: '800' },
            { label: '900', value: '900' },
          ],
        }
      ),

      fontStyle: this.createProperty(
        'fontStyle',
        'Font Style',
        'typography',
        'select',
        'normal',
        {
          options: [
            { label: 'Normal', value: 'normal' },
            { label: 'Italic', value: 'italic' },
            { label: 'Oblique', value: 'oblique' },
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
          ],
        }
      ),

      wordWrap: this.createProperty(
        'wordWrap',
        'Word Wrap',
        'typography',
        'boolean',
        false
      ),

      wordWrapWidth: this.createProperty(
        'wordWrapWidth',
        'Word Wrap Width',
        'typography',
        'number',
        100,
        {
          min: 50,
          max: 1000,
          step: 10,
          unit: 'px',
        }
      ),

      // Filter Properties
      filters: this.createProperty(
        'filters',
        'Filters',
        'effects',
        'object',
        {},
        {
          placeholder: 'Enter filter configuration as JSON',
        }
      ),

      // Animation Properties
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

      loop: this.createProperty(
        'loop',
        'Loop Animation',
        'animations',
        'boolean',
        true
      ),

      autoPlay: this.createProperty(
        'autoPlay',
        'Auto Play',
        'animations',
        'boolean',
        true
      ),

      // Container Properties
      sortableChildren: this.createProperty(
        'sortableChildren',
        'Sortable Children',
        'layout',
        'boolean',
        false
      ),

      interactiveChildren: this.createProperty(
        'interactiveChildren',
        'Interactive Children',
        'layout',
        'boolean',
        true
      ),

      // Mask Properties
      mask: this.createProperty(
        'mask',
        'Mask',
        'effects',
        'string',
        '',
        {
          placeholder: 'Enter mask object reference',
        }
      ),

      // Culling Properties
      cullable: this.createProperty(
        'cullable',
        'Cullable',
        'layout',
        'boolean',
        false
      ),

      // Z-Index
      zIndex: this.createProperty(
        'zIndex',
        'Z-Index',
        'layout',
        'number',
        0,
        {
          min: -1000,
          max: 1000,
          step: 1,
        }
      ),
    };
  }

  generateStyles(properties: Record<string, BaseProperty>): string {
    // Generate PixiJS object configuration
    const config: any = {};

    Object.values(properties).forEach(property => {
      if (property.value !== property.defaultValue) {
        config[property.id] = this.transformPixiValue(property);
      }
    });

    return JSON.stringify(config, null, 2);
  }

  parseStyles(styles: string): Record<string, BaseProperty> {
    const properties = this.getProperties();
    
    try {
      const config = JSON.parse(styles);
      
      Object.entries(config).forEach(([key, value]) => {
        if (properties[key]) {
          properties[key].value = value;
        }
      });
    } catch (error) {
      console.error('Failed to parse PixiJS configuration:', error);
    }

    return properties;
  }

  generateCSS(properties: Record<string, BaseProperty>): string {
    // PixiJS doesn't use CSS, but we can generate equivalent CSS for reference
    const cssRules: string[] = [];

    Object.values(properties).forEach(property => {
      const cssEquivalent = this.getPixiToCSSMapping(property);
      if (cssEquivalent) {
        cssRules.push(cssEquivalent);
      }
    });

    return cssRules.join('\n');
  }

  generatePixiCode(properties: Record<string, BaseProperty>): string {
    // Generate actual PixiJS code
    const lines: string[] = [];
    const config = JSON.parse(this.generateStyles(properties));

    // Determine object type based on properties
    const hasTexture = config.texture;
    const hasFillColor = config.fillColor !== undefined;
    const hasFontSize = config.fontSize !== undefined;

    let objectType = 'Container';
    if (hasTexture) objectType = 'Sprite';
    else if (hasFontSize) objectType = 'Text';
    else if (hasFillColor) objectType = 'Graphics';

    lines.push(`// Create ${objectType}`);
    
    switch (objectType) {
      case 'Sprite':
        lines.push(`const sprite = new PIXI.Sprite(PIXI.Texture.from('${config.texture || 'path/to/texture.png'}'));`);
        lines.push('');
        this.addPixiPropertyCode(lines, 'sprite', config);
        break;

      case 'Text':
        const textStyle = this.generateTextStyle(config);
        lines.push(`const textStyle = new PIXI.TextStyle(${JSON.stringify(textStyle, null, 2)});`);
        lines.push(`const text = new PIXI.Text('Sample Text', textStyle);`);
        lines.push('');
        this.addPixiPropertyCode(lines, 'text', config, ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'textAlign', 'wordWrap', 'wordWrapWidth']);
        break;

      case 'Graphics':
        lines.push('const graphics = new PIXI.Graphics();');
        if (config.fillColor) {
          lines.push(`graphics.beginFill(${this.colorToHex(config.fillColor)}, ${config.fillAlpha || 1});`);
        }
        if (config.lineWidth > 0) {
          lines.push(`graphics.lineStyle(${config.lineWidth}, ${this.colorToHex(config.lineColor)}, ${config.lineAlpha || 1});`);
        }
        lines.push('graphics.drawRect(0, 0, 100, 100); // Adjust dimensions as needed');
        lines.push('graphics.endFill();');
        lines.push('');
        this.addPixiPropertyCode(lines, 'graphics', config, ['fillColor', 'fillAlpha', 'lineColor', 'lineWidth', 'lineAlpha']);
        break;

      default:
        lines.push('const container = new PIXI.Container();');
        lines.push('');
        this.addPixiPropertyCode(lines, 'container', config);
        break;
    }

    return lines.join('\n');
  }

  getPresets() {
    return [
      {
        name: 'Centered Sprite',
        properties: {
          anchorX: 0.5,
          anchorY: 0.5,
          x: 400,
          y: 300,
        },
      },
      {
        name: 'Button Style',
        properties: {
          interactive: true,
          buttonMode: true,
          anchorX: 0.5,
          anchorY: 0.5,
          scaleX: 1,
          scaleY: 1,
        },
      },
      {
        name: 'Fade Animation',
        properties: {
          alpha: 0.5,
          animationSpeed: 2,
          loop: true,
          autoPlay: true,
        },
      },
      {
        name: 'Title Text',
        properties: {
          fontSize: 48,
          fontWeight: 'bold',
          textAlign: 'center',
          anchorX: 0.5,
          anchorY: 0.5,
        },
      },
      {
        name: 'Rounded Rectangle',
        properties: {
          fillColor: '#4A90E2',
          fillAlpha: 1,
          lineWidth: 2,
          lineColor: '#2E5C8A',
          lineAlpha: 1,
        },
      },
    ];
  }

  private transformPixiValue(property: BaseProperty): any {
    switch (property.id) {
      case 'rotation':
        // Convert degrees to radians
        return (property.value * Math.PI) / 180;
      case 'skewX':
      case 'skewY':
        // Convert degrees to radians
        return (property.value * Math.PI) / 180;
      case 'tint':
      case 'fillColor':
      case 'lineColor':
        return this.colorToHex(property.value);
      case 'blendMode':
        return this.pixiBlendModes[property.value as keyof typeof this.pixiBlendModes] || 'NORMAL';
      case 'filters':
        return this.parseFilters(property.value);
      default:
        return property.value;
    }
  }

  private getPixiToCSSMapping(property: BaseProperty): string | null {
    const value = property.value;
    
    switch (property.id) {
      case 'x':
        return `left: ${value}px;`;
      case 'y':
        return `top: ${value}px;`;
      case 'width':
        return `width: ${value}px;`;
      case 'height':
        return `height: ${value}px;`;
      case 'scaleX':
      case 'scaleY':
        return `transform: scale(${property.id === 'scaleX' ? value : 1}, ${property.id === 'scaleY' ? value : 1});`;
      case 'rotation':
        return `transform: rotate(${value}deg);`;
      case 'alpha':
        return `opacity: ${value};`;
      case 'visible':
        return `display: ${value ? 'block' : 'none'};`;
      case 'fontFamily':
        return `font-family: ${value};`;
      case 'fontSize':
        return `font-size: ${value}px;`;
      case 'fontWeight':
        return `font-weight: ${value};`;
      case 'fontStyle':
        return `font-style: ${value};`;
      case 'textAlign':
        return `text-align: ${value};`;
      default:
        return null;
    }
  }

  private addPixiPropertyCode(lines: string[], objectName: string, config: any, excludeProps: string[] = []) {
    Object.entries(config).forEach(([key, value]) => {
      if (excludeProps.includes(key)) return;

      switch (key) {
        case 'x':
        case 'y':
        case 'width':
        case 'height':
        case 'alpha':
        case 'visible':
        case 'interactive':
        case 'buttonMode':
        case 'scaleX':
        case 'scaleY':
        case 'zIndex':
          lines.push(`${objectName}.${key} = ${value};`);
          break;
        case 'anchorX':
          lines.push(`${objectName}.anchor.x = ${value};`);
          break;
        case 'anchorY':
          lines.push(`${objectName}.anchor.y = ${value};`);
          break;
        case 'rotation':
        case 'skewX':
        case 'skewY':
          lines.push(`${objectName}.${key} = ${value}; // ${((value as number) * 180 / Math.PI).toFixed(1)}°`);
          break;
        case 'tint':
          lines.push(`${objectName}.tint = ${value};`);
          break;
        case 'blendMode':
          lines.push(`${objectName}.blendMode = PIXI.BLEND_MODES.${value};`);
          break;
        case 'filters':
          if (Array.isArray(value) && value.length > 0) {
            lines.push(`${objectName}.filters = [${value.map(f => `new PIXI.filters.${f}`).join(', ')}];`);
          }
          break;
      }
    });
  }

  private generateTextStyle(config: any): any {
    const style: any = {};
    
    if (config.fontFamily) style.fontFamily = config.fontFamily;
    if (config.fontSize) style.fontSize = config.fontSize;
    if (config.fontWeight) style.fontWeight = config.fontWeight;
    if (config.fontStyle) style.fontStyle = config.fontStyle;
    if (config.fillColor) style.fill = config.fillColor;
    if (config.textAlign) style.align = config.textAlign;
    if (config.wordWrap) {
      style.wordWrap = true;
      style.wordWrapWidth = config.wordWrapWidth || 100;
    }

    return style;
  }

  private colorToHex(color: string): string {
    if (color.startsWith('#')) {
      return `0x${color.slice(1)}`;
    }
    return color;
  }

  private parseFilters(filtersValue: any): string[] {
    if (typeof filtersValue === 'string') {
      try {
        filtersValue = JSON.parse(filtersValue);
      } catch {
        return [];
      }
    }

    if (Array.isArray(filtersValue)) {
      return filtersValue.map(filter => {
        if (typeof filter === 'string') {
          return this.pixiFilters[filter as keyof typeof this.pixiFilters] || filter;
        }
        return filter;
      });
    }

    return [];
  }
}