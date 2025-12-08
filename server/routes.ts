import type { Express } from "express";
import type { Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { 
  insertTradeSchema, insertPositionSchema, insertSignalSchema,
  insertSecuredSignalSchema, insertSignalBugSchema, insertSettingsSchema,
  insertRiskMetricsSchema, insertAlertSchema, insertMt5StatusSchema 
} from "@shared/schema";

export async function registerRoutes(httpServer: Server, app: Express): Promise<void> {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  const clients = new Set<WebSocket>();
  
  wss.on('connection', (ws) => {
    clients.add(ws);
    
    ws.on('close', () => {
      clients.delete(ws);
    });
    
    ws.send(JSON.stringify({ type: 'connected', message: 'WebSocket connected' }));
  });

  function broadcast(data: object) {
    const message = JSON.stringify(data);
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  // Trades API
  app.get('/api/trades', async (req, res) => {
    try {
      const trades = await storage.getTrades();
      res.json(trades);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch trades' });
    }
  });

  app.get('/api/trades/:id', async (req, res) => {
    try {
      const trade = await storage.getTradeById(req.params.id);
      if (!trade) {
        return res.status(404).json({ error: 'Trade not found' });
      }
      res.json(trade);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch trade' });
    }
  });

  app.post('/api/trades', async (req, res) => {
    try {
      const data = insertTradeSchema.parse(req.body);
      const trade = await storage.createTrade(data);
      broadcast({ type: 'trade_created', trade });
      res.status(201).json(trade);
    } catch (error) {
      res.status(400).json({ error: 'Invalid trade data' });
    }
  });

  app.patch('/api/trades/:id', async (req, res) => {
    try {
      const trade = await storage.updateTrade(req.params.id, req.body);
      if (!trade) {
        return res.status(404).json({ error: 'Trade not found' });
      }
      broadcast({ type: 'trade_updated', trade });
      res.json(trade);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update trade' });
    }
  });

  // Positions API
  app.get('/api/positions', async (req, res) => {
    try {
      const positions = await storage.getPositions();
      res.json(positions);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch positions' });
    }
  });

  app.get('/api/positions/:id', async (req, res) => {
    try {
      const position = await storage.getPositionById(req.params.id);
      if (!position) {
        return res.status(404).json({ error: 'Position not found' });
      }
      res.json(position);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch position' });
    }
  });

  app.post('/api/positions', async (req, res) => {
    try {
      const data = insertPositionSchema.parse(req.body);
      const position = await storage.createPosition(data);
      broadcast({ type: 'position_created', position });
      res.status(201).json(position);
    } catch (error) {
      res.status(400).json({ error: 'Invalid position data' });
    }
  });

  app.patch('/api/positions/:id', async (req, res) => {
    try {
      const position = await storage.updatePosition(req.params.id, req.body);
      if (!position) {
        return res.status(404).json({ error: 'Position not found' });
      }
      broadcast({ type: 'position_updated', position });
      res.json(position);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update position' });
    }
  });

  app.delete('/api/positions/:id', async (req, res) => {
    try {
      await storage.deletePosition(req.params.id);
      broadcast({ type: 'position_deleted', id: req.params.id });
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete position' });
    }
  });

  // Signals API
  app.get('/api/signals', async (req, res) => {
    try {
      const status = req.query.status as string | undefined;
      const signals = await storage.getSignals(status);
      res.json(signals);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch signals' });
    }
  });

  app.get('/api/signals/:id', async (req, res) => {
    try {
      const signal = await storage.getSignalById(req.params.id);
      if (!signal) {
        return res.status(404).json({ error: 'Signal not found' });
      }
      res.json(signal);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch signal' });
    }
  });

  app.post('/api/signals', async (req, res) => {
    try {
      const data = insertSignalSchema.parse(req.body);
      const signal = await storage.createSignal(data);
      broadcast({ type: 'signal_created', signal });
      res.status(201).json(signal);
    } catch (error) {
      res.status(400).json({ error: 'Invalid signal data' });
    }
  });

  app.patch('/api/signals/:id', async (req, res) => {
    try {
      const signal = await storage.updateSignal(req.params.id, req.body);
      if (!signal) {
        return res.status(404).json({ error: 'Signal not found' });
      }
      broadcast({ type: 'signal_updated', signal });
      res.json(signal);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update signal' });
    }
  });

  // Secured Signals API
  app.get('/api/secured-signals', async (req, res) => {
    try {
      const securedSignals = await storage.getSecuredSignals();
      res.json(securedSignals);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch secured signals' });
    }
  });

  app.post('/api/secured-signals', async (req, res) => {
    try {
      const data = insertSecuredSignalSchema.parse(req.body);
      const securedSignal = await storage.createSecuredSignal(data);
      broadcast({ type: 'signal_secured', securedSignal });
      res.status(201).json(securedSignal);
    } catch (error) {
      res.status(400).json({ error: 'Invalid secured signal data' });
    }
  });

  // Signal Bugs API
  app.get('/api/signal-bugs', async (req, res) => {
    try {
      const bugs = await storage.getSignalBugs();
      res.json(bugs);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch signal bugs' });
    }
  });

  app.post('/api/signal-bugs', async (req, res) => {
    try {
      const data = insertSignalBugSchema.parse(req.body);
      const bug = await storage.createSignalBug(data);
      broadcast({ type: 'bug_detected', bug });
      res.status(201).json(bug);
    } catch (error) {
      res.status(400).json({ error: 'Invalid signal bug data' });
    }
  });

  // Settings API
  app.get('/api/settings', async (req, res) => {
    try {
      let settings = await storage.getSettings();
      if (!settings) {
        settings = await storage.updateSettings({
          tpDistribution: [90, 10],
          positionSecurityMode: 'after_tp_hit',
          securityPipThreshold: 20,
          securityTpLevel: 1,
          maxLotSize: 1.0,
          maxConcurrentPositions: 5,
          symbolWhitelist: [],
          symbolBlacklist: [],
          tradingEnabled: true,
          autoApproveSignals: false,
        });
      }
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch settings' });
    }
  });

  app.patch('/api/settings', async (req, res) => {
    try {
      const settings = await storage.updateSettings(req.body);
      broadcast({ type: 'settings_updated', settings });
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update settings' });
    }
  });

  // Risk Metrics API
  app.get('/api/risk-metrics', async (req, res) => {
    try {
      let metrics = await storage.getRiskMetrics();
      if (!metrics) {
        metrics = await storage.createRiskMetrics({
          totalExposure: 0,
          exposureBySymbol: {},
          maxDrawdown: 0,
          currentDrawdown: 0,
          winRate: 0,
          profitFactor: 0,
          averageWin: 0,
          averageLoss: 0,
          totalTrades: 0,
          winningTrades: 0,
          losingTrades: 0,
        });
      }
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch risk metrics' });
    }
  });

  app.patch('/api/risk-metrics/:id', async (req, res) => {
    try {
      const metrics = await storage.updateRiskMetrics(req.params.id, req.body);
      if (!metrics) {
        return res.status(404).json({ error: 'Risk metrics not found' });
      }
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update risk metrics' });
    }
  });

  // Alerts API
  app.get('/api/alerts', async (req, res) => {
    try {
      const acknowledged = req.query.acknowledged === 'true' ? true : 
                          req.query.acknowledged === 'false' ? false : undefined;
      const alerts = await storage.getAlerts(acknowledged);
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch alerts' });
    }
  });

  app.post('/api/alerts', async (req, res) => {
    try {
      const data = insertAlertSchema.parse(req.body);
      const alert = await storage.createAlert(data);
      broadcast({ type: 'alert_created', alert });
      res.status(201).json(alert);
    } catch (error) {
      res.status(400).json({ error: 'Invalid alert data' });
    }
  });

  app.patch('/api/alerts/:id/acknowledge', async (req, res) => {
    try {
      const alert = await storage.acknowledgeAlert(req.params.id);
      if (!alert) {
        return res.status(404).json({ error: 'Alert not found' });
      }
      res.json(alert);
    } catch (error) {
      res.status(500).json({ error: 'Failed to acknowledge alert' });
    }
  });

  // MT5 Status API
  app.get('/api/mt5/status', async (req, res) => {
    try {
      let status = await storage.getMt5Status();
      if (!status) {
        status = await storage.updateMt5Status({
          isConnected: false,
          accountBalance: 0,
          accountEquity: 0,
          accountMargin: 0,
          accountFreeMargin: 0,
          accountProfit: 0,
        });
      }
      res.json(status);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch MT5 status' });
    }
  });

  app.patch('/api/mt5/status', async (req, res) => {
    try {
      const status = await storage.updateMt5Status(req.body);
      broadcast({ type: 'mt5_status_updated', status });
      res.json(status);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update MT5 status' });
    }
  });
}
