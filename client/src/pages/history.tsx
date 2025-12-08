import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select";
import { Download, Search, Filter, TrendingUp, TrendingDown } from "lucide-react";
import { useState, useMemo } from "react";
import type { Trade } from "@shared/schema";

function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) return "$0.00";
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function ProfitCell({ value }: { value: number | null | undefined }) {
  const numValue = value ?? 0;
  const isPositive = numValue >= 0;
  
  return (
    <div className={`font-mono font-medium flex items-center gap-1 ${
      numValue > 0 ? 'text-profit' : numValue < 0 ? 'text-loss' : 'text-muted-foreground'
    }`}>
      {numValue > 0 ? <TrendingUp className="h-3 w-3" /> : numValue < 0 ? <TrendingDown className="h-3 w-3" /> : null}
      {isPositive && numValue !== 0 ? '+' : ''}{formatCurrency(numValue)}
    </div>
  );
}

export default function History() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const { data: trades, isLoading } = useQuery<Trade[]>({
    queryKey: ['/api/trades'],
  });

  const filteredTrades = useMemo(() => {
    if (!trades) return [];
    
    return trades.filter(trade => {
      const matchesSearch = trade.symbol.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "all" || trade.status === statusFilter;
      const matchesType = typeFilter === "all" || trade.type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [trades, search, statusFilter, typeFilter]);

  const handleExportCSV = () => {
    if (!filteredTrades.length) return;
    
    const headers = ['Symbol', 'Type', 'Lot Size', 'Entry Price', 'Close Price', 'Profit', 'Status', 'Open Time', 'Close Time'];
    const rows = filteredTrades.map(trade => [
      trade.symbol,
      trade.type,
      trade.lotSize?.toFixed(2) ?? '',
      trade.entryPrice?.toFixed(5) ?? '',
      trade.currentPrice?.toFixed(5) ?? '',
      trade.profit?.toFixed(2) ?? '',
      trade.status,
      trade.openTime ? new Date(trade.openTime).toISOString() : '',
      trade.closeTime ? new Date(trade.closeTime).toISOString() : '',
    ]);
    
    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trades-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const stats = useMemo(() => {
    if (!filteredTrades.length) return { total: 0, wins: 0, losses: 0, profit: 0 };
    
    const closedTrades = filteredTrades.filter(t => t.status === 'closed');
    const wins = closedTrades.filter(t => (t.profit ?? 0) > 0).length;
    const losses = closedTrades.filter(t => (t.profit ?? 0) < 0).length;
    const totalProfit = closedTrades.reduce((sum, t) => sum + (t.profit ?? 0), 0);
    
    return { total: closedTrades.length, wins, losses, profit: totalProfit };
  }, [filteredTrades]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-semibold" data-testid="text-page-title">Trade History</h1>
        <Button onClick={handleExportCSV} variant="outline" data-testid="button-export-csv">
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card data-testid="card-total-trades">
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">Total Trades</div>
            <div className="text-2xl font-semibold font-mono" data-testid="text-total-trades">{stats.total}</div>
          </CardContent>
        </Card>
        <Card data-testid="card-wins">
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">Wins</div>
            <div className="text-2xl font-semibold font-mono text-profit" data-testid="text-wins">{stats.wins}</div>
          </CardContent>
        </Card>
        <Card data-testid="card-losses">
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">Losses</div>
            <div className="text-2xl font-semibold font-mono text-loss" data-testid="text-losses">{stats.losses}</div>
          </CardContent>
        </Card>
        <Card data-testid="card-total-pl">
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">Total P/L</div>
            <div className={`text-2xl font-semibold font-mono ${stats.profit >= 0 ? 'text-profit' : 'text-loss'}`} data-testid="text-total-pl">
              {stats.profit >= 0 ? '+' : ''}{formatCurrency(stats.profit)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-trades-table">
        <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap pb-4">
          <CardTitle className="text-base font-medium">All Trades</CardTitle>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search symbol..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 w-40"
                data-testid="input-search"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-28" data-testid="select-status-filter">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
                <SelectItem value="secured">Secured</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-24" data-testid="select-type-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="buy">Buy</SelectItem>
                <SelectItem value="sell">Sell</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredTrades.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>No trades found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Symbol</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Lot Size</TableHead>
                    <TableHead className="text-right">Entry</TableHead>
                    <TableHead className="text-right">Current/Exit</TableHead>
                    <TableHead className="text-right">P/L</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTrades.map((trade) => (
                    <TableRow key={trade.id} data-testid={`row-trade-${trade.id}`}>
                      <TableCell className="font-medium">{trade.symbol}</TableCell>
                      <TableCell>
                        <Badge variant={trade.type === 'buy' ? 'default' : 'destructive'}>
                          {trade.type.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {trade.lotSize?.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {trade.entryPrice?.toFixed(5)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {trade.currentPrice?.toFixed(5) ?? '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <ProfitCell value={trade.profit} />
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          trade.status === 'open' ? 'secondary' :
                          trade.status === 'secured' ? 'outline' : 'default'
                        }>
                          {trade.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {trade.openTime ? new Date(trade.openTime).toLocaleDateString() : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
