'use client';

import React, { useState } from 'react';
import { 
  PanelLeftIcon, 
  PanelRightIcon, 
  SettingsIcon, 
  PaletteIcon,
  SearchIcon,
  HistoryIcon,
  UndoIcon,
  RedoIcon,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PropertyPanel } from './property-panel';
import { StyleManager } from './style-manager';
import { LibraryAdapterInterface } from './library-adapter-interface';
import { PropertyInspector } from './property-inspector';
import { ArtifactLibrary } from './artifact-editors/artifact-library';
import { useDesignEditorStore } from '@/lib/stores/design-editor-store';
import { initializeArtifactSystem } from '@/lib/artifact-system';

interface DesignEditorProps {
  className?: string;
  children?: React.ReactNode;
}

type PanelType = 'properties' | 'styles' | 'library' | 'inspector' | 'artifacts';

export function DesignEditor({ className, children }: DesignEditorProps) {
  const [leftPanel, setLeftPanel] = useState<PanelType>('artifacts');
  const [rightPanel, setRightPanel] = useState<PanelType>('inspector');
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);

  // Initialize artifact system on mount
  React.useEffect(() => {
    initializeArtifactSystem();
  }, []);

  const {
    selectedElement,
    selectElement,
    history,
    historyIndex,
    undo,
    redo,
  } = useDesignEditorStore();

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const panelComponents = {
    properties: PropertyPanel,
    styles: StyleManager,
    library: LibraryAdapterInterface,
    inspector: PropertyInspector,
    artifacts: ArtifactLibrary,
  };

  const panelIcons = {
    properties: PaletteIcon,
    styles: SettingsIcon,
    library: SearchIcon,
    inspector: HistoryIcon,
    artifacts: Sparkles,
  };

  const panelLabels = {
    properties: 'Properties',
    styles: 'Styles',
    library: 'Library',
    inspector: 'Inspector',
    artifacts: 'Artifacts',
  };

  const LeftPanelComponent = panelComponents[leftPanel];
  const RightPanelComponent = panelComponents[rightPanel];

  return (
    <div className={`flex h-screen bg-background ${className}`}>
      {/* Left Sidebar */}
      <div className={`flex transition-all duration-300 ${showLeftPanel ? 'w-80' : 'w-0'}`}>
        {showLeftPanel && (
          <div className="flex flex-col w-full border-r">
            {/* Left Panel Tabs */}
            <div className="flex border-b">
              {Object.entries(panelLabels).map(([key, label]) => {
                const Icon = panelIcons[key as PanelType];
                const isActive = leftPanel === key;
                
                return (
                  <Button
                    key={key}
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setLeftPanel(key as PanelType)}
                    className="flex-1 rounded-none border-r last:border-r-0"
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {label}
                  </Button>
                );
              })}
            </div>

            {/* Left Panel Content */}
            <div className="flex-1 overflow-hidden">
              <LeftPanelComponent />
            </div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Toolbar */}
        <div className="flex items-center justify-between p-4 border-b bg-muted/20">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowLeftPanel(!showLeftPanel)}
              className="flex items-center gap-2"
            >
              <PanelLeftIcon className="h-4 w-4" />
              {showLeftPanel ? 'Hide' : 'Show'} Panel
            </Button>

            <div className="h-4 w-px bg-border" />

            <Button
              variant="outline"
              size="sm"
              onClick={undo}
              disabled={!canUndo}
              className="flex items-center gap-2"
            >
              <UndoIcon className="h-4 w-4" />
              Undo
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={redo}
              disabled={!canRedo}
              className="flex items-center gap-2"
            >
              <RedoIcon className="h-4 w-4" />
              Redo
            </Button>

            <div className="h-4 w-px bg-border" />

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <HistoryIcon className="h-4 w-4" />
              {history.length} changes
            </div>
          </div>

          <div className="flex items-center gap-2">
            {selectedElement ? (
              <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                <div className="h-2 w-2 bg-blue-500 rounded-full" />
                {selectedElement}
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">
                No element selected
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowRightPanel(!showRightPanel)}
              className="flex items-center gap-2"
            >
              <PanelRightIcon className="h-4 w-4" />
              {showRightPanel ? 'Hide' : 'Show'} Panel
            </Button>
          </div>
        </div>

        {/* Main Canvas/Preview Area */}
        <div className="flex-1 overflow-hidden">
          {children || (
            <div className="flex items-center justify-center h-full bg-muted/10">
              <div className="text-center">
                <div className="text-6xl mb-4">🎨</div>
                <h2 className="text-2xl font-semibold mb-2">Design Editor</h2>
                <p className="text-muted-foreground mb-6 max-w-md">
                  Select an element to start editing its properties, or add your own preview component here.
                </p>
                <div className="flex gap-2 justify-center">
                  <Button
                    onClick={() => selectElement('sample-element')}
                    className="flex items-center gap-2"
                  >
                    <PaletteIcon className="h-4 w-4" />
                    Select Sample Element
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Sidebar */}
      <div className={`flex transition-all duration-300 ${showRightPanel ? 'w-80' : 'w-0'}`}>
        {showRightPanel && (
          <div className="flex flex-col w-full border-l">
            {/* Right Panel Tabs */}
            <div className="flex border-b">
              {Object.entries(panelLabels).map(([key, label]) => {
                const Icon = panelIcons[key as PanelType];
                const isActive = rightPanel === key;
                
                return (
                  <Button
                    key={key}
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setRightPanel(key as PanelType)}
                    className="flex-1 rounded-none border-r last:border-r-0"
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {label}
                  </Button>
                );
              })}
            </div>

            {/* Right Panel Content */}
            <div className="flex-1 overflow-hidden">
              <RightPanelComponent />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}