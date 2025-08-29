'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { projectTemplates, type ProjectTemplate } from '@/lib/config';
import { 
  BrainIcon, 
  PaletteIcon, 
  CodeIcon, 
  SearchIcon, 
  PenToolIcon,
  ChevronRightIcon,
  SparklesIcon,
  GlobeIcon,
  FileUpIcon,
  PlayIcon
} from 'lucide-react';

const templateIcons = {
  'general-assistant': BrainIcon,
  'design-assistant': PaletteIcon,
  'code-assistant': CodeIcon,
  'research-assistant': SearchIcon,
  'writing-assistant': PenToolIcon,
};

const featureIcons = {
  webSearch: GlobeIcon,
  reasoning: BrainIcon,
  fileUpload: FileUpIcon,
  codeExecution: PlayIcon,
};

export default function TemplatesPage() {
  const router = useRouter();
  const [selectedTemplate, setSelectedTemplate] = useState<ProjectTemplate | null>(null);

  const handleTemplateSelect = (template: ProjectTemplate) => {
    // In a real app, you'd store this selection and use it in the chat page
    // For now, we'll navigate to the chat with the template ID as a query param
    router.push(`/chat?template=${template.id}`);
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Choose Your AI Assistant</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Select from our specialized AI assistant templates, each optimized for different types of tasks and workflows.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {projectTemplates.map((template) => {
          const IconComponent = templateIcons[template.id as keyof typeof templateIcons] || BrainIcon;
          
          return (
            <Card 
              key={template.id} 
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 ${
                selectedTemplate?.id === template.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => setSelectedTemplate(template)}
            >
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <IconComponent className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                </div>
                <CardDescription className="text-sm">
                  {template.description}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(template.features)
                      .filter(([_, enabled]) => enabled)
                      .map(([feature, _]) => {
                        const FeatureIcon = featureIcons[feature as keyof typeof featureIcons];
                        return (
                          <Badge key={feature} variant="secondary" className="text-xs">
                            <FeatureIcon className="h-3 w-3 mr-1" />
                            {feature.replace(/([A-Z])/g, ' $1').toLowerCase()}
                          </Badge>
                        );
                      })}
                  </div>
                  
                  <div className="text-xs text-muted-foreground">
                    {template.models.length} model{template.models.length !== 1 ? 's' : ''} available
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {selectedTemplate && (
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-primary/10">
                  {(() => {
                    const IconComponent = templateIcons[selectedTemplate.id as keyof typeof templateIcons] || BrainIcon;
                    return <IconComponent className="h-6 w-6 text-primary" />;
                  })()}
                </div>
                <div>
                  <CardTitle className="text-xl">{selectedTemplate.name}</CardTitle>
                  <CardDescription>{selectedTemplate.description}</CardDescription>
                </div>
              </div>
              <Button 
                onClick={() => handleTemplateSelect(selectedTemplate)}
                className="flex items-center gap-2"
              >
                Start Chatting
                <ChevronRightIcon className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <SparklesIcon className="h-4 w-4" />
                  Example Prompts
                </h4>
                <div className="space-y-2">
                  {selectedTemplate.examples.map((example, index) => (
                    <div key={index} className="p-3 bg-muted rounded-lg text-sm">
                      "{example}"
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-3">Available Features</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(selectedTemplate.features).map(([feature, enabled]) => {
                      const FeatureIcon = featureIcons[feature as keyof typeof featureIcons];
                      return (
                        <div key={feature} className={`flex items-center gap-2 p-2 rounded-lg text-sm ${
                          enabled ? 'bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300' : 
                          'bg-muted text-muted-foreground'
                        }`}>
                          <FeatureIcon className="h-4 w-4" />
                          {feature.replace(/([A-Z])/g, ' $1').toLowerCase()}
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-3">AI Models</h4>
                  <div className="space-y-2">
                    {selectedTemplate.models.map((model, index) => (
                      <div key={index} className="p-2 bg-muted rounded-lg">
                        <div className="font-medium text-sm">{model.name}</div>
                        {model.description && (
                          <div className="text-xs text-muted-foreground mt-1">{model.description}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      <div className="text-center">
        <p className="text-sm text-muted-foreground mb-4">
          Don't see what you're looking for? You can customize any template or create your own.
        </p>
        <Button variant="outline" onClick={() => router.push('/chat')}>
          Start with General Assistant
        </Button>
      </div>
