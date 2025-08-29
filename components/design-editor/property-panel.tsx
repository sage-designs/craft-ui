'use client';

import React from 'react';
import { ChevronDownIcon, ChevronRightIcon, RotateCcwIcon } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useDesignEditorStore } from '@/lib/stores/design-editor-store';
import { PropertyEditor } from './property-editor';
import { getAdapter } from '@/lib/adapters/adapter-registry';
import type { PropertyCategory } from '@/lib/stores/design-editor-store';

interface PropertyPanelProps {
  className?: string;
}

const categoryLabels: Record<PropertyCategory, string> = {
  layout: 'Layout',
  typography: 'Typography',
  colors: 'Colors',
  spacing: 'Spacing',
  borders: 'Borders',
  effects: 'Effects',
  transforms: 'Transforms',
  animations: 'Animations',
};

const categoryIcons: Record<PropertyCategory, React.ReactNode> = {
  layout: '📐',
  typography: '🔤',
  colors: '🎨',
  spacing: '📏',
  borders: '🔲',
  effects: '✨',
  transforms: '🔄',
  animations: '🎬',
};

export function PropertyPanel({ className }: PropertyPanelProps) {
  const {
    activeLibrary,
    selectedElement,
    properties,
    expandedSections,
    toggleSection,
    resetAllProperties,
  } = useDesignEditorStore();

  const adapter = getAdapter(activeLibrary);

  // Group properties by category
  const propertiesByCategory = React.useMemo(() => {
    const grouped: Record<PropertyCategory, typeof properties> = {
      layout: {},
      typography: {},
      colors: {},
      spacing: {},
      borders: {},
      effects: {},
      transforms: {},
      animations: {},
    };

    Object.entries(properties).forEach(([key, property]) => {
      if (grouped[property.category]) {
        grouped[property.category][key] = property;
      }
    });

    return grouped;
  }, [properties]);

  // Load properties from adapter when library changes
  React.useEffect(() => {
    if (adapter) {
      const adapterProperties = adapter.getProperties();
      useDesignEditorStore.getState().setProperties(adapterProperties);
    }
  }, [activeLibrary, adapter]);

  if (!selectedElement) {
    return (
      <div className={`flex items-center justify-center p-8 text-muted-foreground ${className}`}>
        <div className="text-center">
          <div className="text-4xl mb-2">🎯</div>
          <p>Select an element to edit its properties</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div>
          <h2 className="text-lg font-semibold">Properties</h2>
          <p className="text-sm text-muted-foreground">
            {selectedElement} • {activeLibrary}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={resetAllProperties}
          className="flex items-center gap-2"
        >
          <RotateCcwIcon className="h-4 w-4" />
          Reset
        </Button>
      </div>

      {/* Property Sections */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {Object.entries(categoryLabels).map(([category, label]) => {
            const categoryKey = category as PropertyCategory;
            const categoryProperties = propertiesByCategory[categoryKey];
            const hasProperties = Object.keys(categoryProperties).length > 0;
            const isExpanded = expandedSections.has(categoryKey);

            if (!hasProperties) return null;

            return (
              <Collapsible
                key={category}
                open={isExpanded}
                onOpenChange={() => toggleSection(categoryKey)}
              >
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full justify-start p-3 h-auto font-medium hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-3 w-full">
                      <span className="text-lg">{categoryIcons[categoryKey]}</span>
                      <span className="flex-1 text-left">{label}</span>
                      <span className="text-xs text-muted-foreground">
                        {Object.keys(categoryProperties).length}
                      </span>
                      {isExpanded ? (
                        <ChevronDownIcon className="h-4 w-4" />
                      ) : (
                        <ChevronRightIcon className="h-4 w-4" />
                      )}
                    </div>
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-3 pt-2 pb-4">
                  {Object.entries(categoryProperties).map(([key, property]) => (
                    <div key={key} className="pl-10">
                      <PropertyEditor property={property} />
                    </div>
                  ))}
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t bg-muted/20">
        <div className="text-xs text-muted-foreground text-center">
          {Object.keys(properties).length} properties loaded
        </div>
      </div>
    </div>
  );
}