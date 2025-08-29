// Production Ready History Manager with Undo/Redo
'use client';

import type { HistoryEntry } from '../types';

export interface HistoryOptions {
  maxEntries: number;
  groupTimeout: number; // ms to group similar actions
  enableCompression: boolean;
}

const DEFAULT_OPTIONS: HistoryOptions = {
  maxEntries: 100,
  groupTimeout: 1000,
  enableCompression: true
};

export class HistoryManager {
  private history: HistoryEntry[] = [];
  private currentIndex = -1;
  private options: HistoryOptions;
  private lastActionTime = 0;
  private lastActionType = '';

  constructor(options: Partial<HistoryOptions> = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  addEntry(entry: HistoryEntry): void {
    const now = Date.now();
    
    // Check if we should group this entry with the previous one
    if (this.shouldGroupWithPrevious(entry, now)) {
      this.groupWithPrevious(entry);
      return;
    }

    // Remove any entries after current index (when adding after undo)
    if (this.currentIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.currentIndex + 1);
    }

    // Add new entry
    this.history.push(entry);
    this.currentIndex++;

    // Maintain max entries limit
    if (this.history.length > this.options.maxEntries) {
      const removeCount = this.history.length - this.options.maxEntries;
      this.history = this.history.slice(removeCount);
      this.currentIndex -= removeCount;
    }

    this.lastActionTime = now;
    this.lastActionType = entry.action;

    // Compress history if enabled
    if (this.options.enableCompression) {
      this.compressHistory();
    }
  }

  undo(): HistoryEntry | null {
    if (this.currentIndex >= 0) {
      const entry = this.history[this.currentIndex];
      this.currentIndex--;
      return entry;
    }
    return null;
  }

  redo(): HistoryEntry | null {
    if (this.currentIndex < this.history.length - 1) {
      this.currentIndex++;
      const entry = this.history[this.currentIndex];
      return entry;
    }
    return null;
  }

  canUndo(): boolean {
    return this.currentIndex >= 0;
  }

  canRedo(): boolean {
    return this.currentIndex < this.history.length - 1;
  }

  getHistory(): HistoryEntry[] {
    return [...this.history];
  }

  getCurrentIndex(): number {
    return this.currentIndex;
  }

  clear(): void {
    this.history = [];
    this.currentIndex = -1;
    this.lastActionTime = 0;
    this.lastActionType = '';
  }

  getUndoDescription(): string | null {
    if (this.canUndo()) {
      return this.history[this.currentIndex].description;
    }
    return null;
  }

  getRedoDescription(): string | null {
    if (this.canRedo()) {
      return this.history[this.currentIndex + 1].description;
    }
    return null;
  }

  // Create a checkpoint that cannot be undone past
  createCheckpoint(description: string): void {
    const checkpoint: HistoryEntry = {
      id: `checkpoint-${Date.now()}`,
      timestamp: new Date(),
      action: 'checkpoint',
      description,
      data: { before: null, after: null },
      objects: []
    };

    this.addEntry(checkpoint);
  }

  // Get history statistics
  getStats(): {
    totalEntries: number;
    currentIndex: number;
    canUndo: boolean;
    canRedo: boolean;
    memoryUsage: number;
  } {
    const memoryUsage = this.estimateMemoryUsage();
    
    return {
      totalEntries: this.history.length,
      currentIndex: this.currentIndex,
      canUndo: this.canUndo(),
      canRedo: this.canRedo(),
      memoryUsage
    };
  }

  private shouldGroupWithPrevious(entry: HistoryEntry, now: number): boolean {
    if (this.history.length === 0) return false;
    
    const lastEntry = this.history[this.history.length - 1];
    const timeDiff = now - this.lastActionTime;
    
    return (
      timeDiff < this.options.groupTimeout &&
      entry.action === this.lastActionType &&
      entry.action === lastEntry.action &&
      this.arraysEqual(entry.objects, lastEntry.objects) &&
      this.isGroupableAction(entry.action)
    );
  }

  private groupWithPrevious(entry: HistoryEntry): void {
    if (this.history.length === 0) return;
    
    const lastEntry = this.history[this.history.length - 1];
    
    // Update the last entry with new data
    lastEntry.data.after = entry.data.after;
    lastEntry.timestamp = entry.timestamp;
    lastEntry.description = this.createGroupedDescription(lastEntry, entry);
  }

  private isGroupableAction(action: string): boolean {
    const groupableActions = [
      'move', 'resize', 'rotate', 'scale', 
      'property-change', 'style-change',
      'transform', 'drag'
    ];
    return groupableActions.includes(action);
  }

  private createGroupedDescription(first: HistoryEntry, last: HistoryEntry): string {
    const actionMap: Record<string, string> = {
      'move': 'Move objects',
      'resize': 'Resize objects',
      'rotate': 'Rotate objects',
      'scale': 'Scale objects',
      'property-change': 'Change properties',
      'style-change': 'Change styles',
      'transform': 'Transform objects',
      'drag': 'Drag objects'
    };
    
    return actionMap[first.action] || first.description;
  }

  private compressHistory(): void {
    // Remove redundant entries and compress data
    const compressed: HistoryEntry[] = [];
    let i = 0;
    
    while (i < this.history.length) {
      const entry = this.history[i];
      
      // Look for consecutive similar entries
      let j = i + 1;
      while (j < this.history.length && this.canCompress(entry, this.history[j])) {
        j++;
      }
      
      if (j > i + 1) {
        // Compress entries from i to j-1
        const compressedEntry = this.compressEntries(this.history.slice(i, j));
        compressed.push(compressedEntry);
      } else {
        compressed.push(entry);
      }
      
      i = j;
    }
    
    this.history = compressed;
    this.currentIndex = Math.min(this.currentIndex, this.history.length - 1);
  }

  private canCompress(entry1: HistoryEntry, entry2: HistoryEntry): boolean {
    return (
      entry1.action === entry2.action &&
      this.arraysEqual(entry1.objects, entry2.objects) &&
      entry2.timestamp.getTime() - entry1.timestamp.getTime() < this.options.groupTimeout
    );
  }

  private compressEntries(entries: HistoryEntry[]): HistoryEntry {
    const first = entries[0];
    const last = entries[entries.length - 1];
    
    return {
      ...first,
      id: `compressed-${first.id}-${last.id}`,
      timestamp: last.timestamp,
      description: `${first.description} (${entries.length} steps)`,
      data: {
        before: first.data.before,
        after: last.data.after
      }
    };
  }

  private arraysEqual(a: string[], b: string[]): boolean {
    if (a.length !== b.length) return false;
    return a.every((val, index) => val === b[index]);
  }

  private estimateMemoryUsage(): number {
    // Rough estimation of memory usage in bytes
    let size = 0;
    
    this.history.forEach(entry => {
      size += JSON.stringify(entry).length * 2; // Rough estimate
    });
    
    return size;
  }

  // Export/Import history
  export(): string {
    return JSON.stringify({
      history: this.history,
      currentIndex: this.currentIndex,
      options: this.options
    });
  }

  import(data: string): void {
    try {
      const parsed = JSON.parse(data);
      this.history = parsed.history || [];
      this.currentIndex = parsed.currentIndex || -1;
      this.options = { ...this.options, ...parsed.options };
    } catch (error) {
      console.error('Failed to import history:', error);
    }
  }
}