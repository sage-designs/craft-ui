'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Play, 
  Pause, 
  Square, 
  SkipBack, 
  SkipForward,
  Plus, 
  Trash2, 
  Copy,
  Clock,
  Zap,
  RotateCcw,
  Settings,
  Eye,
  EyeOff
} from 'lucide-react';

import type { ArtifactEditorProps, AnimationConfig } from './types';

const DEFAULT_ANIMATION_CONFIG: AnimationConfig = {
  type: 'keyframe',
  keyframes: [
    { time: 0, values: { x: 0, y: 0, scale: 1, opacity: 1 }, easing: 'easeInOut' },
    { time: 1, values: { x: 100, y: 0, scale: 1.2, opacity: 0.8 }, easing: 'easeInOut' }
  ],
  duration: 2000,
  delay: 0,
  easing: 'easeInOut',
  loop: false,
  yoyo: false,
  autoPlay: true,
  playbackRate: 1
};

const EASING_FUNCTIONS = [
  { value: 'linear', label: 'Linear' },
  { value: 'easeIn', label: 'Ease In' },
  { value: 'easeOut', label: 'Ease Out' },
  { value: 'easeInOut', label: 'Ease In Out' },
  { value: 'bounce', label: 'Bounce' },
  { value: 'elastic', label: 'Elastic' },
  { value: 'back', label: 'Back' },
  { value: 'circ', label: 'Circular' },
  { value: 'expo', label: 'Exponential' },
  { value: 'sine', label: 'Sine' }
];

const ANIMATION_TYPES = [
  { value: 'keyframe', label: 'Keyframe', description: 'Timeline-based keyframe animation' },
  { value: 'tween', label: 'Tween', description: 'Simple from-to animation' },
  { value: 'spring', label: 'Spring', description: 'Physics-based spring animation' }
];

const ANIMATABLE_PROPERTIES = [
  { value: 'x', label: 'Position X', type: 'number', min: -1000, max: 1000 },
  { value: 'y', label: 'Position Y', type: 'number', min: -1000, max: 1000 },
  { value: 'z', label: 'Position Z', type: 'number', min: -1000, max: 1000 },
  { value: 'rotationX', label: 'Rotation X', type: 'number', min: -360, max: 360 },
  { value: 'rotationY', label: 'Rotation Y', type: 'number', min: -360, max: 360 },
  { value: 'rotationZ', label: 'Rotation Z', type: 'number', min: -360, max: 360 },
  { value: 'scaleX', label: 'Scale X', type: 'number', min: 0, max: 5 },
  { value: 'scaleY', label: 'Scale Y', type: 'number', min: 0, max: 5 },
  { value: 'scale', label: 'Scale', type: 'number', min: 0, max: 5 },
  { value: 'opacity', label: 'Opacity', type: 'number', min: 0, max: 1 },
  { value: 'color', label: 'Color', type: 'color' }
];

