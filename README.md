# Accueil

AI-powered customer support agent platform for building, training, and deploying intelligent chatbots for your business.

## Overview

Accueil is a complete platform that enables businesses to create custom AI support agents trained on their own data. It combines modern RAG (Retrieval-Augmented Generation) techniques with hybrid search (dense + sparse embeddings) to deliver accurate, context-aware responses.

## Features

### 🤖 AI Agent Management
- Create and configure multiple AI agents per user
- Customize system prompts, temperature, and model settings
- Agent status management (draft, training, active, paused)
- Pre-built prompt templates (customer support, sales, coding assistant, language tutor, life coach)

### 📚 Multi-Source Data Ingestion
- **PDF Documents** - Upload and parse PDF files
- **Text Files** - Plain text document support
- **Website Scraping** - Crawl and extract content from URLs via Firecrawl
- **Q&A Pairs** - Import custom question-answer pairs for precise responses

### 🔍 Hybrid Search & Embeddings
- **Dense Embeddings** - OpenAI `text-embedding-3-small` for semantic understanding
- **Sparse Embeddings** - TF-IDF based vectors for keyword matching
- **Weighted Search** - Configurable balance between semantic and keyword search (default: 70% dense, 30% sparse)
- **Vector Storage** - Pinecone for efficient similarity search

### 💬 Conversation Management
- Real-time chat streaming with OpenAI GPT models
- Conversation history and message tracking
- Customer information capture (name, email, phone)
- Conversation ratings and feedback collection

### 🔄 Background Processing
- Async document ingestion via QStash job queues
- Real-time progress updates via Pusher webhooks
- Duplicate detection using content checksums
- S3 storage for uploaded files

## Tech Stack

| Category | Technologies |
|----------|-------------|
| **Framework** | Next.js 16, React 19, TypeScript |
| **AI/ML** | OpenAI API, AI SDK (Vercel), LangChain |
| **Vector DB** | Pinecone |
| **Database** | PostgreSQL with Prisma ORM |
| **Auth** | Better Auth |
| **Storage** | AWS S3 |
| **Queue** | Upstash QStash |
| **Real-time** | Pusher |
| **Web Scraping** | Firecrawl |
| **Styling** | Tailwind CSS, Framer Motion |

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Required API keys (see Environment Variables)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd accueil
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Configure your `.env.local` with required keys (see Environment Variables section)

5. Run database migrations:
```bash
npx prisma migrate dev
```

6. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the application.

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://...

# OpenAI
OPENAI_API_KEY=sk-...

# Pinecone
PINECONE_API_KEY=...
PINECONE_INDEX_NAME=...

# AWS S3
NEXT_PUBLIC_AWS_BUCKET_NAME=...
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=...

# Firecrawl
FIRECRAWL_API_KEY=...

# Pusher
PUSHER_APP_ID=...
PUSHER_KEY=...
PUSHER_SECRET=...
PUSHER_CLUSTER=...

# QStash
QSTASH_TOKEN=...
QSTASH_CURRENT_SIGNING_KEY=...
QSTASH_NEXT_SIGNING_KEY=...

# Auth (Better Auth)
BETTER_AUTH_SECRET=...
BETTER_AUTH_URL=...
```

## Project Structure

```
accueil/
├── app/
│   ├── api/                    # API routes
│   │   ├── agents/             # Agent CRUD, chat, training
│   │   ├── jobs/               # Background job processing
│   │   └── webhooks/           # Ingestion status webhooks
│   ├── components/             # React components
│   │   ├── sources/            # File upload, URL, Q&A components
│   │   ├── playground/         # Chat testing interface
│   │   └── ui/                 # Reusable UI components
│   ├── dashboard/              # Dashboard pages
│   └── lib/
│       ├── services/           # Core business logic
│       │   ├── embedding.service.ts   # Dense + sparse embeddings
│       │   ├── ingestion.service.ts   # Document processing & vectorization
│       │   └── staging.ts             # File parsing & preprocessing
│       ├── stores/             # Zustand state management
│       └── hooks/              # Custom React hooks
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── migrations/             # Migration history
└── public/
    └── prompts/                # Pre-built agent prompt templates
```

## Available Scripts

```bash
npm run dev      # Start development server with Turbopack
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## API Routes

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/agents/[agentId]/chat` | POST | Stream chat responses |
| `/api/agents/[agentId]/train` | POST | Trigger agent training |
| `/api/agents/[agentId]/documents` | GET | List agent documents |
| `/api/agents/[agentId]/ingestion` | POST | Start document ingestion |
| `/api/agents/[agentId]/ingestion/fileUpload` | POST | Get S3 signed URL |
| `/api/jobs/process-ingestion` | POST | Process ingestion queue |
| `/api/webhooks/ingestion` | POST | Ingestion status updates |

## License

Private - All rights reserved

---

Built with ❤️ using Next.js and AI
