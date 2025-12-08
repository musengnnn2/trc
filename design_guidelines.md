# Design Guidelines: MT5 Trading Bot Dashboard

## Design Approach

**System**: Material Design 3 (Dark Mode) with trading-specific adaptations

**Rationale**: Information-dense financial application demanding robust component library, clear data hierarchy, and professional credibility. Material Design provides proven patterns for real-time dashboards, data tables, and monitoring interfaces.

**Design Principles**:
- Dark mode optimized for extended viewing sessions
- Information clarity over visual decoration
- Immediate actionability for critical trading controls
- Hierarchical density with strategic emphasis on P/L metrics
- Professional trust through precision and consistency

## Color System

**Dark Mode Foundation**:
- Background: #0f172a (slate-900)
- Surface: #1e293b (slate-800)
- Surface elevated: #334155 (slate-700)

**Semantic Colors**:
- Primary: #2563eb (blue-600) - actions, links, emphasis
- Profit: #22c55e (green-500) - positive P/L, successful trades
- Loss: #ef4444 (red-500) - negative P/L, failed trades
- Warning: #f59e0b (amber-500) - alerts, pending actions
- Text primary: #f1f5f9 (slate-100)
- Text secondary: #94a3b8 (slate-400)
- Borders: #475569 (slate-600)

**Status Indicators**:
- Connected: #22c55e with pulse animation
- Disconnected: #ef4444
- Reconnecting: #f59e0b
- Position Open: #22c55e
- Position Secured: #2563eb
- Position Closed: #64748b (slate-500)

## Layout System

**Spacing**: Tailwind units of 2, 4, 6, 8 (dense information with strategic breathing room)

**Structure**:
- Fixed sidebar (w-64, bg-slate-800): Navigation, status panel, quick actions
- Header bar (h-16, bg-slate-900): Account equity, balance, connection status, global controls
- Main content: Max-w-7xl with responsive grid
- Floating emergency panel (bottom-right, fixed): "Close All Positions" danger button

**Grid Patterns**:
- Metrics row: grid-cols-4 (balance, equity, daily P/L, active positions)
- Analytics: grid-cols-3 lg:grid-cols-2 for charts + data panels
- Trading feed: 2-column split (live executions 2/3, quick stats 1/3)
- Tables: Full-width with sticky headers

## Typography

**Fonts**: 
- UI: Inter via Google Fonts
- Data: JetBrains Mono via Google Fonts

**Hierarchy**:
- Page titles: text-2xl font-semibold text-slate-100
- Section headers: text-lg font-medium text-slate-100
- Metric labels: text-sm font-medium uppercase tracking-wide text-slate-400
- Large metrics: text-3xl font-bold font-mono text-slate-100
- P/L values: text-2xl font-bold font-mono (green-500/red-500)
- Table headers: text-xs font-semibold uppercase text-slate-300
- Body text: text-sm text-slate-300
- Timestamps: text-xs font-mono text-slate-500
- Trade symbols: text-sm font-mono font-semibold text-slate-100

## Component Library

**Navigation Sidebar**:
- Grouped sections with icons (Dashboard, Signals, History, Risk Management, Settings)
- Active state: bg-slate-700 + border-l-4 border-blue-600
- Notification badges on nav items (red dot for alerts)
- Bottom pinned: Connection status card with live indicator

**Metric Cards**:
- Surface bg-slate-800, border border-slate-700, rounded-lg, p-6
- Layout: Small icon + uppercase label → Large monospace value → Change indicator (arrow + percentage)
- Border accent: border-l-4 with color coding (green=profit, red=loss, blue=neutral)

**Data Tables**:
- Sticky headers (bg-slate-900)
- Row hover: bg-slate-700/50
- Alternating subtle backgrounds for readability
- Inline action buttons (ghost style, right-aligned)
- Expandable rows with chevron icon
- Color-coded P/L cells with +/- symbols

**Charts & Visualizations**:
- Recharts library with dark theme
- P/L line chart: gradient fill under line (green/red based on positive/negative)
- Win rate bar chart: vertical bars with value labels
- Position exposure donut: center text showing total exposure %
- Trading heat map: time-based grid with color intensity
- Chart grid lines: subtle slate-600, axis labels slate-400

**Forms & Controls**:
- Toggle switches: Large switches with status labels, blue-600 when active
- Sliders: Track bg-slate-700, filled track blue-600, thumb with value tooltip
- Number inputs: Monospace font, step buttons integrated, border-slate-600
- Dropdowns: Multi-select with chip display, search functionality
- Primary buttons: bg-blue-600 hover:bg-blue-700
- Danger buttons: bg-red-600 hover:bg-red-700, used for Close All, Emergency Stop

**Live Activity Feed**:
- Timeline layout with connector lines
- Entry animations: slide-in-right with fade
- Trade execution cards: compact with symbol, type, lot size, entry price, timestamp
- Real-time updates: smooth transition animations, subtle pulse on new entry

**Status Components**:
- Connection badge: Pill with pulse animation, positioned in header
- Position status dots: 8px circles with color coding
- Signal quality score: Progress ring (0-100) with color gradient
- Execution timeline: Vertical stepper showing order lifecycle

**Alerts & Notifications**:
- Toast (top-right): bg-slate-800 border-l-4 (color-coded), 4s auto-dismiss, slide-in animation
- Notification center: Slide-out panel from right, categorized list, mark-as-read functionality
- Critical modals: Center overlay with backdrop blur, requires explicit confirmation

## Screen Layouts

**Dashboard Overview**:
- Top metrics (grid-cols-4): Account balance, Current equity, Today's P/L, Active positions count
- Live feed section (2/3 width): Real-time execution timeline with animated entries
- Quick stats panel (1/3 width): Connection uptime, Win rate today, Positions limit gauge

**Signal Management**:
- Pending signals table: Approval/rejection inline buttons, quality score badge, time received
- Signal history tabs: All, Secured, Bugs
- Signal detail modal: Original Telegram message (code block), Parsed parameters (grid), Execution log (timeline)

**History & Analytics**:
- Secured signals: Card grid with lock icon, entry/exit prices, profit secured, security timestamp
- Signal bugs: Categorized list with reason tags (early close, failed activation, rule violation)
- Filter bar: Date range picker, signal type dropdown, bug category multi-select

**Risk Dashboard**:
- Central exposure wheel: Symbol bubbles sized by risk exposure
- Risk metrics grid: Max drawdown gauge, Current exposure %, Position limits progress bars
- Position calculator: Interactive form with live preview of lot allocation

**Settings Panel**:
- TP distribution: Visual slider series showing % split across TP levels (TP1: 90%, TP2: 5%, TP3: 5%)
- Security rules: Radio group + numeric inputs for pip-based triggers
- Trading parameters: Symbol whitelist chips, max lot input, concurrent position limit slider
- Danger zone: Red-bordered section for account-wide disables

## Responsive Behavior

- Desktop (lg): Full sidebar, 4-column metrics, multi-column charts
- Tablet (md): Collapsible sidebar, 2-column metrics, simplified charts
- Mobile: Bottom nav, single column, card-based layouts, essential metrics only

## Images

**Not Applicable**: This is a data-driven dashboard application. No hero images or marketing imagery. All visual content is generated from live trading data (charts, metrics, feeds).