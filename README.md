# Enhanced AI Chatbot Template

A comprehensive, production-ready chatbot template built with Next.js 15, AI Elements, and the Vercel AI SDK. This template provides everything you need to create sophisticated AI-powered applications ranging from general assistants to specialized design editors and development environments.

## 🚀 Features

### ✨ **Multiple AI Assistant Templates**
- **General Assistant** - Versatile AI for everyday tasks
- **Design & Creative Assistant** - Specialized for creative and design work
- **Development Assistant** - Expert coding and technical guidance
- **Research & Analysis Assistant** - Academic and research support
- **Writing & Content Assistant** - Professional writing and editing

### 🧠 **Advanced AI Capabilities**
- **Reasoning Display** - See how the AI thinks through problems
- **Web Search Integration** - Real-time information retrieval with citations
- **Multi-Model Support** - GPT-4o, GPT-4o Mini, GPT-3.5 Turbo
- **Streaming Responses** - Real-time message generation
- **Context Preservation** - Maintains conversation history

### 🎨 **Modern UI/UX**
- **AI Elements Integration** - 27+ pre-built AI components
- **shadcn/ui Components** - Beautiful, accessible UI components
- **Responsive Design** - Works perfectly on all devices
- **Dark/Light Mode** - Automatic theme switching
- **Smooth Animations** - Polished user experience

### 🔧 **Developer Experience**
- **TypeScript** - Full type safety
- **Modular Architecture** - Easy to extend and customize
- **Configuration System** - Flexible template management
- **Hot Reload** - Fast development with Turbopack
- **ESLint & Prettier** - Code quality tools

## 🏗 Architecture

### Project Structure
```
├── app/
│   ├── api/chat/          # AI API routes
│   ├── chat/              # Enhanced chat interface
│   ├── templates/         # Template selector
│   └── page.tsx           # Home page
├── components/            # AI Elements components
├── lib/
│   ├── config.ts          # Template configurations
│   └── utils.ts           # Utility functions
└── public/                # Static assets
```

### Key Components

#### **Configuration System** (`lib/config.ts`)
- Defines AI assistant templates with specialized prompts
- Configures available models and features per template
- Manages themes and example prompts

#### **Enhanced Chat Interface** (`app/chat/page.tsx`)
- Advanced message handling with reasoning and sources
- Model selection and feature toggles
- Streaming support with loading states

#### **Template Selector** (`app/templates/page.tsx`)
- Visual template selection interface
- Feature comparison and model information
- Direct navigation to specialized assistants

## 🚦 Getting Started

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm
- OpenAI API key

### Installation

1. **Clone and setup:**
   ```bash
   git clone <your-repo>
   cd emporium
   pnpm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env.local
   # Add your OPENAI_API_KEY to .env.local
   ```

3. **Start development server:**
   ```bash
   pnpm dev
   ```

4. **Visit the application:**
   - Home: http://localhost:3000
   - Templates: http://localhost:3000/templates
   - Chat: http://localhost:3000/chat

## 📝 Usage

### Basic Usage
1. Visit `/templates` to choose an AI assistant type
2. Select features like web search and reasoning display
3. Choose your preferred AI model
4. Start chatting with context-aware responses

### Advanced Features

#### **Web Search**
Enable web search to get real-time information with source citations:
```typescript
const { messages, sendMessage } = useChat({
  body: { webSearch: true }
});
```

#### **Reasoning Display**
Show AI reasoning process for transparency:
```typescript
<Reasoning isStreaming={status === 'streaming'}>
  <ReasoningTrigger />
  <ReasoningContent>{reasoningText}</ReasoningContent>
</Reasoning>
```

#### **Custom Templates**
Create your own specialized assistant:
```typescript
const customTemplate: ProjectTemplate = {
  id: 'custom-assistant',
  name: 'Custom Assistant',
  systemPrompt: 'Your specialized prompt here...',
  models: [/* available models */],
  features: { /* enabled features */ },
  // ... other config
};
```

## 🛠 Customization

### Adding New Templates
1. Define template in `lib/config.ts`:
   ```typescript
   {
     id: 'my-assistant',
     name: 'My Specialized Assistant',
     systemPrompt: 'Custom instructions...',
     // ... configuration
   }
   ```

2. Add icon mapping in `app/templates/page.tsx`
3. Template automatically appears in selector

### Extending AI Capabilities
- **New Models**: Add providers to `app/api/chat/route.ts`
- **Custom Features**: Extend template feature flags
- **UI Components**: Leverage AI Elements library

### Styling Customization
- **Colors**: Modify CSS variables in `app/globals.css`
- **Components**: Customize shadcn/ui components
- **Layouts**: Adjust responsive breakpoints

## 📦 Deployment

### Vercel (Recommended)
```bash
pnpm build
vercel deploy
```

### Environment Variables
- `OPENAI_API_KEY` - Required for AI functionality
- `NEXT_PUBLIC_APP_URL` - Your app domain

## 🧪 Development

### Available Scripts
```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm type-check   # Run TypeScript checks
```

### Adding AI Elements Components
```bash
npx ai-elements@latest  # Install/update components
```

### Adding shadcn/ui Components
```bash
npx shadcn add <component-name>
```

## 🎯 Use Cases

This template is perfect for building:

- **Customer Support Bots** - Specialized knowledge bases
- **Design Tools** - AI-powered creative assistance  
- **Code Editors** - Intelligent development environments
- **Research Platforms** - Academic and professional research
- **Content Management** - Writing and editing workflows
- **Educational Apps** - Interactive learning experiences

## 🔗 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [AI SDK Documentation](https://ai-sdk.dev)
- [AI Elements Examples](https://ai-sdk.dev/elements)
- [shadcn/ui Components](https://ui.shadcn.com)

## 📄 License

MIT License - feel free to use this template for your projects!

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines and submit pull requests for any improvements.

---

Built with ❤️ using Next.js 15, AI Elements, and the Vercel AI SDK.
