# Design Guidelines: MT5 Trading Bot Dashboard

## Design Approach

**System**: Material Design 3 with trading-specific adaptations

**Rationale**: Information-dense financial application requiring robust component library, clear data hierarchy, and professional credibility. Material Design provides proven patterns for dashboards, data tables, and real-time monitoring interfaces.

**Design Principles**:
- Information clarity over visual flourish
- Immediate actionability for critical controls
- Hierarchical density: critical data prominent, supporting data accessible
- Professional trust through consistency and precision

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, and 8 (tight information density with strategic breathing room)

**Dashboard Structure**:
- Fixed sidebar navigation (w-64): Main sections, system status, quick actions
- Top header bar (h-16): Account overview, connection status, global controls
- Main content area: Grid-based layouts with responsive columns
- Floating action panel (bottom-right): Emergency controls, trading toggles

**Grid Patterns**:
- Overview cards: 3-4 column grid (lg:grid-cols-4 md:grid-cols-2)
- Analytics: 2-column split for charts + metrics
- Tables: Full-width with fixed headers
- Forms/Settings: 2-column layout (form + preview/help)

## Typography

**Font Stack**: Inter for UI, JetBrains Mono for numerical data/codes

**Hierarchy**:
- Dashboard titles: text-2xl font-semibold
- Section headers: text-lg font-medium
- Metric labels: text-sm font-medium uppercase tracking-wide
- Metric values: text-3xl font-bold (profits/losses get larger emphasis)
- Table headers: text-xs font-semibold uppercase
- Body/descriptions: text-sm
- Timestamps: text-xs font-mono
- Trade IDs/Symbols: text-sm font-mono font-semibold

## Component Library

**Navigation**:
- Sidebar with icon + label, grouped sections (Dashboard, Signals, History, Risk, Settings)
- Active state: background fill + accent border-left indicator
- Badge notifications on nav items for new signals/alerts

**Data Cards**:
- Elevated cards with subtle border, p-6 spacing
- Header: icon + title + action button
- Content: Large metric value + comparison indicator (↑↓) + percentage change
- Color-coded borders for status (green=profitable, red=loss, blue=neutral)

**Tables**:
- Sticky headers with sorting controls
- Alternating row backgrounds for readability
- Inline action buttons (right-aligned)
- Expandable rows for detailed signal information
- Color-coded cells for P/L values (green/red text)

**Charts**:
- Recharts library for interactive visualizations
- Line charts: P/L over time with area fill
- Bar charts: Win rate, symbol performance
- Heat maps: Trading time analysis (grid with color intensity)
- Donut charts: Portfolio exposure breakdown

**Forms & Controls**:
- Toggle switches for trading on/off, signal approval
- Sliders for lot distribution percentages with live preview
- Number inputs with step controls for pip values
- Multi-select dropdowns for symbol filtering
- Action buttons: Primary (filled), Secondary (outlined), Danger (red filled)

**Status Indicators**:
- Connection status: Pill badge with pulse animation (green=connected, red=disconnected, yellow=reconnecting)
- Trade execution feed: Timeline with animated entry on new trades
- Position status: Colored dots (green=open, blue=secured, gray=closed)

**Alerts & Notifications**:
- Toast notifications (top-right): slide-in animation, 4s auto-dismiss
- In-app notification center (bell icon): scrollable list with categorization
- Critical alerts: Modal overlays requiring acknowledgment

## Information Architecture

**Dashboard Overview**:
- Top metrics row: Account balance, equity, total P/L today, active positions
- Live feed (left 2/3): Recent executions, position updates
- Quick stats (right 1/3): Connection status, win rate, today's summary

**Signal Management**:
- Pending signals table: approval/rejection buttons, quality score display
- Signal history tabs: All Signals, Secured Signals, Signal Bugs
- Detailed signal card: Telegram message, parsed parameters, execution log, timestamps

**History Section**:
- Secured Signals: Timeline view with exact security time, entry/exit prices, profit secured
- Signal Bugs: Categorized list (early close, failed activation, rule violations) with reason tags
- Filter controls: Date range, signal type, bug category

**Risk Dashboard**:
- Exposure wheel chart (center): Symbols with size proportional to risk
- Risk metrics grid: Max drawdown, exposure %, position limits
- Position sizing calculator: Interactive form with live calculation

**Settings Panel**:
- Take Profit Distribution: Visual slider with percentage split across TPs (TP1: 90%, TP2-3: 10%)
- Position Security: Radio options (after TP hit, after X pips), numerical inputs
- Trading Controls: Symbol whitelist/blacklist, max lot size, max concurrent positions

## Visual Treatment

**Depth & Elevation**:
- Background: main surface
- Cards: subtle elevation with border
- Active elements: increased elevation on interaction
- Modals: highest elevation with backdrop

**Interactive Elements**:
- Emergency Close All: Large danger button, requires confirmation modal
- Trading Toggle: Prominent switch with status label, confirmation on disable
- Manual Signal Approval: Quick action buttons inline in table
- Live feed entries: Slide-in from right animation
- Status changes: Smooth color transitions
- Chart updates: Animated value changes (subtle)

**Responsive Behavior**:
- Desktop (lg): Full multi-column layouts, sidebar visible
- Tablet (md): 2-column layouts, collapsible sidebar
- Mobile: Single column, bottom navigation, simplified charts

## Data Display Patterns

**Numerical Data**:
- Monospace font for alignment
- Decimal precision: 2 places for currency, 5 places for forex prices
- Positive/negative indicators with symbols (+/-)

**Time Information**:
- Relative timestamps for recent events ("2m ago")
- Absolute timestamps for historical data
- Timezone indicator for clarity

**Signal Parsing Display**:
- Original Telegram message: code block styling
- Parsed parameters: Key-value grid with labels
- Validation status: Success/warning/error badges