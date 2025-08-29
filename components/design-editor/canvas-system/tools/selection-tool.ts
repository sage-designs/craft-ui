// Production Ready Selection Tool
'use client';

import type { 
  Tool, 
  CanvasInstance, 
  CanvasEvent, 
  CanvasObject, 
  Point, 
  Bounds 
} from '../types';

export interface SelectionToolOptions {
  multiSelect: boolean;
  dragThreshold: number;
  snapToGrid: boolean;
  snapThreshold: number;
  showBounds: boolean;
  showHandles: boolean;
}

const DEFAULT_OPTIONS: SelectionToolOptions = {
  multiSelect: true,
  dragThreshold: 3,
  snapToGrid: true,
  snapThreshold: 5,
  showBounds: true,
  showHandles: true
};

export class SelectionTool implements Tool {
  id = 'selection';
  name = 'Selection';
  icon = 'cursor-arrow';
  cursor = 'default';
  shortcut = 'V';
  category = 'select' as const;
  options: SelectionToolOptions;

  private canvas: CanvasInstance | null = null;
  private isDragging = false;
  private isSelecting = false;
  private dragStart: Point | null = null;
  private lastMousePos: Point | null = null;
  private selectionBox: Bounds | null = null;
  private draggedObjects: CanvasObject[] = [];
  private originalPositions: Map<string, Point> = new Map();

