'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Filter } from 'lucide-react';
import type { ArtifactEditorProps } from './types';

export function FilterEffectEditor({ value, onChange }: ArtifactEditorProps) {
  return (
    <div className="h-full flex items-center justify-center">
      <Card className="w-96">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filter Effect Editor
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Filter className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">Coming Soon</h3>
            <p>Filter effect editor with blur, color adjustments, and custom shader effects.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}