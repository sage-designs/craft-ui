'use client';

import { 
  Conversation, 
  ConversationContent, 
  ConversationScrollButton 
} from '@/components/conversation';
import { 
  Message, 
  MessageAvatar, 
  MessageContent 
} from '@/components/message';
import {
  PromptInput,
  PromptInputButton,
  PromptInputModelSelect,
  PromptInputModelSelectContent,
  PromptInputModelSelectItem,
  PromptInputModelSelectTrigger,
  PromptInputModelSelectValue,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from '@/components/prompt-input';
import { Response } from '@/components/response';
import { 
  Sources, 
  SourcesContent, 
  SourcesTrigger 
} from '@/components/sources';
import { 
  Reasoning, 
  ReasoningContent, 
  ReasoningTrigger 
} from '@/components/reasoning';
import { Loader } from '@/components/loader';
import { useChat } from '@ai-sdk/react';
import { useState } from 'react';
import { GlobeIcon, Settings2Icon, BrainIcon } from 'lucide-react';
import { getDefaultTemplate, type ProjectTemplate } from '@/lib/config';

export default function EnhancedChatPage() {
  const [input, setInput] = useState('');
  const [currentTemplate] = useState<ProjectTemplate>(getDefaultTemplate());
  const [model, setModel] = useState<string>(currentTemplate.models[1].value); // GPT-4o mini as default
  const [webSearch, setWebSearch] = useState(false);
  const [showReasoning, setShowReasoning] = useState(true);

  const { messages, sendMessage, status } = useChat({
    api: '/api/chat',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      sendMessage(
        { text: input },
        {
          body: {
            model,
            webSearch,
            systemPrompt: currentTemplate.systemPrompt,
            temperature: currentTemplate.models.find(m => m.value === model)?.temperature || 0.7,
            maxTokens: currentTemplate.models.find(m => m.value === model)?.maxTokens || 4000,
          },
        }
      );
      setInput('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 relative size-full h-screen">
      <div className="flex flex-col h-full">
        {/* Header */}
        <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 pb-4 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold">{currentTemplate.name}</h1>
              <p className="text-sm text-muted-foreground">
                {currentTemplate.description}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-xs text-muted-foreground">
                {currentTemplate.models.find(m => m.value === model)?.name}
              </div>
            </div>
          </div>
        </header>

        {/* Chat Area */}
        <Conversation className="h-full">
          <ConversationContent>
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="max-w-2xl">
                  <div className="mb-6">
                    <BrainIcon className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
                    <h2 className="text-xl font-medium mb-2">Ready to assist you</h2>
                    <p className="text-muted-foreground mb-6">
                      {currentTemplate.description}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    {currentTemplate.examples.map((example, index) => (
                      <button
                        key={index}
                        onClick={() => setInput(example)}
                        className="p-3 bg-muted hover:bg-muted/80 rounded-lg text-left transition-colors"
                      >
                        <strong>Try:</strong> "{example}"
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {messages.map((message) => (
              <div key={message.id}>
                {/* Sources */}
                {message.role === 'assistant' && message.parts?.filter(part => part.type === 'source-url').length > 0 && (
                  <Sources>
                    <SourcesTrigger 
                      count={message.parts.filter(part => part.type === 'source-url').length} 
                    />
                    {message.parts
                      .filter(part => part.type === 'source-url')
                      .map((part, i) => (
                        <SourcesContent key={`${message.id}-${i}`}>
                          {/* Source component would be implemented based on part.url */}
                        </SourcesContent>
                      ))}
                  </Sources>
                )}

                <Message from={message.role}>
                  <MessageContent>
                    {message.parts?.map((part, i) => {
                      switch (part.type) {
                        case 'text':
                          return (
                            <Response key={`${message.id}-${i}`}>
                              {part.text}
                            </Response>
                          );
                        case 'reasoning':
                          return showReasoning ? (
                            <Reasoning 
                              key={`${message.id}-${i}`} 
                              className="w-full" 
                              isStreaming={status === 'streaming'}
                            >
                              <ReasoningTrigger />
                              <ReasoningContent>
                                {part.text}
                              </ReasoningContent>
                            </Reasoning>
                          ) : null;
                        default:
                          return null;
                      }
                    }) || (
                      <Response>
                        {message.content}
                      </Response>
                    )}
                  </MessageContent>
                  <MessageAvatar
                    src={message.role === 'user' ? '/user-avatar.svg' : '/ai-avatar.svg'}
                    name={message.role === 'user' ? 'You' : 'AI'}
                  />
                </Message>
              </div>
            ))}

            {status === 'submitted' && <Loader />}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        {/* Input Area */}
        <PromptInput onSubmit={handleSubmit} className="mt-4">
          <PromptInputTextarea
            onChange={(e) => setInput(e.target.value)}
            value={input}
            placeholder={`Ask anything about ${currentTemplate.name.toLowerCase()}...`}
          />
          <PromptInputToolbar>
            <PromptInputTools>
              {/* Web Search Toggle */}
              {currentTemplate.features.webSearch && (
                <PromptInputButton
                  variant={webSearch ? 'default' : 'ghost'}
                  onClick={() => setWebSearch(!webSearch)}
                  title="Toggle web search"
                >
                  <GlobeIcon size={16} />
                  <span>Search</span>
                </PromptInputButton>
              )}

              {/* Reasoning Toggle */}
              {currentTemplate.features.reasoning && (
                <PromptInputButton
                  variant={showReasoning ? 'default' : 'ghost'}
                  onClick={() => setShowReasoning(!showReasoning)}
                  title="Toggle reasoning display"
                >
                  <BrainIcon size={16} />
                  <span>Reasoning</span>
                </PromptInputButton>
              )}

              {/* Model Selector */}
              <PromptInputModelSelect
                onValueChange={(value) => setModel(value)}
                value={model}
              >
                <PromptInputModelSelectTrigger>
                  <PromptInputModelSelectValue />
                </PromptInputModelSelectTrigger>
                <PromptInputModelSelectContent>
                  {currentTemplate.models.map((modelConfig) => (
                    <PromptInputModelSelectItem 
                      key={modelConfig.value} 
                      value={modelConfig.value}
                    >
                      <div className="flex flex-col">
                        <span>{modelConfig.name}</span>
                        {modelConfig.description && (
                          <span className="text-xs text-muted-foreground">
                            {modelConfig.description}
                          </span>
                        )}
                      </div>
                    </PromptInputModelSelectItem>
                  ))}
                </PromptInputModelSelectContent>
              </PromptInputModelSelect>
            </PromptInputTools>

            <PromptInputSubmit disabled={!input} status={status} />
          </PromptInputToolbar>
        </PromptInput>
      </div>
    </div>
  );
}
