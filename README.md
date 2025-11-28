# Multi-Model AI Chat

A modern web application that allows you to chat with multiple AI models (ChatGPT, Claude, and Gemini) in a single interface with seamless model switching while preserving conversation context.

## Features

- **Multiple AI Models**: Support for the latest AI models including:
  - **OpenAI**:
    - o-series (Reasoning Models): o1, o1-mini, o1-preview
    - GPT series: GPT-4o, GPT-4o Mini, GPT-4 Turbo, GPT-4, GPT-3.5 Turbo
  - **Anthropic**:
    - Claude 3.5 Sonnet (Latest), Claude 3.5 Haiku
    - Claude 3 Opus, Claude 3 Sonnet
  - **Google**:
    - Gemini 2.0 Flash (Experimental), Gemini Exp 1206
    - Gemini 1.5 Pro (Latest), Gemini 1.5 Flash (Latest)

- **Seamless Model Switching**: Switch between models without losing your conversation context
- **Streaming Responses**: Real-time streaming for all AI models
- **Modern UI**: Clean, responsive interface with dark mode
- **Context Preservation**: Your entire conversation history is maintained when switching models

## Prerequisites

Before you begin, you'll need API keys from:

1. **OpenAI** - Get your API key from [platform.openai.com](https://platform.openai.com/api-keys)
2. **Anthropic** - Get your API key from [console.anthropic.com](https://console.anthropic.com/settings/keys)
3. **Google AI** - Get your API key from [makersuite.google.com](https://makersuite.google.com/app/apikey)

Note: You only need the API keys for the models you want to use. The application will work with any combination of the three providers.

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd studious-giggle-ai
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

4. Add your API keys to the `.env` file:
```env
OPENAI_API_KEY=your_openai_api_key_here
ANTHROPIC_API_KEY=your_anthropic_api_key_here
GOOGLE_AI_API_KEY=your_google_ai_api_key_here
```

## Usage

1. Start the development server:
```bash
npm run dev
```

2. Open your browser and navigate to [http://localhost:3000](http://localhost:3000)

3. Select a model from the dropdown menu

4. Start chatting! You can switch models at any time without losing your conversation history

## Building for Production

```bash
npm run build
npm start
```

## How It Works

The application maintains a unified conversation history that works across all AI models:

1. **Unified Message Format**: All messages are stored in a standard format compatible with all three providers
2. **Context Preservation**: When you switch models, the entire conversation history is sent to the new model
3. **Streaming Support**: All responses are streamed in real-time for a smooth chat experience
4. **Format Conversion**: The backend automatically converts the message format for each AI provider's specific requirements

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI SDKs**:
  - OpenAI SDK
  - Anthropic SDK
  - Google Generative AI SDK

## API Route

The application uses a single API route (`/api/chat`) that handles all three AI providers:

- Detects the model based on the model ID prefix
- Converts message formats as needed
- Handles streaming responses
- Provides error handling and validation

## Project Structure

```
studious-giggle-ai/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts       # Unified API route for all models
│   ├── components/
│   │   └── ChatInterface.tsx  # Main chat UI component
│   ├── globals.css            # Global styles
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Home page
├── .env.example               # Example environment variables
├── next.config.js             # Next.js configuration
├── package.json               # Dependencies
├── tailwind.config.ts         # Tailwind configuration
└── tsconfig.json              # TypeScript configuration
```

## License

MIT
