import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  CheckCircle, XCircle, Clock, AlertTriangle, 
  Shield, Zap, MessageSquare, Bug 
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Signal, SecuredSignal, SignalBug } from "@shared/schema";

function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) return "$0.00";
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function SignalCard({ signal }: { signal: Signal }) {
  const { toast } = useToast();
  
  const approveMutation = useMutation({
    mutationFn: () => apiRequest('PATCH', `/api/signals/${signal.id}`, { status: 'approved' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/signals'] });
      toast({ title: "Signal approved", description: "The signal has been approved for execution." });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => apiRequest('PATCH', `/api/signals/${signal.id}`, { status: 'rejected' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/signals'] });
      toast({ title: "Signal rejected", description: "The signal has been rejected." });
    },
  });

  const parsedData = signal.parsedData as {
    symbol?: string;
    action?: string;
    entry?: number;
    stopLoss?: number;
    takeProfits?: number[];
    lotSize?: number;
  } | null;

  const getStatusBadge = () => {
    switch (signal.status) {
      case 'pending':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'approved':
        return <Badge className="bg-profit text-white"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      case 'executed':
        return <Badge className="bg-profit text-white"><Zap className="h-3 w-3 mr-1" />Executed</Badge>;
      case 'failed':
        return <Badge variant="destructive"><AlertTriangle className="h-3 w-3 mr-1" />Failed</Badge>;
      default:
        return <Badge variant="outline">{signal.status}</Badge>;
    }
  };

  return (
    <Card className="hover-elevate" data-testid={`card-signal-${signal.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              {parsedData?.symbol && (
                <Badge variant="outline" className="font-mono font-semibold">
                  {parsedData.symbol}
                </Badge>
              )}
              {parsedData?.action && (
                <Badge variant={parsedData.action === 'buy' ? 'default' : 'destructive'}>
                  {parsedData.action.toUpperCase()}
                </Badge>
              )}
              {getStatusBadge()}
            </div>
            
            {parsedData && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                {parsedData.entry && (
                  <div>
                    <span className="text-muted-foreground">Entry:</span>
                    <span className="ml-1 font-mono">{parsedData.entry.toFixed(5)}</span>
                  </div>
                )}
                {parsedData.stopLoss && (
                  <div>
                    <span className="text-muted-foreground">SL:</span>
                    <span className="ml-1 font-mono text-loss">{parsedData.stopLoss.toFixed(5)}</span>
                  </div>
                )}
                {parsedData.takeProfits && parsedData.takeProfits.length > 0 && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground">TPs:</span>
                    <span className="ml-1 font-mono text-profit">
                      {parsedData.takeProfits.map(tp => tp.toFixed(5)).join(', ')}
                    </span>
                  </div>
                )}
              </div>
            )}
            
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              <span className="truncate max-w-xs">{signal.rawMessage.substring(0, 100)}...</span>
            </div>
            
            <div className="text-xs text-muted-foreground">
              Received: {new Date(signal.receivedAt).toLocaleString()}
            </div>
          </div>
          
          {signal.status === 'pending' && (
            <div className="flex flex-col gap-2">
              <Button
                size="sm"
                onClick={() => approveMutation.mutate()}
                disabled={approveMutation.isPending}
                data-testid={`button-approve-signal-${signal.id}`}
              >
                <CheckCircle className="h-4 w-4 mr-1" />
                Approve
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => rejectMutation.mutate()}
                disabled={rejectMutation.isPending}
                data-testid={`button-reject-signal-${signal.id}`}
              >
                <XCircle className="h-4 w-4 mr-1" />
                Reject
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function SecuredSignalsTimeline() {
  const { data: securedSignals, isLoading } = useQuery<SecuredSignal[]>({
    queryKey: ['/api/secured-signals'],
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (!securedSignals || securedSignals.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Shield className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>No secured signals yet</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[400px]">
      <div className="space-y-3">
        {securedSignals.map((secured) => {
          const details = secured.details as {
            symbol?: string;
            entryPrice?: number;
            exitPrice?: number;
            lotSize?: number;
            originalSL?: number;
            newSL?: number;
          } | null;
          
          return (
            <Card key={secured.id} className="hover-elevate" data-testid={`card-secured-${secured.id}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-profit" />
                      <span className="font-medium">{details?.symbol || 'Unknown'}</span>
                      {secured.tpLevel && (
                        <Badge variant="outline" className="text-xs">
                          TP{secured.tpLevel}
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground font-mono">
                      Secured at {secured.securedPrice?.toFixed(5)}
                    </div>
                    {secured.pipsMoved && (
                      <div className="text-xs text-muted-foreground">
                        +{secured.pipsMoved.toFixed(1)} pips
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-semibold text-profit">
                      +{formatCurrency(secured.profitSecured)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(secured.securedAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </ScrollArea>
  );
}

function SignalBugsTable() {
  const { data: bugs, isLoading } = useQuery<SignalBug[]>({
    queryKey: ['/api/signal-bugs'],
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (!bugs || bugs.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Bug className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>No signal bugs detected</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[400px]">
      <div className="space-y-3">
        {bugs.map((bug) => (
          <Card key={bug.id} className="hover-elevate" data-testid={`card-bug-${bug.id}`}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Bug className={`h-4 w-4 ${
                      bug.severity === 'critical' ? 'text-loss' :
                      bug.severity === 'high' ? 'text-neutral' :
                      'text-muted-foreground'
                    }`} />
                    <span className="font-medium capitalize">{bug.bugType.replace('_', ' ')}</span>
                    <Badge 
                      variant={
                        bug.severity === 'critical' || bug.severity === 'high' 
                          ? 'destructive' 
                          : 'secondary'
                      }
                      className="text-xs"
                    >
                      {bug.severity}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {bug.reason}
                  </div>
                </div>
                <div className="text-right text-xs text-muted-foreground">
                  {new Date(bug.detectedAt).toLocaleString()}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </ScrollArea>
  );
}

export default function Signals() {
  const { data: signals, isLoading } = useQuery<Signal[]>({
    queryKey: ['/api/signals'],
    refetchInterval: 10000,
  });

  const pendingSignals = signals?.filter(s => s.status === 'pending') ?? [];
  const processedSignals = signals?.filter(s => s.status !== 'pending') ?? [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold" data-testid="text-page-title">Signals</h1>
        {pendingSignals.length > 0 && (
          <Badge className="bg-neutral text-black font-mono">
            {pendingSignals.length} pending
          </Badge>
        )}
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList>
          <TabsTrigger value="pending" data-testid="tab-pending">
            Pending ({pendingSignals.length})
          </TabsTrigger>
          <TabsTrigger value="processed" data-testid="tab-processed">
            Processed ({processedSignals.length})
          </TabsTrigger>
          <TabsTrigger value="secured" data-testid="tab-secured">
            Secured
          </TabsTrigger>
          <TabsTrigger value="bugs" data-testid="tab-bugs">
            Bugs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-4">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : pendingSignals.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No pending signals</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {pendingSignals.map(signal => (
                <SignalCard key={signal.id} signal={signal} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="processed" className="mt-4">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : processedSignals.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No processed signals</p>
              </CardContent>
            </Card>
          ) : (
            <ScrollArea className="h-[500px]">
              <div className="space-y-3">
                {processedSignals.map(signal => (
                  <SignalCard key={signal.id} signal={signal} />
                ))}
              </div>
            </ScrollArea>
          )}
        </TabsContent>

        <TabsContent value="secured" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Shield className="h-4 w-4 text-profit" />
                Secured Signals Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SecuredSignalsTimeline />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bugs" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Bug className="h-4 w-4" />
                Signal Bugs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SignalBugsTable />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
