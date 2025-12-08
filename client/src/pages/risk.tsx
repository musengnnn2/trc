import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Cell 
} from "recharts";
import { Shield, AlertTriangle, Calculator, TrendingUp, DollarSign } from "lucide-react";
import { useState, useMemo } from "react";
import type { RiskMetrics, Position, Mt5Status } from "@shared/schema";

function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) return "$0.00";
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function PositionSizingCalculator() {
  const { data: mt5Status } = useQuery<Mt5Status>({
    queryKey: ['/api/mt5/status'],
  });

  const [accountRisk, setAccountRisk] = useState(1);
  const [stopLossPips, setStopLossPips] = useState(20);
  const [pipValue, setPipValue] = useState(10);

  const balance = mt5Status?.accountBalance ?? 10000;
  
  const calculatedLotSize = useMemo(() => {
    const riskAmount = balance * (accountRisk / 100);
    const stopLossValue = stopLossPips * pipValue;
    if (stopLossValue <= 0) return 0;
    return Math.round((riskAmount / stopLossValue) * 100) / 100;
  }, [balance, accountRisk, stopLossPips, pipValue]);

  const riskAmount = balance * (accountRisk / 100);

  return (
    <Card data-testid="card-position-calculator">
      <CardHeader>
        <CardTitle className="text-base font-medium flex items-center gap-2">
          <Calculator className="h-4 w-4" />
          Position Size Calculator
        </CardTitle>
        <CardDescription>Calculate optimal lot size based on risk parameters</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Account Balance</Label>
            <div className="font-mono text-lg font-semibold">
              {formatCurrency(balance)}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Risk Amount</Label>
            <div className="font-mono text-lg font-semibold text-loss">
              {formatCurrency(riskAmount)}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Account Risk (%)</Label>
          <Input
            type="number"
            min="0.1"
            max="10"
            step="0.1"
            value={accountRisk}
            onChange={(e) => setAccountRisk(parseFloat(e.target.value) || 0)}
            className="font-mono"
            data-testid="input-account-risk"
          />
        </div>

        <div className="space-y-2">
          <Label>Stop Loss (pips)</Label>
          <Input
            type="number"
            min="1"
            max="500"
            value={stopLossPips}
            onChange={(e) => setStopLossPips(parseInt(e.target.value) || 0)}
            className="font-mono"
            data-testid="input-stop-loss-pips"
          />
        </div>

        <div className="space-y-2">
          <Label>Pip Value ($)</Label>
          <Input
            type="number"
            min="0.1"
            max="100"
            step="0.1"
            value={pipValue}
            onChange={(e) => setPipValue(parseFloat(e.target.value) || 0)}
            className="font-mono"
            data-testid="input-pip-value"
          />
        </div>

        <div className="p-4 bg-muted rounded-md">
          <div className="text-sm text-muted-foreground mb-1">Recommended Lot Size</div>
          <div className="text-3xl font-mono font-bold text-primary">
            {calculatedLotSize.toFixed(2)}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ExposureChart() {
  const { data: positions, isLoading } = useQuery<Position[]>({
    queryKey: ['/api/positions'],
  });

  const exposureData = useMemo(() => {
    if (!positions) return [];
    
    const symbolExposure: Record<string, number> = {};
    positions.forEach(pos => {
      if (pos.status === 'open') {
        const exposure = (pos.volume ?? 0) * (pos.currentPrice ?? 0);
        symbolExposure[pos.symbol] = (symbolExposure[pos.symbol] ?? 0) + exposure;
      }
    });
    
    return Object.entries(symbolExposure)
      .map(([symbol, exposure]) => ({ symbol, exposure }))
      .sort((a, b) => b.exposure - a.exposure);
  }, [positions]);

  if (isLoading) {
    return <Skeleton className="h-64" />;
  }

  return (
    <Card data-testid="card-exposure-chart">
      <CardHeader>
        <CardTitle className="text-base font-medium flex items-center gap-2">
          <Shield className="h-4 w-4" />
          Exposure by Symbol
        </CardTitle>
      </CardHeader>
      <CardContent>
        {exposureData.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-muted-foreground">
            No open positions
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={exposureData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="symbol" className="text-xs" />
              <YAxis className="text-xs" tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                }}
                formatter={(value: number) => [formatCurrency(value), 'Exposure']}
              />
              <Bar dataKey="exposure" fill="hsl(210, 80%, 55%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export default function Risk() {
  const { data: riskMetrics, isLoading: loadingMetrics } = useQuery<RiskMetrics>({
    queryKey: ['/api/risk-metrics'],
  });

  const { data: mt5Status } = useQuery<Mt5Status>({
    queryKey: ['/api/mt5/status'],
  });

  const { data: positions } = useQuery<Position[]>({
    queryKey: ['/api/positions'],
  });

  const openPositionsCount = positions?.filter(p => p.status === 'open').length ?? 0;
  const totalExposure = riskMetrics?.totalExposure ?? 0;
  const equity = mt5Status?.accountEquity ?? 10000;
  const exposurePercent = equity > 0 ? (totalExposure / equity) * 100 : 0;

  const riskLevel = exposurePercent > 50 ? 'high' : exposurePercent > 25 ? 'medium' : 'low';

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold" data-testid="text-page-title">Risk Management</h1>

      <div className="grid gap-4 md:grid-cols-4">
        <Card data-testid="metric-total-exposure">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Exposure</span>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-semibold font-mono">
              {formatCurrency(totalExposure)}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-exposure-percent">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Exposure %</span>
              <Badge variant={
                riskLevel === 'high' ? 'destructive' :
                riskLevel === 'medium' ? 'secondary' : 'default'
              }>
                {riskLevel}
              </Badge>
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-semibold font-mono">
                {exposurePercent.toFixed(1)}%
              </div>
              <Progress value={Math.min(exposurePercent, 100)} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-open-positions">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Open Positions</span>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-semibold font-mono">
              {openPositionsCount}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-max-drawdown">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Max Drawdown</span>
              <AlertTriangle className="h-4 w-4 text-loss" />
            </div>
            <div className="text-2xl font-semibold font-mono text-loss">
              {((riskMetrics?.maxDrawdown ?? 0) * 100).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <ExposureChart />
        <PositionSizingCalculator />
      </div>

      {riskLevel === 'high' && (
        <Card className="border-loss/50 bg-loss/5">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-loss mt-0.5" />
            <div>
              <div className="font-medium text-loss">High Risk Alert</div>
              <div className="text-sm text-muted-foreground">
                Your current exposure ({exposurePercent.toFixed(1)}%) exceeds recommended levels. 
                Consider reducing position sizes or closing some trades.
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