export function AnimationEditor({ value, onChange }: ArtifactEditorProps) {
  const config = (value as AnimationConfig) || DEFAULT_ANIMATION_CONFIG;
  const [selectedKeyframe, setSelectedKeyframe] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [showPreview, setShowPreview] = useState(true);
  const timelineRef = useRef<HTMLDivElement>(null);

  const updateConfig = useCallback((updates: Partial<AnimationConfig>) => {
    onChange({ ...config, ...updates });
  }, [config, onChange]);

  const addKeyframe = () => {
    if (!config.keyframes) return;
    
    const newTime = config.keyframes.length > 0 
      ? Math.min(config.keyframes[config.keyframes.length - 1].time + 0.2, 1)
      : 0.5;
    
    const lastKeyframe = config.keyframes[config.keyframes.length - 1];
    const newKeyframe = {
      time: newTime,
      values: { ...lastKeyframe?.values || { x: 0, y: 0, scale: 1, opacity: 1 } },
      easing: 'easeInOut' as const
    };
    
    const newKeyframes = [...config.keyframes, newKeyframe].sort((a, b) => a.time - b.time);
    updateConfig({ keyframes: newKeyframes });
    setSelectedKeyframe(newKeyframes.length - 1);
  };

  const removeKeyframe = (index: number) => {
    if (!config.keyframes || config.keyframes.length <= 2) return;
    
    const newKeyframes = config.keyframes.filter((_, i) => i !== index);
    updateConfig({ keyframes: newKeyframes });
    
    if (selectedKeyframe >= newKeyframes.length) {
      setSelectedKeyframe(newKeyframes.length - 1);
    }
  };

  const updateKeyframe = (index: number, updates: Partial<typeof config.keyframes[0]>) => {
    if (!config.keyframes) return;
    
    const newKeyframes = [...config.keyframes];
    newKeyframes[index] = { ...newKeyframes[index], ...updates };
    
    // Sort by time if time was updated
    if (updates.time !== undefined) {
      newKeyframes.sort((a, b) => a.time - b.time);
      const newIndex = newKeyframes.findIndex(kf => kf === newKeyframes[index]);
      setSelectedKeyframe(newIndex);
    }
    
    updateConfig({ keyframes: newKeyframes });
  };

  const updateKeyframeProperty = (index: number, property: string, value: any) => {
    if (!config.keyframes) return;
    
    const newKeyframes = [...config.keyframes];
    newKeyframes[index] = {
      ...newKeyframes[index],
      values: { ...newKeyframes[index].values, [property]: value }
    };
    
    updateConfig({ keyframes: newKeyframes });
  };

  const handleTimelineClick = (event: React.MouseEvent) => {
    if (!timelineRef.current) return;
    
    const rect = timelineRef.current.getBoundingClientRect();
    const time = (event.clientX - rect.left) / rect.width;
    setCurrentTime(Math.max(0, Math.min(1, time)));
  };

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
    // In a real implementation, this would control actual animation playback
  };

  const resetAnimation = () => {
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const renderTimeline = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Timeline
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={resetAnimation}
            >
              <SkipBack className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={togglePlayback}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={addKeyframe}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Timeline Bar */}
        <div className="relative">
          <div
            ref={timelineRef}
            className="h-16 bg-muted rounded-lg border-2 border-dashed border-muted-foreground/20 cursor-pointer relative overflow-hidden"
            onClick={handleTimelineClick}
          >
            {/* Time markers */}
            <div className="absolute inset-0 flex">
              {[0, 0.25, 0.5, 0.75, 1].map(time => (
                <div
                  key={time}
                  className="absolute top-0 bottom-0 w-px bg-muted-foreground/30"
                  style={{ left: `${time * 100}%` }}
                />
              ))}
            </div>
            
            {/* Keyframes */}
            {config.keyframes?.map((keyframe, index) => (
              <div
                key={index}
                className={`absolute top-2 w-3 h-12 cursor-pointer transform -translate-x-1.5 ${
                  selectedKeyframe === index ? 'z-10' : 'z-0'
                }`}
                style={{ left: `${keyframe.time * 100}%` }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedKeyframe(index);
                }}
              >
                <div
                  className={`w-3 h-3 rounded-full border-2 ${
                    selectedKeyframe === index 
                      ? 'bg-primary border-primary shadow-lg scale-125' 
                      : 'bg-background border-primary'
                  } transition-all`}
                />
                <div className="w-0.5 h-9 bg-primary mx-auto" />
              </div>
            ))}
            
            {/* Current time indicator */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-20"
              style={{ left: `${currentTime * 100}%` }}
            />
          </div>
          
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>0s</span>
            <span>{(config.duration / 4000).toFixed(1)}s</span>
            <span>{(config.duration / 2000).toFixed(1)}s</span>
            <span>{(config.duration * 3 / 4000).toFixed(1)}s</span>
            <span>{(config.duration / 1000).toFixed(1)}s</span>
          </div>
        </div>

        {/* Animation Controls */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Duration (ms)</Label>
            <Input
              type="number"
              value={config.duration}
              onChange={(e) => updateConfig({ duration: Number(e.target.value) })}
              min={100}
              max={10000}
              step={100}
              className="mt-1"
            />
          </div>
          <div>
            <Label>Delay (ms)</Label>
            <Input
              type="number"
              value={config.delay}
              onChange={(e) => updateConfig({ delay: Number(e.target.value) })}
              min={0}
              max={5000}
              step={100}
              className="mt-1"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="loop"
              checked={!!config.loop}
              onChange={(e) => updateConfig({ loop: e.target.checked })}
              className="rounded"
            />
            <Label htmlFor="loop">Loop</Label>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="yoyo"
              checked={config.yoyo}
              onChange={(e) => updateConfig({ yoyo: e.target.checked })}
              className="rounded"
            />
            <Label htmlFor="yoyo">Yoyo</Label>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderKeyframeEditor = () => {
    if (!config.keyframes || selectedKeyframe >= config.keyframes.length) return null;
    
    const keyframe = config.keyframes[selectedKeyframe];
    
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Keyframe {selectedKeyframe + 1}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeKeyframe(selectedKeyframe)}
              disabled={config.keyframes.length <= 2}
              className="text-red-500 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Time Position</Label>
            <div className="space-y-2 mt-1">
              <Slider
                value={[keyframe.time]}
                onValueChange={([value]) => updateKeyframe(selectedKeyframe, { time: value })}
                min={0}
                max={1}
                step={0.01}
                className="w-full"
              />
              <div className="text-center text-xs text-muted-foreground">
                {(keyframe.time * 100).toFixed(1)}% ({(keyframe.time * config.duration / 1000).toFixed(2)}s)
              </div>
            </div>
          </div>

          <div>
            <Label>Easing</Label>
            <Select
              value={keyframe.easing}
              onValueChange={(value) => updateKeyframe(selectedKeyframe, { easing: value as any })}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EASING_FUNCTIONS.map(easing => (
                  <SelectItem key={easing.value} value={easing.value}>
                    {easing.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label>Properties</Label>
            {ANIMATABLE_PROPERTIES.map(prop => {
              const value = keyframe.values[prop.value];
              if (value === undefined) return null;
              
              return (
                <div key={prop.value} className="space-y-2">
                  <Label className="text-sm">{prop.label}</Label>
                  {prop.type === 'color' ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={value}
                        onChange={(e) => updateKeyframeProperty(selectedKeyframe, prop.value, e.target.value)}
                        className="h-8 w-12 rounded border cursor-pointer"
                      />
                      <Input
                        value={value}
                        onChange={(e) => updateKeyframeProperty(selectedKeyframe, prop.value, e.target.value)}
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Slider
                        value={[Number(value)]}
                        onValueChange={([newValue]) => updateKeyframeProperty(selectedKeyframe, prop.value, newValue)}
                        min={prop.min}
                        max={prop.max}
                        step={prop.value.includes('scale') || prop.value === 'opacity' ? 0.01 : 1}
                        className="w-full"
                      />
                      <div className="text-center text-xs text-muted-foreground">
                        {Number(value).toFixed(prop.value.includes('scale') || prop.value === 'opacity' ? 2 : 0)}
                        {prop.value.includes('rotation') ? '°' : ''}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderAnimationSettings = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-4 w-4" />
          Animation Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Animation Type</Label>
          <Select
            value={config.type}
            onValueChange={(value) => updateConfig({ type: value as any })}
          >
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ANIMATION_TYPES.map(type => (
                <SelectItem key={type.value} value={type.value}>
                  <div>
                    <div className="font-medium">{type.label}</div>
                    <div className="text-xs text-muted-foreground">{type.description}</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {config.type === 'spring' && (
          <div className="space-y-3">
            <Label>Spring Configuration</Label>
            <div className="grid grid-cols-1 gap-3">
              <div>
                <Label className="text-sm">Tension</Label>
                <Slider
                  value={[config.springConfig?.tension || 120]}
                  onValueChange={([value]) => updateConfig({ 
                    springConfig: { ...config.springConfig, tension: value } 
                  })}
                  min={1}
                  max={300}
                  step={1}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm">Friction</Label>
                <Slider
                  value={[config.springConfig?.friction || 14]}
                  onValueChange={([value]) => updateConfig({ 
                    springConfig: { ...config.springConfig, friction: value } 
                  })}
                  min={1}
                  max={40}
                  step={1}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm">Mass</Label>
                <Slider
                  value={[config.springConfig?.mass || 1]}
                  onValueChange={([value]) => updateConfig({ 
                    springConfig: { ...config.springConfig, mass: value } 
                  })}
                  min={0.1}
                  max={5}
                  step={0.1}
                  className="mt-1"
                />
              </div>
            </div>
          </div>
        )}

        <div>
          <Label>Playback Rate</Label>
          <div className="space-y-2 mt-1">
            <Slider
              value={[config.playbackRate]}
              onValueChange={([value]) => updateConfig({ playbackRate: value })}
              min={0.1}
              max={3}
              step={0.1}
              className="w-full"
            />
            <div className="text-center text-xs text-muted-foreground">
              {config.playbackRate}x
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="autoPlay"
            checked={config.autoPlay}
            onChange={(e) => updateConfig({ autoPlay: e.target.checked })}
            className="rounded"
          />
          <Label htmlFor="autoPlay">Auto Play</Label>
        </div>
      </CardContent>
    </Card>
  );

  const renderPreview = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Preview
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </CardTitle>
      </CardHeader>
      {showPreview && (
        <CardContent>
          <div className="h-48 bg-muted/50 rounded-lg border-2 border-dashed border-muted-foreground/20 flex items-center justify-center relative overflow-hidden">
            <div className="text-center">
              <div className="w-8 h-8 bg-primary rounded-full mx-auto mb-2 animate-pulse" />
              <p className="text-sm text-muted-foreground">Animation Preview</p>
              <p className="text-xs text-muted-foreground mt-1">
                {config.keyframes?.length || 0} keyframes • {(config.duration / 1000).toFixed(1)}s
              </p>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );

  return (
    <div className="h-full overflow-auto">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Play className="h-6 w-6" />
              Animation Editor
            </h2>
            <p className="text-muted-foreground">Create keyframe animations with easing and timeline controls</p>
          </div>
          <Badge variant="secondary">
            {config.type} • {config.keyframes?.length || 0} keyframes
          </Badge>
        </div>

        <Tabs defaultValue="timeline" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="keyframes">Keyframes</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>
          
          <TabsContent value="timeline" className="space-y-4">
            {renderTimeline()}
          </TabsContent>
          
          <TabsContent value="keyframes" className="space-y-4">
            {renderKeyframeEditor()}
          </TabsContent>
          
          <TabsContent value="settings" className="space-y-4">
            {renderAnimationSettings()}
          </TabsContent>
          
          <TabsContent value="preview" className="space-y-4">
            {renderPreview()}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}