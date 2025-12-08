import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, Settings as SettingsIcon, Shield, AlertTriangle, Percent } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import type { Settings as SettingsType } from "@shared/schema";

function TPDistributionSlider({ 
  value, 
  onChange 
}: { 
  value: number[]; 
  onChange: (value: number[]) => void 
}) {
  const [localValue, setLocalValue] = useState(value[0] ?? 90);

  useEffect(() => {
    setLocalValue(value[0] ?? 90);
  }, [value]);

  const handleChange = (newValue: number[]) => {
    const tp1 = newValue[0];
    const tp2 = 100 - tp1;
    setLocalValue(tp1);
    onChange([tp1, tp2]);
  };

  const tp1 = localValue;
  const tp2 = 100 - localValue;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label>Take Profit Distribution</Label>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="font-mono">
            TP1: {tp1}%
          </Badge>
          <Badge variant="outline" className="font-mono">
            TP2: {tp2}%
          </Badge>
        </div>
      </div>
      <Slider
        value={[localValue]}
        onValueChange={handleChange}
        min={50}
        max={100}
        step={5}
        className="w-full"
        data-testid="slider-tp-distribution"
      />
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>50% each</span>
        <span>100% on TP1</span>
      </div>
    </div>
  );
}

export default function Settings() {
  const { toast } = useToast();
  const { data: settings, isLoading } = useQuery<SettingsType>({
    queryKey: ['/api/settings'],
  });

  const [formState, setFormState] = useState<Partial<SettingsType>>({});

  useEffect(() => {
    if (settings) {
      setFormState(settings);
    }
  }, [settings]);

  const updateMutation = useMutation({
    mutationFn: (updates: Partial<SettingsType>) => 
      apiRequest('PATCH', '/api/settings', updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
      toast({ title: "Settings saved", description: "Your settings have been updated." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save settings.", variant: "destructive" });
    },
  });

  const handleSave = () => {
    updateMutation.mutate(formState);
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-6 md:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold" data-testid="text-page-title">Settings</h1>
        <Button 
          onClick={handleSave} 
          disabled={updateMutation.isPending}
          data-testid="button-save-settings"
        >
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card data-testid="card-trading-settings">
          <CardHeader>
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <SettingsIcon className="h-4 w-4" />
              Trading Settings
            </CardTitle>
            <CardDescription>Configure general trading parameters</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Trading Enabled</Label>
                <p className="text-sm text-muted-foreground">Allow the bot to execute trades</p>
              </div>
              <Switch
                checked={formState.tradingEnabled ?? true}
                onCheckedChange={(checked) => 
                  setFormState(prev => ({ ...prev, tradingEnabled: checked }))
                }
                data-testid="switch-trading-enabled"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <Label>Auto-Approve Signals</Label>
                <p className="text-sm text-muted-foreground">Automatically approve incoming signals</p>
              </div>
              <Switch
                checked={formState.autoApproveSignals ?? false}
                onCheckedChange={(checked) => 
                  setFormState(prev => ({ ...prev, autoApproveSignals: checked }))
                }
                data-testid="switch-auto-approve"
              />
            </div>

            <div className="space-y-2">
              <Label>Max Lot Size</Label>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                max="10"
                value={formState.maxLotSize ?? 1.0}
                onChange={(e) => 
                  setFormState(prev => ({ ...prev, maxLotSize: parseFloat(e.target.value) }))
                }
                className="font-mono"
                data-testid="input-max-lot-size"
              />
            </div>

            <div className="space-y-2">
              <Label>Max Concurrent Positions</Label>
              <Input
                type="number"
                min="1"
                max="20"
                value={formState.maxConcurrentPositions ?? 5}
                onChange={(e) => 
                  setFormState(prev => ({ ...prev, maxConcurrentPositions: parseInt(e.target.value) }))
                }
                className="font-mono"
                data-testid="input-max-positions"
              />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-tp-distribution">
          <CardHeader>
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Percent className="h-4 w-4" />
              Take Profit Distribution
            </CardTitle>
            <CardDescription>How to distribute position across take profits</CardDescription>
          </CardHeader>
          <CardContent>
            <TPDistributionSlider
              value={(formState.tpDistribution as number[]) ?? [90, 10]}
              onChange={(value) => 
                setFormState(prev => ({ ...prev, tpDistribution: value }))
              }
            />
          </CardContent>
        </Card>

        <Card data-testid="card-security-settings">
          <CardHeader>
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Position Security
            </CardTitle>
            <CardDescription>Configure automatic position protection</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Security Mode</Label>
              <Select
                value={formState.positionSecurityMode ?? 'after_tp_hit'}
                onValueChange={(value) => 
                  setFormState(prev => ({ ...prev, positionSecurityMode: value }))
                }
              >
                <SelectTrigger data-testid="select-security-mode">
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="after_tp_hit">After TP Hit</SelectItem>
                  <SelectItem value="pip_threshold">Pip Threshold</SelectItem>
                  <SelectItem value="manual">Manual Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Security Pip Threshold</Label>
              <Input
                type="number"
                step="1"
                min="5"
                max="100"
                value={formState.securityPipThreshold ?? 20}
                onChange={(e) => 
                  setFormState(prev => ({ ...prev, securityPipThreshold: parseFloat(e.target.value) }))
                }
                className="font-mono"
                data-testid="input-pip-threshold"
              />
              <p className="text-xs text-muted-foreground">
                Move SL to breakeven after this many pips profit
              </p>
            </div>

            <div className="space-y-2">
              <Label>Security TP Level</Label>
              <Select
                value={String(formState.securityTpLevel ?? 1)}
                onValueChange={(value) => 
                  setFormState(prev => ({ ...prev, securityTpLevel: parseInt(value) }))
                }
              >
                <SelectTrigger data-testid="select-tp-level">
                  <SelectValue placeholder="Select TP level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">TP1</SelectItem>
                  <SelectItem value="2">TP2</SelectItem>
                  <SelectItem value="3">TP3</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Secure position when this TP level is hit
              </p>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-risk-settings">
          <CardHeader>
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Risk Management
            </CardTitle>
            <CardDescription>Symbol filters and risk controls</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Symbol Whitelist</Label>
              <Input
                placeholder="EURUSD, GBPUSD, XAUUSD..."
                value={(formState.symbolWhitelist as string[])?.join(', ') ?? ''}
                onChange={(e) => 
                  setFormState(prev => ({ 
                    ...prev, 
                    symbolWhitelist: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                  }))
                }
                className="font-mono text-sm"
                data-testid="input-whitelist"
              />
              <p className="text-xs text-muted-foreground">
                Only trade these symbols (leave empty for all)
              </p>
            </div>

            <div className="space-y-2">
              <Label>Symbol Blacklist</Label>
              <Input
                placeholder="BTCUSD, ETHUSD..."
                value={(formState.symbolBlacklist as string[])?.join(', ') ?? ''}
                onChange={(e) => 
                  setFormState(prev => ({ 
                    ...prev, 
                    symbolBlacklist: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                  }))
                }
                className="font-mono text-sm"
                data-testid="input-blacklist"
              />
              <p className="text-xs text-muted-foreground">
                Never trade these symbols
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
