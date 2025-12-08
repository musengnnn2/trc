import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  SidebarProvider,
  SidebarTrigger,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { 
  LayoutDashboard, Signal, History, BarChart3, 
  Shield, Settings, Activity, Wifi, WifiOff 
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Signals from "@/pages/signals";
import HistoryPage from "@/pages/history";
import Analytics from "@/pages/analytics";
import Risk from "@/pages/risk";
import SettingsPage from "@/pages/settings";
import type { Mt5Status } from "@shared/schema";

const navItems = [
  { title: "Dashboard", path: "/", icon: LayoutDashboard },
  { title: "Signals", path: "/signals", icon: Signal },
  { title: "History", path: "/history", icon: History },
  { title: "Analytics", path: "/analytics", icon: BarChart3 },
  { title: "Risk", path: "/risk", icon: Shield },
  { title: "Settings", path: "/settings", icon: Settings },
];

function AppSidebar() {
  const [location, navigate] = useLocation();
  const { data: mt5Status } = useQuery<Mt5Status>({
    queryKey: ['/api/mt5/status'],
    refetchInterval: 5000,
  });

  const isConnected = mt5Status?.isConnected ?? false;

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <Activity className="h-6 w-6 text-primary" />
          <div>
            <div className="font-semibold">MT5 Bot</div>
            <div className="text-xs text-muted-foreground">Trading Dashboard</div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton 
                    asChild
                    isActive={location === item.path}
                  >
                    <a 
                      href={item.path} 
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(item.path);
                      }}
                      data-testid={`nav-${item.title.toLowerCase()}`}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <div className="flex items-center gap-2 text-sm">
          {isConnected ? (
            <>
              <Wifi className="h-4 w-4 text-profit" />
              <span className="text-profit">Connected</span>
            </>
          ) : (
            <>
              <WifiOff className="h-4 w-4 text-loss" />
              <span className="text-loss">Disconnected</span>
            </>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/signals" component={Signals} />
      <Route path="/history" component={HistoryPage} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/risk" component={Risk} />
      <Route path="/settings" component={SettingsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={style as React.CSSProperties}>
          <div className="flex h-screen w-full">
            <AppSidebar />
            <div className="flex flex-col flex-1 overflow-hidden">
              <header className="flex items-center gap-2 p-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
              </header>
              <main className="flex-1 overflow-auto">
                <Router />
              </main>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
