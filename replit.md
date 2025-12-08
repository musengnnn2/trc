# MT5 Trading Bot Dashboard

## Overview

A professional trading bot dashboard for monitoring and controlling MetaTrader 5 (MT5) trading operations. The application provides real-time trade monitoring, signal management, risk analytics, and bot configuration through a modern web interface.

The dashboard enables traders to:
- Monitor open positions and account metrics in real-time
- Receive and manage trading signals from Telegram
- Analyze trading performance and risk metrics
- Configure bot settings and risk parameters

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui built on Radix UI primitives
- **Styling**: Tailwind CSS with custom dark mode theme optimized for trading interfaces
- **Charts**: Recharts for analytics visualization
- **Build Tool**: Vite with HMR support

The frontend follows a page-based structure with shared UI components. Pages include Dashboard, Signals, History, Analytics, Risk, and Settings. The design uses Material Design 3 principles adapted for dark mode trading interfaces with semantic colors for profit (green), loss (red), and status indicators.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Real-time Communication**: WebSocket server (ws) for live updates
- **API Pattern**: RESTful endpoints under `/api/*` prefix
- **Build**: esbuild for production bundling

The server uses a unified HTTP server that handles both REST API requests and WebSocket connections. Routes are registered in a centralized file with broadcast capabilities for real-time updates to connected clients.

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` (shared between client and server)
- **Migrations**: Drizzle Kit with `db:push` command

Key data entities:
- **Trades**: Historical and active trade records
- **Positions**: Current open positions with real-time pricing
- **Signals**: Telegram signals received and processed
- **SecuredSignals**: Signals that have been secured/locked in profit
- **SignalBugs**: Issues detected during signal processing
- **Settings**: Bot configuration parameters
- **RiskMetrics**: Calculated risk statistics
- **Alerts**: System notifications
- **Mt5Status**: Connection status and account information

### Code Organization
```
├── client/src/          # React frontend
│   ├── components/ui/   # shadcn/ui components
│   ├── pages/           # Route pages
│   ├── hooks/           # Custom React hooks
│   └── lib/             # Utilities and query client
├── server/              # Express backend
│   ├── routes.ts        # API endpoints and WebSocket
│   ├── storage.ts       # Database operations
│   └── db.ts            # Database connection
└── shared/              # Shared types and schema
    └── schema.ts        # Drizzle schema definitions
```

### Design Patterns
- **Shared Schema**: TypeScript types generated from Drizzle schema are shared between frontend and backend via path aliases (`@shared/*`)
- **Query-based Data Fetching**: All data fetching uses TanStack Query with automatic caching and refetching
- **Component Library**: Full shadcn/ui component set pre-installed for consistent UI
- **Real-time Updates**: WebSocket broadcasting for live position and trade updates

## External Dependencies

### Database
- **PostgreSQL**: Primary database via `DATABASE_URL` environment variable
- **Connection**: pg Pool with Drizzle ORM wrapper

### Third-Party Libraries
- **Radix UI**: Complete primitive component library for accessible UI
- **Recharts**: Charting library for analytics visualizations
- **Zod**: Schema validation (integrated with Drizzle via drizzle-zod)
- **date-fns**: Date formatting utilities

### Development Tools
- **Replit Plugins**: Cartographer, dev banner, and runtime error overlay for Replit environment
- **TypeScript**: Strict mode with bundler module resolution

### Environment Requirements
- `DATABASE_URL`: PostgreSQL connection string (required)
- Node.js with ESM module support