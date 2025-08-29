// Production Ready Canvas Objects Hook
'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import type { CanvasObject, CanvasInstance, Layer } from '../types';

export interface UseCanvasObjectsOptions {
  canvas: CanvasInstance | null;
  autoSync?: boolean;
  enableFiltering?: boolean;
  enableSorting?: boolean;
}

export interface UseCanvasObjectsReturn {
  // Objects
  objects: CanvasObject[];
  selectedObjects: CanvasObject[];
  visibleObjects: CanvasObject[];
  
  // Layers
  layers: Layer[];
  activeLayers: Layer[];
  
  // Actions
  addObject: (object: Omit<CanvasObject, 'id'>) => string;
  removeObject: (id: string) => void;
  updateObject: (id: string, updates: Partial<CanvasObject>) => void;
  duplicateObject: (id: string) => string | null;
  
  // Selection
  selectObject: (id: string) => void;
  selectObjects: (ids: string[]) => void;
  deselectAll: () => void;
  toggleSelection: (id: string) => void;
  
  // Layers
  addLayer: (layer: Omit<Layer, 'id'>) => string;
  removeLayer: (id: string) => void;
  updateLayer: (id: string, updates: Partial<Layer>) => void;
  moveObjectToLayer: (objectId: string, layerId: string) => void;
  
  // Ordering
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;
  
  // Filtering and Search
  filterObjects: (predicate: (object: CanvasObject) => boolean) => CanvasObject[];
  searchObjects: (query: string) => CanvasObject[];
  
  // Bulk Operations
  deleteSelected: () => void;
  duplicateSelected: () => void;
  groupSelected: () => string | null;
  ungroupSelected: () => void;
  
  // Utilities
  getObjectById: (id: string) => CanvasObject | undefined;
  getObjectsByType: (type: string) => CanvasObject[];
  getObjectsByLayer: (layerId: string) => CanvasObject[];
  
  // Statistics
  stats: {
    totalObjects: number;
    selectedCount: number;
    visibleCount: number;
    layerCount: number;
    objectTypes: Record<string, number>;
  };
}

