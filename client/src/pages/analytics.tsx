import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from "recharts";
import { TrendingUp, TrendingDown, Target, Percent, Activity } from "lucide-react";
import type { RiskMetrics, Trade } from "@shared/schema";

function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) return "$0.00";
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined) return "0%";
  return `${(value * 100).toFixed(1)}%`;
}

const CHART_COLORS = [
  'hsl(210, 80%, 55%)',
  'hsl(142, 76%, 36%)',
  'hsl(0, 72%, 50%)',
  'hsl(45, 93%, 47%)',
  'hsl(280, 65%, 62%)',
];

export default function Analytics() {
  const { data: riskMetrics, isLoading: loadingMetrics } = useQuery<RiskMetrics>({
    queryKey: ['/api/risk-metrics'],
  });

  const { data: trades, isLoading: loadingTrades } = useQuery<Trade[]>({
    queryKey: ['/api/trades'],
  });

  const isLoading = loadingMetrics || loadingTrades;

  const performanceData = trades?.reduce((acc, trade) => {
    if (!trade.openTime) return acc;
    const date = new Date(trade.openTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const existing = acc.find(d => d.date === date);
    if (existing) {
      existing.profit += trade.profit ?? 0;
      existing.trades += 1;
    } else {
      acc.push({ date, profit: trade.profit ?? 0, trades: 1 });
    }
    return acc;
  }, [] as { date: string; profit: number; trades: number }[]) ?? [];

  const symbolData = trades?.reduce((acc, trade) => {
    const existing = acc.find(d => d.symbol === trade.symbol);
    if (existing) {
      existing.trades += 1;
      existing.profit += trade.profit ?? 0;
    } else {
      acc.push({ symbol: trade.symbol, trades: 1, profit: trade.profit ?? 0 });
    }
    return acc;
  }, [] as { symbol: string; trades: number; profit: number }[])
    ?.sort((a, b) => b.trades - a.trades)
    ?.slice(0, 5) ?? [];

  const winLossData = [
    { name: 'Wins', value: riskMetrics?.winningTrades ?? 0, color: 'hsl(142, 76%, 36%)' },
    { name: 'Losses', value: riskMetrics?.losingTrades ?? 0, color: 'hsl(0, 72%, 50%)' },
  ];

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-6 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold" data-testid="text-page-title">Analytics</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card data-testid="metric-win-rate">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Win Rate</span>
              <Target className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-semibold font-mono">
              {formatPercent(riskMetrics?.winRate)}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-profit-factor">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Profit Factor</span>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-semibold font-mono">
              {(riskMetrics?.profitFactor ?? 0).toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-avg-win">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Avg Win</span>
              <TrendingUp className="h-4 w-4 text-profit" />
            </div>
            <div className="text-2xl font-semibold font-mono text-profit">
              {formatCurrency(riskMetrics?.averageWin)}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-avg-loss">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Avg Loss</span>
              <TrendingDown className="h-4 w-4 text-loss" />
            </div>
            <div className="text-2xl font-semibold font-mono text-loss">
              {formatCurrency(riskMetrics?.averageLoss)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card data-testid="chart-performance">
          <CardHeader>
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Daily Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {performanceData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No performance data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={performanceData.slice(-14)}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" className="text-xs" />
                  <YAxis className="text-xs" tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                    }}
                    formatter={(value: number) => [formatCurrency(value), 'Profit']}
                  />
                  <Bar 
                    dataKey="profit" 
                    fill="hsl(210, 80%, 55%)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card data-testid="chart-win-loss">
          <CardHeader>
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Percent className="h-4 w-4" />
              Win/Loss Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(riskMetrics?.totalTrades ?? 0) === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No trade data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={winLossData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {winLossData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2" data-testid="chart-symbols">
          <CardHeader>
            <CardTitle className="text-base font-medium">Top Traded Symbols</CardTitle>
          </CardHeader>
          <CardContent>
            {symbolData.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-muted-foreground">
                No symbol data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={symbolData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" className="text-xs" />
                  <YAxis dataKey="symbol" type="category" className="text-xs" width={80} />
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                    }}
                    formatter={(value: number, name: string) => {
                      if (name === 'trades') return [value, 'Trades'];
                      return [formatCurrency(value), 'Profit'];
                    }}
                  />
                  <Bar dataKey="trades" fill="hsl(210, 80%, 55%)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card data-testid="metric-drawdown">
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground mb-1">Max Drawdown</div>
            <div className="text-xl font-semibold font-mono text-loss">
              {formatPercent(riskMetrics?.maxDrawdown)}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-current-drawdown">
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground mb-1">Current Drawdown</div>
            <div className="text-xl font-semibold font-mono text-loss">
              {formatPercent(riskMetrics?.currentDrawdown)}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-total-trades">
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground mb-1">Total Trades</div>
            <div className="text-xl font-semibold font-mono">
              {riskMetrics?.totalTrades ?? 0}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
