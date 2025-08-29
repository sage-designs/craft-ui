export interface ModelConfig {
  name: string;
  value: string;
  description?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  models: ModelConfig[];
  features: {
    webSearch: boolean;
    reasoning: boolean;
    fileUpload: boolean;
    codeExecution: boolean;
  };
  theme: {
    primary: string;
    accent: string;
    background: string;
  };
  examples: string[];
}

export const models: ModelConfig[] = [
  {
    name: 'GPT-4o',
    value: 'openai/gpt-4o',
    description: 'Most capable GPT-4 model, great for complex tasks',
    maxTokens: 4096,
    temperature: 0.7,
  },
  {
    name: 'GPT-4o Mini',
    value: 'openai/gpt-4o-mini',
    description: 'Faster and more cost-effective GPT-4 model',
    maxTokens: 4096,
    temperature: 0.7,
  },
  {
    name: 'GPT-3.5 Turbo',
    value: 'openai/gpt-3.5-turbo',
    description: 'Fast and efficient for most conversational tasks',
    maxTokens: 4096,
    temperature: 0.7,
  },
];

export const projectTemplates: ProjectTemplate[] = [
  {
    id: 'general-assistant',
    name: 'General AI Assistant',
    description: 'A versatile AI assistant for general conversations and tasks',
    systemPrompt: `You are a helpful, knowledgeable, and friendly AI assistant. You can help with a wide range of topics including answering questions, providing explanations, helping with analysis, creative writing, and problem-solving. Always strive to be accurate, helpful, and clear in your responses.`,
    models: models,
    features: {
      webSearch: true,
      reasoning: true,
      fileUpload: true,
      codeExecution: false,
    },
    theme: {
      primary: 'hsl(222, 84%, 55%)',
      accent: 'hsl(210, 40%, 98%)',
      background: 'hsl(0, 0%, 100%)',
    },
    examples: [
      'What are the latest trends in web development?',
      'Help me brainstorm ideas for a mobile app',
      'Explain quantum computing in simple terms',
      'What are the benefits of renewable energy?',
    ],
  },
  {
    id: 'design-assistant',
    name: 'Design & Creative Assistant',
    description: 'AI assistant specialized in design, creativity, and visual arts',
    systemPrompt: `You are a creative design assistant with expertise in visual design, UX/UI, graphic design, branding, and creative problem-solving. You help with design concepts, color theory, typography, layout principles, and creative ideation. Provide practical, actionable advice while considering current design trends and best practices.`,
    models: models,
    features: {
      webSearch: true,
      reasoning: true,
      fileUpload: true,
      codeExecution: false,
    },
    theme: {
      primary: 'hsl(271, 81%, 56%)',
      accent: 'hsl(270, 20%, 98%)',
      background: 'hsl(0, 0%, 100%)',
    },
    examples: [
      'Create a color palette for a sustainable fashion brand',
      'What are the latest UI design trends for 2024?',
      'Help me design a logo concept for a tech startup',
      'Suggest typography combinations for a modern website',
    ],
  },
  {
    id: 'code-assistant',
    name: 'Development Assistant',
    description: 'AI assistant for software development, coding, and technical guidance',
    systemPrompt: `You are an expert software development assistant with deep knowledge of programming languages, frameworks, best practices, and software architecture. You help with code review, debugging, algorithm design, system architecture, and technical problem-solving. Always provide clean, well-documented code examples and explain your reasoning.`,
    models: models,
    features: {
      webSearch: true,
      reasoning: true,
      fileUpload: true,
      codeExecution: true,
    },
    theme: {
      primary: 'hsl(142, 76%, 36%)',
      accent: 'hsl(138, 76%, 97%)',
      background: 'hsl(0, 0%, 100%)',
    },
    examples: [
      'Help me optimize this React component for performance',
      'Explain the differences between SQL and NoSQL databases',
      'Review my API design for a REST service',
      'What are the best practices for error handling in Node.js?',
    ],
  },
  {
    id: 'research-assistant',
    name: 'Research & Analysis Assistant',
    description: 'AI assistant for research, data analysis, and academic work',
    systemPrompt: `You are a research assistant specialized in information gathering, analysis, and academic support. You help with literature reviews, data interpretation, research methodology, citation formatting, and critical thinking. Always verify information when possible and provide sources for your claims.`,
    models: models,
    features: {
      webSearch: true,
      reasoning: true,
      fileUpload: true,
      codeExecution: false,
    },
    theme: {
      primary: 'hsl(25, 95%, 53%)',
      accent: 'hsl(24, 100%, 97%)',
      background: 'hsl(0, 0%, 100%)',
    },
    examples: [
      'Help me find recent studies on climate change impacts',
      'Analyze this dataset and identify key trends',
      'What are the main arguments in the debate about AI ethics?',
      'Help me structure a literature review on machine learning',
    ],
  },
  {
    id: 'writing-assistant',
    name: 'Writing & Content Assistant',
    description: 'AI assistant for writing, editing, and content creation',
    systemPrompt: `You are a writing assistant expert in various forms of written communication including creative writing, technical writing, marketing copy, academic writing, and editing. You help with structure, tone, clarity, grammar, and style. Provide constructive feedback and suggestions to improve writing quality.`,
    models: models,
    features: {
      webSearch: false,
      reasoning: true,
      fileUpload: true,
      codeExecution: false,
    },
    theme: {
      primary: 'hsl(262, 83%, 58%)',
      accent: 'hsl(270, 20%, 98%)',
      background: 'hsl(0, 0%, 100%)',
    },
    examples: [
      'Help me write a compelling product description',
      'Edit this blog post for clarity and engagement',
      'Brainstorm headlines for a newsletter about sustainability',
      'What tone should I use for a professional email?',
    ],
  },
];

export function getProjectTemplate(id: string): ProjectTemplate | undefined {
  return projectTemplates.find(template => template.id === id);
}

export function getDefaultTemplate(): ProjectTemplate {
  return projectTemplates[0]; // General assistant as default
}