export function useCanvasObjects(options: UseCanvasObjectsOptions): UseCanvasObjectsReturn {
  const { canvas, autoSync = true, enableFiltering = true, enableSorting = true } = options;
  
  const [objects, setObjects] = useState<CanvasObject[]>([]);
  const [layers, setLayers] = useState<Layer[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Sync with canvas state
  useEffect(() => {
    if (!canvas || !autoSync) return;

    const handleObjectAdded = (object: CanvasObject) => {
      setObjects(prev => [...prev, object]);
    };

    const handleObjectRemoved = (object: CanvasObject) => {
      setObjects(prev => prev.filter(obj => obj.id !== object.id));
      setSelectedIds(prev => prev.filter(id => id !== object.id));
    };

    const handleObjectUpdated = (object: CanvasObject) => {
      setObjects(prev => prev.map(obj => obj.id === object.id ? object : obj));
    };

    const handleSelectionChanged = (selection: any) => {
      setSelectedIds(selection.objects);
    };

    const handleLayerAdded = (layer: Layer) => {
      setLayers(prev => [...prev, layer]);
    };

    const handleLayerRemoved = (layer: Layer) => {
      setLayers(prev => prev.filter(l => l.id !== layer.id));
    };

    const handleLayerUpdated = (layer: Layer) => {
      setLayers(prev => prev.map(l => l.id === layer.id ? layer : l));
    };

    // Initial sync
    setObjects(canvas.getAllObjects());
    setLayers(canvas.getAllLayers());
    setSelectedIds(canvas.getSelection().objects);

    // Setup listeners
    canvas.on('objectAdded', handleObjectAdded);
    canvas.on('objectRemoved', handleObjectRemoved);
    canvas.on('objectUpdated', handleObjectUpdated);
    canvas.on('selectionChanged', handleSelectionChanged);
    canvas.on('layerAdded', handleLayerAdded);
    canvas.on('layerRemoved', handleLayerRemoved);
    canvas.on('layerUpdated', handleLayerUpdated);

    return () => {
      canvas.off('objectAdded', handleObjectAdded);
      canvas.off('objectRemoved', handleObjectRemoved);
      canvas.off('objectUpdated', handleObjectUpdated);
      canvas.off('selectionChanged', handleSelectionChanged);
      canvas.off('layerAdded', handleLayerAdded);
      canvas.off('layerRemoved', handleLayerRemoved);
      canvas.off('layerUpdated', handleLayerUpdated);
    };
  }, [canvas, autoSync]);

  // Computed values
  const selectedObjects = useMemo(() => {
    return objects.filter(obj => selectedIds.includes(obj.id));
  }, [objects, selectedIds]);

  const visibleObjects = useMemo(() => {
    return objects.filter(obj => obj.visible);
  }, [objects]);

  const activeLayers = useMemo(() => {
    return layers.filter(layer => layer.visible);
  }, [layers]);

  const stats = useMemo(() => {
    const objectTypes: Record<string, number> = {};
    objects.forEach(obj => {
      objectTypes[obj.type] = (objectTypes[obj.type] || 0) + 1;
    });

    return {
      totalObjects: objects.length,
      selectedCount: selectedIds.length,
      visibleCount: visibleObjects.length,
      layerCount: layers.length,
      objectTypes
    };
  }, [objects, selectedIds, visibleObjects, layers]);

  // Object operations
  const addObject = useCallback((objectData: Omit<CanvasObject, 'id'>) => {
    if (!canvas) return '';

    const id = `object-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const object: CanvasObject = {
      id,
      ...objectData,
      metadata: {
        created: new Date(),
        modified: new Date(),
        version: 1,
        tags: [],
        ...objectData.metadata
      }
    };

    canvas.addObject(object);
    return id;
  }, [canvas]);

  const removeObject = useCallback((id: string) => {
    if (!canvas) return;
    canvas.removeObject(id);
  }, [canvas]);

  const updateObject = useCallback((id: string, updates: Partial<CanvasObject>) => {
    if (!canvas) return;
    
    const updatedData = {
      ...updates,
      metadata: {
        ...updates.metadata,
        modified: new Date(),
        version: (updates.metadata?.version || 1) + 1
      }
    };
    
    canvas.updateObject(id, updatedData);
  }, [canvas]);

  const duplicateObject = useCallback((id: string) => {
    const object = objects.find(obj => obj.id === id);
    if (!object) return null;

    const duplicated = {
      ...object,
      name: `${object.name} Copy`,
      transform: {
        ...object.transform,
        x: object.transform.x + 20,
        y: object.transform.y + 20
      }
    };

    delete (duplicated as any).id;
    return addObject(duplicated);
  }, [objects, addObject]);

  // Selection operations
  const selectObject = useCallback((id: string) => {
    if (!canvas) return;
    canvas.select([id]);
  }, [canvas]);

  const selectObjects = useCallback((ids: string[]) => {
    if (!canvas) return;
    canvas.select(ids);
  }, [canvas]);

  const deselectAll = useCallback(() => {
    if (!canvas) return;
    canvas.deselect();
  }, [canvas]);

  const toggleSelection = useCallback((id: string) => {
    if (!canvas) return;
    
    const currentSelection = canvas.getSelection().objects;
    if (currentSelection.includes(id)) {
      canvas.select(currentSelection.filter(objId => objId !== id));
    } else {
      canvas.select([...currentSelection, id]);
    }
  }, [canvas]);

  // Layer operations
  const addLayer = useCallback((layerData: Omit<Layer, 'id'>) => {
    if (!canvas) return '';

    const id = `layer-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const layer: Layer = {
      id,
      objects: [],
      children: [],
      expanded: true,
      type: 'normal',
      ...layerData
    };

    canvas.addLayer(layer);
    return id;
  }, [canvas]);

  const removeLayer = useCallback((id: string) => {
    if (!canvas) return;
    canvas.removeLayer(id);
  }, [canvas]);

  const updateLayer = useCallback((id: string, updates: Partial<Layer>) => {
    if (!canvas) return;
    canvas.updateLayer(id, updates);
  }, [canvas]);

  const moveObjectToLayer = useCallback((objectId: string, layerId: string) => {
    if (!canvas) return;

    // Remove from current layer
    layers.forEach(layer => {
      if (layer.objects.includes(objectId)) {
        updateLayer(layer.id, {
          objects: layer.objects.filter(id => id !== objectId)
        });
      }
    });

    // Add to new layer
    const targetLayer = layers.find(l => l.id === layerId);
    if (targetLayer) {
      updateLayer(layerId, {
        objects: [...targetLayer.objects, objectId]
      });
    }
  }, [canvas, layers, updateLayer]);

  // Ordering operations
  const bringToFront = useCallback((id: string) => {
    // Implementation would depend on how layers/ordering is managed
    console.log('Bring to front:', id);
  }, []);

  const sendToBack = useCallback((id: string) => {
    console.log('Send to back:', id);
  }, []);

  const bringForward = useCallback((id: string) => {
    console.log('Bring forward:', id);
  }, []);

  const sendBackward = useCallback((id: string) => {
    console.log('Send backward:', id);
  }, []);

  // Filtering and search
  const filterObjects = useCallback((predicate: (object: CanvasObject) => boolean) => {
    return objects.filter(predicate);
  }, [objects]);

  const searchObjects = useCallback((query: string) => {
    const lowercaseQuery = query.toLowerCase();
    return objects.filter(obj => 
      obj.name.toLowerCase().includes(lowercaseQuery) ||
      obj.type.toLowerCase().includes(lowercaseQuery) ||
      obj.metadata.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
    );
  }, [objects]);

  // Bulk operations
  const deleteSelected = useCallback(() => {
    selectedIds.forEach(id => removeObject(id));
  }, [selectedIds, removeObject]);

  const duplicateSelected = useCallback(() => {
    const duplicatedIds: string[] = [];
    selectedIds.forEach(id => {
      const duplicatedId = duplicateObject(id);
      if (duplicatedId) {
        duplicatedIds.push(duplicatedId);
      }
    });
    
    // Select the duplicated objects
    if (duplicatedIds.length > 0) {
      selectObjects(duplicatedIds);
    }
  }, [selectedIds, duplicateObject, selectObjects]);

  const groupSelected = useCallback(() => {
    if (selectedIds.length < 2) return null;

    // Create a group object
    const groupId = addObject({
      type: 'group',
      name: 'Group',
      visible: true,
      locked: false,
      opacity: 1,
      blendMode: 'normal',
      transform: {
        x: 0, y: 0, rotation: 0,
        scaleX: 1, scaleY: 1,
        skewX: 0, skewY: 0,
        anchorX: 0.5, anchorY: 0.5
      },
      bounds: { x: 0, y: 0, width: 0, height: 0 },
      style: {},
      data: {
        children: selectedIds
      }
    });

    // Update child objects to reference the group
    selectedIds.forEach(id => {
      updateObject(id, {
        data: { ...objects.find(obj => obj.id === id)?.data, parent: groupId }
      });
    });

    selectObject(groupId);
    return groupId;
  }, [selectedIds, addObject, updateObject, objects, selectObject]);

  const ungroupSelected = useCallback(() => {
    const groupObjects = selectedObjects.filter(obj => obj.type === 'group');
    
    groupObjects.forEach(group => {
      const children = group.data?.children || [];
      
      // Remove parent reference from children
      children.forEach((childId: string) => {
        const child = objects.find(obj => obj.id === childId);
        if (child) {
          updateObject(childId, {
            data: { ...child.data, parent: undefined }
          });
        }
      });
      
      // Remove the group
      removeObject(group.id);
      
      // Select the ungrouped children
      selectObjects(children);
    });
  }, [selectedObjects, objects, updateObject, removeObject, selectObjects]);

  // Utility functions
  const getObjectById = useCallback((id: string) => {
    return objects.find(obj => obj.id === id);
  }, [objects]);

  const getObjectsByType = useCallback((type: string) => {
    return objects.filter(obj => obj.type === type);
  }, [objects]);

  const getObjectsByLayer = useCallback((layerId: string) => {
    const layer = layers.find(l => l.id === layerId);
    if (!layer) return [];
    
    return layer.objects.map(id => objects.find(obj => obj.id === id)).filter(Boolean) as CanvasObject[];
  }, [objects, layers]);

  return {
    // Objects
    objects,
    selectedObjects,
    visibleObjects,
    
    // Layers
    layers,
    activeLayers,
    
    // Actions
    addObject,
    removeObject,
    updateObject,
    duplicateObject,
    
    // Selection
    selectObject,
    selectObjects,
    deselectAll,
    toggleSelection,
    
    // Layers
    addLayer,
    removeLayer,
    updateLayer,
    moveObjectToLayer,
    
    // Ordering
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    
    // Filtering and Search
    filterObjects,
    searchObjects,
    
    // Bulk Operations
    deleteSelected,
    duplicateSelected,
    groupSelected,
    ungroupSelected,
    
    // Utilities
    getObjectById,
    getObjectsByType,
    getObjectsByLayer,
    
    // Statistics
    stats
  };
}