'use client';

import React from 'react';
import { RotateCcwIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDesignEditorStore } from '@/lib/stores/design-editor-store';
import type { BaseProperty } from '@/lib/stores/design-editor-store';

interface PropertyEditorProps {
  property: BaseProperty;
}

export function PropertyEditor({ property }: PropertyEditorProps) {
  const { updateProperty, resetProperty } = useDesignEditorStore();

  const handleValueChange = (value: any) => {
    updateProperty(property.id, value);
  };

  const handleReset = () => {
    resetProperty(property.id);
  };

  const isModified = property.value !== property.defaultValue;

  const renderEditor = () => {
    switch (property.type) {
      case 'string':
        return (
          <Input
            value={property.value || ''}
            onChange={(e) => handleValueChange(e.target.value)}
            placeholder={`Enter ${property.name.toLowerCase()}`}
            className="h-8"
          />
        );

      case 'number':
        return (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              value={property.value || ''}
              onChange={(e) => handleValueChange(Number(e.target.value))}
              min={property.min}
              max={property.max}
              step={property.step}
              className="h-8 flex-1"
            />
            {property.unit && (
              <span className="text-xs text-muted-foreground min-w-fit">
                {property.unit}
              </span>
            )}
          </div>
        );

      case 'range':
        return (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="range"
                value={property.value || property.defaultValue}
                onChange={(e) => handleValueChange(Number(e.target.value))}
                min={property.min}
                max={property.max}
                step={property.step}
                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-xs text-muted-foreground min-w-fit">
                {property.value}{property.unit}
              </span>
            </div>
          </div>
        );

      case 'boolean':
        return (
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={property.value || false}
              onChange={(e) => handleValueChange(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300"
            />
            <span className="text-sm">
              {property.value ? 'Enabled' : 'Disabled'}
            </span>
          </div>
        );

      case 'color':
        return (
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={property.value || '#000000'}
              onChange={(e) => handleValueChange(e.target.value)}
              className="h-8 w-16 rounded border border-input cursor-pointer"
            />
            <Input
              value={property.value || ''}
              onChange={(e) => handleValueChange(e.target.value)}
              placeholder="#000000"
              className="h-8 flex-1 font-mono text-sm"
            />
          </div>
        );

      case 'select':
        return (
          <Select
            value={property.value?.toString() || ''}
            onValueChange={(value) => {
              // Try to parse as number if the original value was a number
              const option = property.options?.find(opt => opt.value.toString() === value);
              handleValueChange(option?.value || value);
            }}
          >
            <SelectTrigger className="h-8">
              <SelectValue placeholder={`Select ${property.name.toLowerCase()}`} />
            </SelectTrigger>
            <SelectContent>
              {property.options?.map((option) => (
                <SelectItem key={option.value.toString()} value={option.value.toString()}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'object':
        return (
          <div className="space-y-2">
            <textarea
              value={JSON.stringify(property.value, null, 2)}
              onChange={(e) => {
                try {
                  const parsed = JSON.parse(e.target.value);
                  handleValueChange(parsed);
                } catch {
                  // Invalid JSON, don't update
                }
              }}
              className="w-full h-20 p-2 text-xs font-mono border rounded resize-none"
              placeholder="Enter JSON object"
            />
          </div>
        );

      default:
        return (
          <Input
            value={property.value?.toString() || ''}
            onChange={(e) => handleValueChange(e.target.value)}
            className="h-8"
          />
        );
    }
  };

  return (
    <div className="space-y-2">
      {/* Property Label */}
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium flex items-center gap-2">
          {property.name}
          {isModified && (
            <span className="h-2 w-2 bg-blue-500 rounded-full" title="Modified" />
          )}
        </label>
        {isModified && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="h-6 w-6 p-0 hover:bg-muted"
            title="Reset to default"
          >
            <RotateCcwIcon className="h-3 w-3" />
          </Button>
        )}
      </div>

      {/* Property Editor */}
      <div className="space-y-1">
        {renderEditor()}
        
        {/* Help Text */}
        {property.cssProperty && (
          <div className="text-xs text-muted-foreground">
            CSS: {property.cssProperty}
          </div>
        )}
        
        {/* Value Range Info */}
        {(property.type === 'number' || property.type === 'range') && 
         (property.min !== undefined || property.max !== undefined) && (
          <div className="text-xs text-muted-foreground">
            Range: {property.min ?? '∞'} - {property.max ?? '∞'}
          </div>
        )}
      </div>
    </div>
  );
}