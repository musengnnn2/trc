import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  TrendingUp, TrendingDown, DollarSign, Activity, 
  Shield, AlertTriangle, BarChart3, RefreshCw 
} from "lucide-react";
import type { Mt5Status, Position, Trade } from "@shared/schema";

function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) return "$0.00";
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatNumber(value: number | null | undefined, decimals = 5): string {
  if (value === null || value === undefined) return "0";
  return value.toFixed(decimals);
}

function ProfitDisplay({ value, showSign = true }: { value: number | null | undefined; showSign?: boolean }) {
  const numValue = value ?? 0;
  const isPositive = numValue >= 0;
  const colorClass = numValue > 0 ? "text-profit" : numValue < 0 ? "text-loss" : "text-muted-foreground";
  
  return (
    <span className={`font-mono font-semibold ${colorClass}`} data-testid="text-profit-value">
      {showSign && isPositive && numValue !== 0 ? "+" : ""}
      {formatCurrency(numValue)}
    </span>
  );
}

function AccountMetrics() {
  const { data: mt5Status, isLoading } = useQuery<Mt5Status>({
    queryKey: ['/api/mt5/status'],
    refetchInterval: 5000,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-4 w-20 mb-2" />
              <Skeleton className="h-8 w-28" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const metrics = [
    {
      label: "Balance",
      value: formatCurrency(mt5Status?.accountBalance),
      icon: DollarSign,
      testId: "metric-balance",
    },
    {
      label: "Equity",
      value: formatCurrency(mt5Status?.accountEquity),
      icon: BarChart3,
      testId: "metric-equity",
    },
    {
      label: "Margin",
      value: formatCurrency(mt5Status?.accountMargin),
      icon: Activity,
      testId: "metric-margin",
    },
    {
      label: "Floating P/L",
      value: mt5Status?.accountProfit ?? 0,
      isProfit: true,
      icon: (mt5Status?.accountProfit ?? 0) >= 0 ? TrendingUp : TrendingDown,
      testId: "metric-floating-pl",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {metrics.map((metric) => (
        <Card key={metric.label} data-testid={metric.testId}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-sm text-muted-foreground">{metric.label}</span>
              <metric.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="font-mono text-xl font-semibold">
              {metric.isProfit ? (
                <ProfitDisplay value={metric.value as number} />
              ) : (
                metric.value
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ConnectionStatus() {
  const { data: mt5Status, isLoading, refetch } = useQuery<Mt5Status>({
    queryKey: ['/api/mt5/status'],
    refetchInterval: 5000,
  });

  const isConnected = mt5Status?.isConnected ?? false;

  return (
    <Card data-testid="card-connection-status">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-base font-medium">Connection Status</CardTitle>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => refetch()}
          data-testid="button-refresh-status"
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-3">
          <div className={`h-3 w-3 rounded-full ${isConnected ? 'bg-profit animate-pulse-slow' : 'bg-loss'}`} />
          <span className="font-medium">{isConnected ? 'Connected to MT5' : 'Disconnected'}</span>
        </div>
        {mt5Status?.connectionError && (
          <div className="flex items-start gap-2 p-2 bg-destructive/10 rounded-md">
            <AlertTriangle className="h-4 w-4 text-destructive mt-0.5" />
            <span className="text-sm text-destructive">{mt5Status.connectionError}</span>
          </div>
        )}
        {mt5Status?.lastUpdate && (
          <div className="text-xs text-muted-foreground">
            Last update: {new Date(mt5Status.lastUpdate).toLocaleTimeString()}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function PositionsTable() {
  const { data: positions, isLoading } = useQuery<Position[]>({
    queryKey: ['/api/positions'],
    refetchInterval: 5000,
  });

  if (isLoading) {
    return (
      <Card data-testid="card-positions">
        <CardHeader>
          <CardTitle className="text-base font-medium">Open Positions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const openPositions = positions?.filter(p => p.status === 'open') ?? [];

  return (
    <Card data-testid="card-positions">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-base font-medium">Open Positions</CardTitle>
        <Badge variant="secondary" className="font-mono">
          {openPositions.length}
        </Badge>
      </CardHeader>
      <CardContent>
        {openPositions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Shield className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No open positions</p>
          </div>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-2">
              {openPositions.map((position) => (
                <div
                  key={position.id}
                  className="flex items-center justify-between p-3 rounded-md bg-muted/50 hover-elevate"
                  data-testid={`row-position-${position.id}`}
                >
                  <div className="flex items-center gap-3">
                    <Badge 
                      variant={position.type === 'buy' ? 'default' : 'destructive'}
                      className="font-mono text-xs"
                    >
                      {position.type.toUpperCase()}
                    </Badge>
                    <div>
                      <div className="font-medium">{position.symbol}</div>
                      <div className="text-xs text-muted-foreground font-mono">
                        {formatNumber(position.volume, 2)} lots @ {formatNumber(position.openPrice)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <ProfitDisplay value={position.profit} />
                    {position.isSecured && (
                      <Badge variant="outline" className="ml-2 text-xs">
                        <Shield className="h-3 w-3 mr-1" />
                        Secured
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}

function LiveTradeFeed() {
  const { data: trades, isLoading } = useQuery<Trade[]>({
    queryKey: ['/api/trades'],
    refetchInterval: 10000,
  });

  if (isLoading) {
    return (
      <Card data-testid="card-trade-feed">
        <CardHeader>
          <CardTitle className="text-base font-medium">Recent Trades</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const recentTrades = trades?.slice(0, 10) ?? [];

  return (
    <Card data-testid="card-trade-feed">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-base font-medium">Recent Trades</CardTitle>
        <Badge variant="secondary" className="font-mono">
          {trades?.length ?? 0} total
        </Badge>
      </CardHeader>
      <CardContent>
        {recentTrades.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No trades yet</p>
          </div>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-2">
              {recentTrades.map((trade) => (
                <div
                  key={trade.id}
                  className="flex items-center justify-between p-3 rounded-md bg-muted/50 hover-elevate"
                  data-testid={`row-trade-${trade.id}`}
                >
                  <div className="flex items-center gap-3">
                    <Badge 
                      variant={trade.type === 'buy' ? 'default' : 'destructive'}
                      className="font-mono text-xs"
                    >
                      {trade.type.toUpperCase()}
                    </Badge>
                    <div>
                      <div className="font-medium">{trade.symbol}</div>
                      <div className="text-xs text-muted-foreground font-mono">
                        {formatNumber(trade.lotSize, 2)} lots
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <ProfitDisplay value={trade.profit} />
                    <div className="text-xs text-muted-foreground">
                      {trade.openTime ? new Date(trade.openTime).toLocaleDateString() : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold" data-testid="text-page-title">Dashboard</h1>
      </div>
      
      <AccountMetrics />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <PositionsTable />
          <LiveTradeFeed />
        </div>
        <div className="space-y-6">
          <ConnectionStatus />
        </div>
      </div>
    </div>
  );
}
