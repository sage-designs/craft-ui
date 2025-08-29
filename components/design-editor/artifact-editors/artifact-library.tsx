'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Search, 
  Plus, 
  Filter,
  Grid3X3,
  List,
  Sparkles, 
  Palette, 
  Box, 
  Layers, 
  Image, 
  Play, 
  Sun, 
  Globe, 
  Volume2, 
  Zap, 
  Code,
  Edit,
  Trash2,
  Copy,
  Download,
  Star,
  Clock,
  AlertTriangle,
  X
} from 'lucide-react';

import { ArtifactEditor } from './artifact-editor';
import { useArtifactStore } from '@/lib/stores/artifact-store';
import type { Artifact, ArtifactType } from './types';

interface ArtifactLibraryProps {
  artifacts?: Artifact[];
  onCreateArtifact?: (type: ArtifactType) => void;
  onEditArtifact?: (artifact: Artifact) => void;
  onDeleteArtifact?: (artifactId: string) => void;
  onDuplicateArtifact?: (artifact: Artifact) => void;
  onExportArtifact?: (artifact: Artifact) => void;
  className?: string;
}

const ARTIFACT_ICONS: Record<ArtifactType, React.ComponentType<any>> = {
  'particle-system': Sparkles,
  'gradient': Palette,
  '3d-model': Box,
  'material': Layers,
  'texture': Image,
  'animation': Play,
  'filter-effect': Filter,
  'lighting': Sun,
  'environment': Globe,
  'sound': Volume2,
  'physics': Zap,
  'shader': Code,
};

const ARTIFACT_CATEGORIES = {
  visual: ['particle-system', 'gradient', '3d-model', 'material', 'texture', 'animation', 'filter-effect', 'lighting', 'environment'],
  audio: ['sound'],
  physics: ['physics'],
  code: ['shader']
};

