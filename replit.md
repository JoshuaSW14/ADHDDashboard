# FocusNest - ADHD-Friendly Productivity Dashboard

## Overview

FocusNest is a full-stack web application designed as an ADHD-friendly productivity dashboard. It combines modern React frontend with a Node.js/Express backend to provide a comprehensive suite of productivity tools including voice memos, journaling, task management, Pomodoro timers, meditation features, and AI-powered insights. The application now uses PostgreSQL for persistent data storage.

## Recent Changes (January 2025)

### Major Project Refactoring (Latest)
- **Comprehensive Code Organization**: Completely restructured project following modern full-stack best practices
- **Server Architecture Modernization**: Separated concerns with controllers, models, routes, services, and middleware
- **API Service Layer**: Created centralized API service functions on client-side with proper error handling
- **Utility Functions**: Added comprehensive formatters, validators, and constants for consistent data handling
- **Testing Infrastructure**: Set up unit and e2e testing framework with example tests
- **Documentation Enhancement**: Created detailed README with setup instructions and architecture overview
- **TypeScript Improvements**: Fixed all LSP diagnostics and improved type safety across the codebase
- **Separation Package Files**: Created separate client and server package.json files for better dependency management
- **Modern Folder Structure**: Organized code into logical domains (components, pages, hooks, services, utils, styles)

### Previous Improvements
- **Fixed Responsive Design Issues**: Completely overhauled mobile, tablet, and desktop layouts to prevent text overlapping across all screen sizes
- **Improved Layout Architecture**: Enhanced dashboard grid system with proper breakpoints (mobile: 1 column, tablet: 2 columns, desktop: 3 columns)
- **Enhanced Navigation Header**: Made header fully responsive with adaptive sizing, proper truncation, and improved mobile menu
- **Optimized AI Insights Widget**: Fixed text wrapping and layout issues in insight cards for better mobile experience  
- **Updated Voice Memo Interface**: Improved tab layout and button sizing for better mobile accessibility
- **Added Responsive CSS Classes**: Created utility classes for consistent responsive behavior across all components
- **OpenAI Integration Status**: Confirmed API key is properly configured and making successful requests (quota limits are expected)
- **Added PostgreSQL Database**: Migrated from in-memory storage to persistent PostgreSQL database with Drizzle ORM
- **Fixed Voice Memo Upload**: Resolved FormData upload issues and audio format validation for proper voice memo functionality
- **Enhanced Audio Recording**: Added fallback audio format support for cross-browser compatibility
- **Updated User Name**: Changed from Alex to Josh throughout the application
- **Improved Meditation Widget**: Added visual breathing exercise with animated circle guide and real-time phase indicators
- **Working Lo-Fi Music**: Implemented audio context-based ambient sound generation for focus sessions
- **Real Analytics Data**: Connected weekly progress charts to actual task completion and focus time data
- **Database Seeding**: Populated with sample tasks, journal entries, and AI insights for demonstration

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Modern Project Structure
```
focusnest/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page-level components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API service functions
│   │   ├── utils/          # Utility functions and constants
│   │   └── styles/         # Global styles and Jarvis theme
│   └── index.html
├── server/                 # Express backend application
│   ├── controllers/        # HTTP request handlers
│   ├── services/           # Business logic services (OpenAI, audio processing)
│   ├── middleware/         # Express middleware (upload, auth)
│   ├── models/             # Database models and storage layer
│   └── routes/             # API route definitions
├── shared/                 # Shared types and schemas
├── tests/                  # Test files
│   ├── unit/              # Unit tests for utilities
│   ├── e2e/               # End-to-end tests
│   └── server/            # Server-side tests
└── uploads/               # File uploads directory
```

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Styling**: TailwindCSS with shadcn/ui component library
- **State Management**: React Query (TanStack Query) for server state
- **Routing**: Wouter for client-side routing
- **Theme System**: next-themes for dark/light mode support with Jarvis/Iron Man styling
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite for fast development and optimized builds
- **API Layer**: Centralized service functions with proper error handling and type safety

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database**: PostgreSQL with Drizzle ORM for persistent data storage
- **Database Provider**: Neon Database (serverless PostgreSQL) with connection pooling
- **Storage Layer**: DatabaseStorage class implementing IStorage interface with full CRUD operations
- **File Uploads**: Multer middleware for handling audio file uploads to local filesystem
- **AI Integration**: OpenAI API for transcription (Whisper) and text processing (GPT-4o) with quota fallback handling
- **Session Management**: Express sessions with PostgreSQL store
- **Controllers**: Organized by feature domain (voice memos, tasks, journal)
- **Routes**: Modular route organization with proper validation and error handling

## Key Components

### Voice Memo System
- **Recording**: Browser MediaRecorder API for audio capture
- **Storage**: Local file system with organized directory structure
- **Processing**: OpenAI Whisper for transcription and GPT-4o for categorization
- **Categories**: Task, Idea, Update, or General Thought
- **AI Suggestions**: Automated recommendations based on transcription content

### Task Management
- **CRUD Operations**: Full task lifecycle management
- **Categorization**: Work, Personal, School categories with color coding
- **Subtasks**: Nested task support with completion tracking
- **Priority Levels**: Low, Medium, High priority system
- **Streak Tracking**: Completion streak counting for motivation

