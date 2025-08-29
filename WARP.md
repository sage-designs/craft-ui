# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

Emporium is an enhanced AI chatbot template built with Next.js 15, TypeScript, TailwindCSS, shadcn/ui, and AI Elements. It provides a comprehensive foundation for creating sophisticated AI-powered applications ranging from general assistants to specialized design editors and development environments.

## Common Development Commands

### Development Server
```bash
pnpm dev
```
Starts the development server with Turbopack on http://localhost:3000

### Build & Production
```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

### Code Quality
```bash
# Run ESLint
pnpm lint

# Type checking (TypeScript)
npx tsc --noEmit
```

### Package Management
Uses `pnpm` as the package manager:
```bash
# Install dependencies
pnpm install

# Add a new dependency
pnpm add <package>

# Add a dev dependency
pnpm add -D <package>
```

### shadcn/ui Component Management
```bash
# Add a new shadcn/ui component
npx shadcn add <component-name>
```

### AI Elements Management
```bash
# Install AI Elements components
npx ai-elements@latest

# Install AI SDK packages
pnpm add ai @ai-sdk/openai

# Set up environment variables (copy from .env.example)
cp .env.example .env.local
```

## Architecture & Structure

### Project Structure
- **`app/`** - Next.js App Router directory containing pages and layouts
  - `api/chat/` - Enhanced AI API routes with multi-provider support
  - `chat/` - Advanced chat interface with reasoning and sources
  - `templates/` - Template selector for different AI assistant types
  - `layout.tsx` - Root layout with font configuration and global CSS
  - `page.tsx` - Home page component
  - `globals.css` - Global styles with TailwindCSS v4 and custom CSS variables
- **`lib/`** - Utility functions and shared code
  - `config.ts` - Template configurations and AI assistant definitions
  - `utils.ts` - Utility functions including `cn()` for className merging
- **`public/`** - Static assets (SVG icons, images, avatars)
- **`components/`** - AI Elements and shadcn/ui components

### Technology Stack
- **Next.js 15** with App Router and Turbopack for fast development builds
- **React 19** with Server Components
- **TypeScript 5** with strict configuration
- **TailwindCSS v4** with custom CSS variables for theming
- **shadcn/ui** component library (New York style, with RSC and TSX support)
- **AI Elements** - Pre-built AI components (conversation, message, prompt-input)
- **Vercel AI SDK** - AI integration with streaming support
- **Lucide React** for icons
- **ESLint** with Next.js recommended configuration

### Key Configuration Files
- `components.json` - shadcn/ui configuration with path aliases
- `tsconfig.json` - TypeScript configuration with `@/*` path mapping
- `eslint.config.mjs` - ESLint flat config with Next.js rules
- `next.config.ts` - Next.js configuration (minimal setup)

### Styling Architecture
- Uses TailwindCSS v4 with CSS custom properties for theming
- Implements light/dark mode with CSS custom properties
- Custom color system using OKLCH color space
- Component styling follows shadcn/ui patterns with `cn()` utility for conditional classes

### AI Elements Architecture
- **Conversation Components** - `conversation.tsx`, `message.tsx` for chat interfaces
- **Input Components** - `prompt-input.tsx` with built-in submit handling
- **AI Provider Integration** - API routes in `app/api/chat/route.ts`
- **Streaming Support** - Real-time AI responses with `useChat` hook
- **Component Library** - 27+ pre-built components including actions, code-block, reasoning
- **Environment Setup** - Requires `OPENAI_API_KEY` in `.env.local`

### Template System
- **5 Specialized AI Assistants** - General, Design, Development, Research, Writing
- **Configurable Features** - Web search, reasoning display, file upload, code execution
- **Multi-Model Support** - GPT-4o, GPT-4o Mini, GPT-3.5 Turbo with per-template defaults
- **Template Selection UI** - Visual interface at `/templates` for choosing assistant type
- **Extensible Configuration** - Easy to add new templates in `lib/config.ts`

### Enhanced Features
- **Reasoning Display** - Shows AI thinking process with collapsible UI
- **Web Search Integration** - Real-time information with source citations
- **Advanced Message Handling** - Supports multiple content types and streaming
- **Model Switching** - Dynamic model selection per conversation
- **Responsive Design** - Mobile-first approach with dark/light mode

### Development Notes
- Uses Turbopack for faster development builds (`--turbopack` flag)
- Path aliases configured: `@/*` maps to project root
- ESLint ignores build directories (`.next/`, `out/`, `build/`)
- Strict TypeScript configuration enabled