export function ArtifactLibrary({ 
  artifacts, 
  onCreateArtifact,
  onEditArtifact,
  onDeleteArtifact,
  onDuplicateArtifact,
  onExportArtifact,
  className 
}: ArtifactLibraryProps) {
  const { 
    artifacts: storeArtifacts, 
    searchQuery, 
    selectedCategory, 
    selectedType, 
    sortBy, 
    viewMode,
    isLoading,
    error,
    setSearchQuery,
    setSelectedCategory,
    setSelectedType,
    setSortBy,
    setViewMode,
    getFilteredArtifacts,
    createDefaultArtifact,
    exportArtifact,
    duplicateArtifact,
    deleteArtifact,
    clearError
  } = useArtifactStore();

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingArtifact, setEditingArtifact] = useState<Artifact | null>(null);

  // Use store artifacts if no artifacts prop provided
  const displayArtifacts = artifacts || storeArtifacts;

  // Use store's filtered artifacts or filter provided artifacts
  const filteredAndSortedArtifacts = useMemo(() => {
    if (!artifacts) {
      return getFilteredArtifacts();
    }
    
    // Filter provided artifacts using same logic as store
    let filtered = displayArtifacts.filter(artifact => {
      const matchesSearch = !searchQuery || 
        artifact.metadata.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        artifact.metadata.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        artifact.metadata.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesCategory = selectedCategory === 'all' || 
                             Object.entries(ARTIFACT_CATEGORIES).find(([cat, types]) => 
                               cat === selectedCategory && types.includes(artifact.metadata.type)
                             );
      
      const matchesType = selectedType === 'all' || artifact.metadata.type === selectedType;
      
      return matchesSearch && matchesCategory && matchesType;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.metadata.name.localeCompare(b.metadata.name);
        case 'date':
          return b.metadata.updatedAt.getTime() - a.metadata.updatedAt.getTime();
        case 'type':
          return a.metadata.type.localeCompare(b.metadata.type);
        default:
          return 0;
      }
    });

    return filtered;
  }, [displayArtifacts, searchQuery, selectedCategory, selectedType, sortBy, getFilteredArtifacts, artifacts]);

  const handleCreateArtifact = (type: ArtifactType) => {
    if (onCreateArtifact) {
      onCreateArtifact(type);
    } else {
      // Use store's create method
      const newArtifact = createDefaultArtifact(type);
      setEditingArtifact(newArtifact);
    }
    setShowCreateDialog(false);
  };

  const handleEditArtifact = (artifact: Artifact) => {
    if (onEditArtifact) {
      onEditArtifact(artifact);
    } else {
      setEditingArtifact(artifact);
    }
  };

  const handleSaveArtifact = (artifact: Artifact) => {
    if (onEditArtifact) {
      onEditArtifact(artifact);
    }
    setEditingArtifact(null);
  };

  const handleDeleteArtifact = (artifactId: string) => {
    if (onDeleteArtifact) {
      onDeleteArtifact(artifactId);
    } else {
      deleteArtifact(artifactId);
    }
  };

  const handleDuplicateArtifact = (artifact: Artifact) => {
    if (onDuplicateArtifact) {
      onDuplicateArtifact(artifact);
    } else {
      duplicateArtifact(artifact.metadata.id);
    }
  };

  const handleExportArtifact = (artifact: Artifact) => {
    if (onExportArtifact) {
      onExportArtifact(artifact);
    } else {
      exportArtifact(artifact.metadata.id);
    }
  };

  const renderArtifactCard = (artifact: Artifact) => {
    const IconComponent = ARTIFACT_ICONS[artifact.metadata.type];
    
    return (
      <Card key={artifact.metadata.id} className="group hover:shadow-lg transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <IconComponent className="h-5 w-5 text-primary" />
              <div>
                <CardTitle className="text-sm font-medium">{artifact.metadata.name}</CardTitle>
                <p className="text-xs text-muted-foreground capitalize">{artifact.metadata.type.replace('-', ' ')}</p>
              </div>
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleEditArtifact(artifact)}
                className="h-6 w-6 p-0"
              >
                <Edit className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDuplicateArtifact(artifact)}
                className="h-6 w-6 p-0"
              >
                <Copy className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleExportArtifact(artifact)}
                className="h-6 w-6 p-0"
              >
                <Download className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDeleteArtifact(artifact.metadata.id)}
                className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {artifact.metadata.description && (
            <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
              {artifact.metadata.description}
            </p>
          )}
          
          {artifact.metadata.tags && artifact.metadata.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {artifact.metadata.tags.slice(0, 3).map((tag, index) => (
                <Badge key={index} variant="secondary" className="text-xs px-1 py-0">
                  {tag}
                </Badge>
              ))}
              {artifact.metadata.tags.length > 3 && (
                <Badge variant="secondary" className="text-xs px-1 py-0">
                  +{artifact.metadata.tags.length - 3}
                </Badge>
              )}
            </div>
          )}
          
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {artifact.metadata.updatedAt.toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3" />
              {artifact.metadata.version}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderArtifactListItem = (artifact: Artifact) => {
    const IconComponent = ARTIFACT_ICONS[artifact.metadata.type];
    
    return (
      <Card key={artifact.metadata.id} className="group hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1">
              <IconComponent className="h-5 w-5 text-primary" />
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-sm truncate">{artifact.metadata.name}</h3>
                <p className="text-xs text-muted-foreground truncate">
                  {artifact.metadata.description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs capitalize">
                  {artifact.metadata.type.replace('-', ' ')}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {artifact.metadata.updatedAt.toLocaleDateString()}
                </span>
              </div>
            </div>
            
            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 ml-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleEditArtifact(artifact)}
                className="h-8 w-8 p-0"
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDuplicateArtifact(artifact)}
                className="h-8 w-8 p-0"
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleExportArtifact(artifact)}
                className="h-8 w-8 p-0"
              >
                <Download className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDeleteArtifact(artifact.metadata.id)}
                className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (editingArtifact) {
    return (
      <ArtifactEditor
        artifact={editingArtifact}
        onSave={handleSaveArtifact}
        onCancel={() => setEditingArtifact(null)}
        className={className}
      />
    );
  }

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Error Display */}
      {error && (
        <div className="p-4 bg-red-50 border-b border-red-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-sm font-medium">{error}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={clearError}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div>
          <h2 className="text-lg font-semibold">Artifact Library</h2>
          <p className="text-sm text-muted-foreground">
            {filteredAndSortedArtifacts.length} of {displayArtifacts.length} artifacts
            {isLoading && ' (Loading...)'}
          </p>
        </div>
        
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Artifact
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 p-4 border-b bg-muted/50">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search artifacts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="visual">Visual</SelectItem>
            <SelectItem value="audio">Audio</SelectItem>
            <SelectItem value="physics">Physics</SelectItem>
            <SelectItem value="code">Code</SelectItem>
          </SelectContent>
        </Select>
        
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {Object.keys(ARTIFACT_ICONS).map(type => (
              <SelectItem key={type} value={type}>
                {type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Select value={sortBy} onValueChange={(value) => setSortBy(value as any)}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date">Date</SelectItem>
            <SelectItem value="name">Name</SelectItem>
            <SelectItem value="type">Type</SelectItem>
          </SelectContent>
        </Select>
        
        <div className="flex border rounded-md">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('grid')}
            className="rounded-r-none"
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('list')}
            className="rounded-l-none"
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {filteredAndSortedArtifacts.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-lg font-semibold mb-2">No artifacts found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || selectedCategory !== 'all' || selectedType !== 'all'
                  ? 'Try adjusting your filters'
                  : 'Create your first artifact to get started'
                }
              </p>
              {!searchQuery && selectedCategory === 'all' && selectedType === 'all' && (
                <Button onClick={() => setShowCreateDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Artifact
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className={
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
              : 'space-y-2'
          }>
            {filteredAndSortedArtifacts.map(artifact => 
              viewMode === 'grid' 
                ? renderArtifactCard(artifact)
                : renderArtifactListItem(artifact)
            )}
          </div>
        )}
      </div>

      {/* Create Dialog */}
      {showCreateDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-96 max-h-[80vh] overflow-auto">
            <CardHeader>
              <CardTitle>Create New Artifact</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(ARTIFACT_ICONS).map(([type, IconComponent]) => (
                  <Button
                    key={type}
                    variant="outline"
                    className="h-20 flex flex-col gap-2"
                    onClick={() => handleCreateArtifact(type as ArtifactType)}
                  >
                    <IconComponent className="h-6 w-6" />
                    <span className="text-xs capitalize">
                      {type.replace('-', ' ')}
                    </span>
                  </Button>
                ))}
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}