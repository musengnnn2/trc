import { 
  trades, positions, signals, securedSignals, signalBugs, settings, riskMetrics, alerts, mt5Status,
  type Trade, type InsertTrade,
  type Position, type InsertPosition,
  type Signal, type InsertSignal,
  type SecuredSignal, type InsertSecuredSignal,
  type SignalBug, type InsertSignalBug,
  type Settings, type InsertSettings,
  type RiskMetrics, type InsertRiskMetrics,
  type Alert, type InsertAlert,
  type Mt5Status, type InsertMt5Status,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";

export interface IStorage {
  getTrades(limit?: number): Promise<Trade[]>;
  getTradeById(id: string): Promise<Trade | undefined>;
  getOpenTrades(): Promise<Trade[]>;
  createTrade(trade: InsertTrade): Promise<Trade>;
  updateTrade(id: string, updates: Partial<InsertTrade>): Promise<Trade | undefined>;
  
  getPositions(): Promise<Position[]>;
  getPositionById(id: string): Promise<Position | undefined>;
  createPosition(position: InsertPosition): Promise<Position>;
  updatePosition(id: string, updates: Partial<InsertPosition>): Promise<Position | undefined>;
  deletePosition(id: string): Promise<void>;
  
  getSignals(status?: string): Promise<Signal[]>;
  getSignalById(id: string): Promise<Signal | undefined>;
  createSignal(signal: InsertSignal): Promise<Signal>;
  updateSignal(id: string, updates: Partial<InsertSignal>): Promise<Signal | undefined>;
  
  getSecuredSignals(limit?: number): Promise<SecuredSignal[]>;
  createSecuredSignal(securedSignal: InsertSecuredSignal): Promise<SecuredSignal>;
  
  getSignalBugs(): Promise<SignalBug[]>;
  createSignalBug(bug: InsertSignalBug): Promise<SignalBug>;
  updateSignalBug(id: string, updates: Partial<InsertSignalBug>): Promise<SignalBug | undefined>;
  
  getSettings(): Promise<Settings | undefined>;
  updateSettings(updates: Partial<InsertSettings>): Promise<Settings>;
  
  getRiskMetrics(): Promise<RiskMetrics | undefined>;
  createRiskMetrics(metrics: InsertRiskMetrics): Promise<RiskMetrics>;
  updateRiskMetrics(id: string, updates: Partial<InsertRiskMetrics>): Promise<RiskMetrics | undefined>;
  
  getAlerts(acknowledged?: boolean): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  acknowledgeAlert(id: string): Promise<Alert | undefined>;
  
  getMt5Status(): Promise<Mt5Status | undefined>;
  updateMt5Status(updates: Partial<InsertMt5Status>): Promise<Mt5Status>;
}

export class DatabaseStorage implements IStorage {
  async getTrades(limit = 100): Promise<Trade[]> {
    return db.select().from(trades).orderBy(desc(trades.openTime)).limit(limit);
  }

  async getTradeById(id: string): Promise<Trade | undefined> {
    const [trade] = await db.select().from(trades).where(eq(trades.id, id));
    return trade;
  }

  async getOpenTrades(): Promise<Trade[]> {
    return db.select().from(trades).where(eq(trades.status, 'open')).orderBy(desc(trades.openTime));
  }

  async createTrade(trade: InsertTrade): Promise<Trade> {
    const [newTrade] = await db.insert(trades).values(trade).returning();
    return newTrade;
  }

  async updateTrade(id: string, updates: Partial<InsertTrade>): Promise<Trade | undefined> {
    const [updated] = await db.update(trades).set(updates).where(eq(trades.id, id)).returning();
    return updated;
  }

  async getPositions(): Promise<Position[]> {
    return db.select().from(positions).orderBy(desc(positions.openTime));
  }

  async getPositionById(id: string): Promise<Position | undefined> {
    const [position] = await db.select().from(positions).where(eq(positions.id, id));
    return position;
  }

  async createPosition(position: InsertPosition): Promise<Position> {
    const [newPosition] = await db.insert(positions).values(position).returning();
    return newPosition;
  }

  async updatePosition(id: string, updates: Partial<InsertPosition>): Promise<Position | undefined> {
    const [updated] = await db.update(positions).set(updates).where(eq(positions.id, id)).returning();
    return updated;
  }

  async deletePosition(id: string): Promise<void> {
    await db.delete(positions).where(eq(positions.id, id));
  }

  async getSignals(status?: string): Promise<Signal[]> {
    if (status) {
      return db.select().from(signals).where(eq(signals.status, status)).orderBy(desc(signals.receivedAt));
    }
    return db.select().from(signals).orderBy(desc(signals.receivedAt));
  }

  async getSignalById(id: string): Promise<Signal | undefined> {
    const [signal] = await db.select().from(signals).where(eq(signals.id, id));
    return signal;
  }

  async createSignal(signal: InsertSignal): Promise<Signal> {
    const [newSignal] = await db.insert(signals).values(signal).returning();
    return newSignal;
  }

  async updateSignal(id: string, updates: Partial<InsertSignal>): Promise<Signal | undefined> {
    const [updated] = await db.update(signals).set(updates).where(eq(signals.id, id)).returning();
    return updated;
  }

  async getSecuredSignals(limit = 50): Promise<SecuredSignal[]> {
    return db.select().from(securedSignals).orderBy(desc(securedSignals.securedAt)).limit(limit);
  }

  async createSecuredSignal(securedSignal: InsertSecuredSignal): Promise<SecuredSignal> {
    const [newSecured] = await db.insert(securedSignals).values(securedSignal).returning();
    return newSecured;
  }

  async getSignalBugs(): Promise<SignalBug[]> {
    return db.select().from(signalBugs).orderBy(desc(signalBugs.detectedAt));
  }

  async createSignalBug(bug: InsertSignalBug): Promise<SignalBug> {
    const [newBug] = await db.insert(signalBugs).values(bug).returning();
    return newBug;
  }

  async updateSignalBug(id: string, updates: Partial<InsertSignalBug>): Promise<SignalBug | undefined> {
    const [updated] = await db.update(signalBugs).set(updates).where(eq(signalBugs.id, id)).returning();
    return updated;
  }

  async getSettings(): Promise<Settings | undefined> {
    const [setting] = await db.select().from(settings).limit(1);
    return setting;
  }

  async updateSettings(updates: Partial<InsertSettings>): Promise<Settings> {
    const existing = await this.getSettings();
    if (existing) {
      const [updated] = await db.update(settings).set({ ...updates, updatedAt: new Date() }).where(eq(settings.id, existing.id)).returning();
      return updated;
    }
    const [newSettings] = await db.insert(settings).values(updates as InsertSettings).returning();
    return newSettings;
  }

  async getRiskMetrics(): Promise<RiskMetrics | undefined> {
    const [metrics] = await db.select().from(riskMetrics).orderBy(desc(riskMetrics.timestamp)).limit(1);
    return metrics;
  }

  async createRiskMetrics(metrics: InsertRiskMetrics): Promise<RiskMetrics> {
    const [newMetrics] = await db.insert(riskMetrics).values(metrics).returning();
    return newMetrics;
  }

  async updateRiskMetrics(id: string, updates: Partial<InsertRiskMetrics>): Promise<RiskMetrics | undefined> {
    const [updated] = await db.update(riskMetrics).set(updates).where(eq(riskMetrics.id, id)).returning();
    return updated;
  }

  async getAlerts(acknowledged?: boolean): Promise<Alert[]> {
    if (acknowledged !== undefined) {
      return db.select().from(alerts).where(eq(alerts.acknowledged, acknowledged)).orderBy(desc(alerts.createdAt));
    }
    return db.select().from(alerts).orderBy(desc(alerts.createdAt));
  }

  async createAlert(alert: InsertAlert): Promise<Alert> {
    const [newAlert] = await db.insert(alerts).values(alert).returning();
    return newAlert;
  }

  async acknowledgeAlert(id: string): Promise<Alert | undefined> {
    const [updated] = await db.update(alerts).set({ acknowledged: true, acknowledgedAt: new Date() }).where(eq(alerts.id, id)).returning();
    return updated;
  }

  async getMt5Status(): Promise<Mt5Status | undefined> {
    const [status] = await db.select().from(mt5Status).orderBy(desc(mt5Status.lastUpdate)).limit(1);
    return status;
  }

  async updateMt5Status(updates: Partial<InsertMt5Status>): Promise<Mt5Status> {
    const existing = await this.getMt5Status();
    if (existing) {
      const [updated] = await db.update(mt5Status).set({ ...updates, lastUpdate: new Date() }).where(eq(mt5Status.id, existing.id)).returning();
      return updated;
    }
    const [newStatus] = await db.insert(mt5Status).values({ ...updates, lastUpdate: new Date() } as InsertMt5Status).returning();
    return newStatus;
  }
}

export const storage = new DatabaseStorage();