### Journaling System
- **Daily Prompts**: AI-generated daily reflection questions
- **Mood Tracking**: Emoji-based mood selection
- **Voice Entries**: Integration with voice memo system
- **Tag System**: Flexible tagging for entry organization

### Pomodoro Timer
- **Multiple Presets**: 25/5, 15/3, and 50/10 minute configurations
- **Visual Progress**: Real-time countdown with progress indicators
- **Session Tracking**: Automatic logging of focus sessions
- **Reflection Prompts**: Post-session reflection and rating system

### AI Insights Engine
- **Pattern Analysis**: Behavioral pattern recognition across user data
- **Suggestions**: Intelligent recommendations for task prioritization
- **Trend Detection**: Weekly and monthly progress analysis
- **Actionable Insights**: Specific recommendations with dismiss/act options

### Meditation & Focus
- **Guided Sessions**: Breathing exercises and meditation tracks
- **Ambient Audio**: Lo-fi background audio during work sessions
- **Session Logging**: Tracking of meditation practice
- **Integration**: Seamless connection with Pomodoro timer

## Data Flow

### Voice Memo Processing
1. User records audio via browser MediaRecorder
2. Audio blob converted to File and uploaded via multipart/form-data
3. Server saves audio file to disk and calls OpenAI Whisper for transcription
4. GPT-4o analyzes transcription for categorization and suggestion generation (with fallback handling for API limits)
5. Results stored in PostgreSQL database with original audio path reference
6. Frontend displays transcription with AI-generated action suggestions

### Task Management Flow
1. User creates/edits tasks through React Hook Form with Zod validation
2. Frontend sends validated data to Express API endpoints
3. Server validates and stores data using Drizzle ORM queries to PostgreSQL database
4. React Query automatically updates frontend cache with real-time invalidation
5. Real-time UI updates reflect changes across all components with proper error handling

### AI Insights Generation
1. Background service analyzes user activity patterns
2. Cross-references tasks, journal entries, and voice memos
3. Generates insights using OpenAI API with structured prompts
4. Stores insights with timestamps and actionability flags
5. Frontend polls for new insights and displays with appropriate urgency

## External Dependencies

### Core Infrastructure
- **Database**: Neon Database (serverless PostgreSQL)
- **AI Services**: OpenAI API (Whisper, GPT-4o)
- **File Storage**: Local filesystem with configurable upload directory
- **Session Storage**: PostgreSQL-backed session store

### UI Components
- **shadcn/ui**: Complete component library built on Radix UI primitives
- **Radix UI**: Accessible, unstyled component primitives
- **TailwindCSS**: Utility-first CSS framework
- **Lucide Icons**: Modern icon library

### Development Tools
- **TypeScript**: Full type safety across frontend and backend
- **Drizzle Kit**: Database migration and introspection tools
- **Vite**: Fast development server and build tool
- **ESBuild**: Fast backend bundling for production

## Deployment Strategy

### Development Environment
- **Frontend**: Vite dev server with HMR and error overlay
- **Backend**: tsx with hot reload for TypeScript execution
- **Database**: Development connection to Neon database
- **File Uploads**: Local uploads directory with automatic creation

### Production Build
- **Frontend**: Vite build to static assets served by Express
- **Backend**: ESBuild compilation to single JavaScript file
- **Database**: Production Neon database with connection pooling
- **File Storage**: Organized uploads directory structure
- **Process Management**: Node.js process with environment-based configuration

### Environment Configuration
- **DATABASE_URL**: PostgreSQL connection string (required)
- **OPENAI_API_KEY**: OpenAI API authentication (required)
- **NODE_ENV**: Environment flag for development/production modes
- **Session Secrets**: Secure session management configuration

The application follows a modern full-stack architecture with clear separation of concerns, comprehensive error handling, and scalable data patterns designed specifically for ADHD-friendly productivity workflows. The recent refactoring implements industry best practices with organized code structure, comprehensive testing framework, and maintainable API design patterns.

## Development Experience Improvements

### Code Organization
- **Separation of Concerns**: Controllers handle HTTP requests, services contain business logic, models manage data access
- **Type Safety**: Full TypeScript implementation with proper type definitions and validation schemas
- **Error Handling**: Consistent error handling patterns across all layers with appropriate HTTP status codes
- **Validation**: Client and server-side validation using Zod schemas for data integrity
- **Testing**: Unit tests for utilities, e2e tests for critical user flows, and mocked API tests

### Developer Tools
- **TypeScript**: Full type safety with strict configuration
- **ESLint**: Code quality and consistency enforcement  
- **Prettier**: Automated code formatting
- **Vitest**: Modern testing framework with UI
- **Hot Reload**: Fast development experience with Vite and tsx
- **API Documentation**: Self-documenting code with comprehensive JSDoc comments

### Deployment Ready
- **Environment Configuration**: Proper environment variable handling with .env.example
- **Build Scripts**: Separate build processes for client and server
- **Production Optimization**: Optimized builds with proper bundling and minification
- **Database Migrations**: Drizzle Kit for schema management
- **Docker Ready**: Project structure supports containerization