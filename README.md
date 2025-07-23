# FocusNest - ADHD-Friendly Productivity Dashboard

FocusNest is a comprehensive productivity platform designed specifically for individuals with ADHD. It combines modern React frontend with a Node.js/Express backend to provide voice memos, task management, journaling, Pomodoro timers, meditation features, and AI-powered insights.

## ✨ Features

- **Voice Memos**: AI-powered transcription and categorization with browser-based fallback
- **Task Management**: Complete CRUD operations with subtasks and priority levels
- **Journaling**: Daily prompts with mood tracking and voice entries
- **Pomodoro Timer**: Multiple presets with session tracking
- **Meditation**: Guided breathing exercises with ambient audio
- **AI Insights**: Pattern analysis and personalized productivity recommendations
- **Calendar**: Weekly view with drag-and-drop event management
- **Projects**: Organize ideas and tasks into projects

## 🏗️ Architecture

- **Frontend**: React 18 + TypeScript with Vite
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Styling**: TailwindCSS + shadcn/ui components
- **State Management**: TanStack Query for server state
- **AI Integration**: OpenAI API for transcription and insights

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL database (or use Neon serverless)
- OpenAI API key

### Installation

1. **Clone and install dependencies**
   ```bash
   git clone <repository-url>
   cd focusnest
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Add your environment variables:
   ```
   DATABASE_URL=your_postgresql_connection_string
   OPENAI_API_KEY=your_openai_api_key
   NODE_ENV=development
   ```

3. **Initialize database**
   ```bash
   npm run db:push
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5000`

## 📁 Project Structure

```
focusnest/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API service functions
│   │   ├── utils/          # Utility functions
│   │   └── styles/         # Global styles and themes
│   └── index.html
├── server/                 # Express backend
│   ├── controllers/        # Route controllers
│   ├── services/           # Business logic services
│   ├── middleware/         # Express middleware
│   ├── models/             # Database models
│   └── routes/             # API route definitions
├── shared/                 # Shared types and schemas
├── tests/                  # Test files
│   ├── unit/              # Unit tests
│   └── e2e/               # End-to-end tests
└── uploads/               # File uploads directory
```

## 🧪 Testing

```bash
# Run unit tests
npm run test

# Run tests with UI
npm run test:ui

# Run tests in watch mode
npm run test:watch
```

## 📦 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run check` - TypeScript type checking
- `npm run db:push` - Push database schema changes
- `npm test` - Run tests
- `npm run test:ui` - Run tests with Vitest UI

## 🔧 Configuration

### Database

The app uses Drizzle ORM with PostgreSQL. Database schema is defined in `shared/schema.ts`.

### OpenAI Integration

Voice memos are transcribed using OpenAI's Whisper API, with browser-based speech recognition as fallback when API limits are reached.

### File Uploads

Audio files are stored locally in the `uploads/` directory. In production, consider using cloud storage.

## 🚀 Deployment

### Using Replit

1. Fork this repository on Replit
2. Set environment variables in Replit Secrets
3. Run `npm run build` 
4. The app will automatically deploy

### Using Docker

```bash
docker build -t focusnest .
docker run -p 5000:5000 focusnest
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with modern React and Node.js best practices
- UI components from shadcn/ui
- Icons from Lucide React
- AI functionality powered by OpenAI