  constructor(options: Partial<SelectionToolOptions> = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  activate(canvas: CanvasInstance): void {
    this.canvas = canvas;
    
    // Setup event listeners
    canvas.on('mousedown', this.handleMouseDown.bind(this));
    canvas.on('mousemove', this.handleMouseMove.bind(this));
    canvas.on('mouseup', this.handleMouseUp.bind(this));
    canvas.on('keydown', this.handleKeyDown.bind(this));
  }

  deactivate(): void {
    if (this.canvas) {
      this.canvas.off('mousedown', this.handleMouseDown.bind(this));
      this.canvas.off('mousemove', this.handleMouseMove.bind(this));
      this.canvas.off('mouseup', this.handleMouseUp.bind(this));
      this.canvas.off('keydown', this.handleKeyDown.bind(this));
    }
    
    this.canvas = null;
    this.reset();
  }

  private handleMouseDown(event: CanvasEvent): void {
    if (!this.canvas) return;

    this.dragStart = event.point;
    this.lastMousePos = event.point;
    
    // Find object under cursor
    const hitObject = this.getObjectAtPoint(event.point);
    
    if (hitObject) {
      this.handleObjectMouseDown(hitObject, event);
    } else {
      this.handleEmptySpaceMouseDown(event);
    }
  }

  private handleMouseMove(event: CanvasEvent): void {
    if (!this.canvas || !this.dragStart) return;

    const distance = this.getDistance(this.dragStart, event.point);
    
    if (!this.isDragging && !this.isSelecting && distance > this.options.dragThreshold) {
      if (this.draggedObjects.length > 0) {
        this.startDragging();
      } else {
        this.startSelecting();
      }
    }

    if (this.isDragging) {
      this.handleDragMove(event);
    } else if (this.isSelecting) {
      this.handleSelectionMove(event);
    }

    this.lastMousePos = event.point;
  }

  private handleMouseUp(event: CanvasEvent): void {
    if (!this.canvas) return;

    if (this.isDragging) {
      this.finishDragging();
    } else if (this.isSelecting) {
      this.finishSelecting();
    }

    this.reset();
  }

  private handleKeyDown(event: CanvasEvent): void {
    if (!this.canvas) return;

    const originalEvent = event.originalEvent as KeyboardEvent;
    
    switch (originalEvent.key) {
      case 'Delete':
      case 'Backspace':
        this.deleteSelected();
        break;
      case 'Escape':
        this.canvas.deselect();
        break;
      case 'a':
        if (originalEvent.ctrlKey || originalEvent.metaKey) {
          this.selectAll();
          originalEvent.preventDefault();
        }
        break;
    }
  }

  private handleObjectMouseDown(object: CanvasObject, event: CanvasEvent): void {
    if (!this.canvas) return;

    const selection = this.canvas.getSelection();
    const isSelected = selection.objects.includes(object.id);
    
    if (event.modifiers.shift && this.options.multiSelect) {
      // Toggle selection
      if (isSelected) {
        const newSelection = selection.objects.filter(id => id !== object.id);
        this.canvas.select(newSelection);
      } else {
        this.canvas.select([...selection.objects, object.id]);
      }
    } else if (!isSelected) {
      // Select single object
      this.canvas.select([object.id]);
    }

    // Prepare for dragging
    const currentSelection = this.canvas.getSelection();
    this.draggedObjects = currentSelection.objects
      .map(id => this.canvas!.getObject(id))
      .filter(Boolean) as CanvasObject[];
    
    // Store original positions
    this.originalPositions.clear();
    this.draggedObjects.forEach(obj => {
      this.originalPositions.set(obj.id, {
        x: obj.transform.x,
        y: obj.transform.y
      });
    });
  }

  private handleEmptySpaceMouseDown(event: CanvasEvent): void {
    if (!this.canvas) return;

    if (!event.modifiers.shift) {
      this.canvas.deselect();
    }
  }

  private startDragging(): void {
    this.isDragging = true;
    this.canvas?.emit('dragStart', {
      objects: this.draggedObjects,
      startPoint: this.dragStart
    });
  }

  private handleDragMove(event: CanvasEvent): void {
    if (!this.canvas || !this.dragStart || !this.lastMousePos) return;

    const delta = {
      x: event.point.x - this.lastMousePos.x,
      y: event.point.y - this.lastMousePos.y
    };

    // Apply snapping if enabled
    if (this.options.snapToGrid) {
      const config = this.canvas.getState().config;
      if (config.grid.snap) {
        delta.x = this.snapToGrid(delta.x, config.grid.size);
        delta.y = this.snapToGrid(delta.y, config.grid.size);
      }
    }

    // Update object positions
    this.draggedObjects.forEach(object => {
      const originalPos = this.originalPositions.get(object.id);
      if (originalPos) {
        const totalDelta = {
          x: event.point.x - this.dragStart!.x,
          y: event.point.y - this.dragStart!.y
        };

        this.canvas!.updateObject(object.id, {
          transform: {
            ...object.transform,
            x: originalPos.x + totalDelta.x,
            y: originalPos.y + totalDelta.y
          }
        });
      }
    });

    this.canvas.emit('dragMove', {
      objects: this.draggedObjects,
      delta,
      currentPoint: event.point
    });
  }

  private finishDragging(): void {
    if (!this.canvas) return;

    this.canvas.emit('dragEnd', {
      objects: this.draggedObjects,
      endPoint: this.lastMousePos
    });

    // Add history entry for the drag operation
    this.canvas.addHistoryEntry({
      id: `drag-${Date.now()}`,
      timestamp: new Date(),
      action: 'move',
      description: `Moved ${this.draggedObjects.length} object(s)`,
      data: {
        before: Array.from(this.originalPositions.entries()).map(([id, pos]) => ({
          id,
          transform: { x: pos.x, y: pos.y }
        })),
        after: this.draggedObjects.map(obj => ({
          id: obj.id,
          transform: { x: obj.transform.x, y: obj.transform.y }
        }))
      },
      objects: this.draggedObjects.map(obj => obj.id)
    });

    this.isDragging = false;
  }

  private startSelecting(): void {
    this.isSelecting = true;
    this.selectionBox = {
      x: this.dragStart!.x,
      y: this.dragStart!.y,
      width: 0,
      height: 0
    };
  }

  private handleSelectionMove(event: CanvasEvent): void {
    if (!this.dragStart || !this.selectionBox) return;

    this.selectionBox = {
      x: Math.min(this.dragStart.x, event.point.x),
      y: Math.min(this.dragStart.y, event.point.y),
      width: Math.abs(event.point.x - this.dragStart.x),
      height: Math.abs(event.point.y - this.dragStart.y)
    };

    // Find objects within selection box
    const objectsInBox = this.getObjectsInBounds(this.selectionBox);
    
    // Update selection preview
    this.canvas?.emit('selectionPreview', {
      bounds: this.selectionBox,
      objects: objectsInBox
    });
  }

  private finishSelecting(): void {
    if (!this.canvas || !this.selectionBox) return;

    const objectsInBox = this.getObjectsInBounds(this.selectionBox);
    
    if (objectsInBox.length > 0) {
      this.canvas.select(objectsInBox.map(obj => obj.id));
    }

    this.isSelecting = false;
    this.selectionBox = null;
  }

  private getObjectAtPoint(point: Point): CanvasObject | null {
    if (!this.canvas) return null;

    const objects = this.canvas.getAllObjects();
    
    // Check objects in reverse order (top to bottom)
    for (let i = objects.length - 1; i >= 0; i--) {
      const object = objects[i];
      if (this.isPointInObject(point, object)) {
        return object;
      }
    }

    return null;
  }

  private isPointInObject(point: Point, object: CanvasObject): boolean {
    const bounds = object.bounds;
    const transform = object.transform;
    
    // Simple bounding box check (could be enhanced for rotated objects)
    return (
      point.x >= transform.x &&
      point.x <= transform.x + bounds.width &&
      point.y >= transform.y &&
      point.y <= transform.y + bounds.height
    );
  }

  private getObjectsInBounds(bounds: Bounds): CanvasObject[] {
    if (!this.canvas) return [];

    const objects = this.canvas.getAllObjects();
    
    return objects.filter(object => {
      return this.boundsIntersect(bounds, {
        x: object.transform.x,
        y: object.transform.y,
        width: object.bounds.width,
        height: object.bounds.height
      });
    });
  }

  private boundsIntersect(a: Bounds, b: Bounds): boolean {
    return !(
      a.x + a.width < b.x ||
      b.x + b.width < a.x ||
      a.y + a.height < b.y ||
      b.y + b.height < a.y
    );
  }

  private getDistance(a: Point, b: Point): number {
    return Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2));
  }

  private snapToGrid(value: number, gridSize: number): number {
    return Math.round(value / gridSize) * gridSize;
  }

  private deleteSelected(): void {
    if (!this.canvas) return;

    const selection = this.canvas.getSelection();
    selection.objects.forEach(id => {
      this.canvas!.removeObject(id);
    });
    
    this.canvas.deselect();
  }

  private selectAll(): void {
    if (!this.canvas) return;

    const allObjects = this.canvas.getAllObjects();
    this.canvas.select(allObjects.map(obj => obj.id));
  }

  private reset(): void {
    this.isDragging = false;
    this.isSelecting = false;
    this.dragStart = null;
    this.lastMousePos = null;
    this.selectionBox = null;
    this.draggedObjects = [];
    this.originalPositions.clear();
  }
}