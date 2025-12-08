import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, real, integer, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Trades table - historical and active trades
export const trades = pgTable("trades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  symbol: text("symbol").notNull(),
  type: text("type").notNull(), // 'buy' or 'sell'
  entryPrice: real("entry_price").notNull(),
  currentPrice: real("current_price"),
  stopLoss: real("stop_loss"),
  takeProfits: jsonb("take_profits").$type<number[]>().default([]),
  lotSize: real("lot_size").notNull(),
  status: text("status").notNull().default('open'), // 'open', 'secured', 'closed'
  openTime: timestamp("open_time").notNull().defaultNow(),
  closeTime: timestamp("close_time"),
  profit: real("profit").default(0),
  commission: real("commission").default(0),
  comment: text("comment"),
});

// Positions table - current open positions with real-time data
export const positions = pgTable("positions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tradeId: varchar("trade_id").references(() => trades.id),
  symbol: text("symbol").notNull(),
  type: text("type").notNull(),
  volume: real("volume").notNull(),
  openPrice: real("open_price").notNull(),
  currentPrice: real("current_price").notNull(),
  stopLoss: real("stop_loss"),
  takeProfits: jsonb("take_profits").$type<number[]>().default([]),
  profit: real("profit").default(0),
  openTime: timestamp("open_time").notNull().defaultNow(),
  status: text("status").notNull().default('open'),
  isSecured: boolean("is_secured").default(false),
  securedAt: timestamp("secured_at"),
});

// Telegram signals received and processed
export const signals = pgTable("signals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  telegramMessageId: text("telegram_message_id"),
  rawMessage: text("raw_message").notNull(),
  parsedData: jsonb("parsed_data").$type<{
    symbol?: string;
    action?: string;
    entry?: number;
    stopLoss?: number;
    takeProfits?: number[];
    lotSize?: number;
  }>(),
  status: text("status").notNull().default('pending'), // 'pending', 'approved', 'rejected', 'executed', 'failed'
  qualityScore: real("quality_score"),
  receivedAt: timestamp("received_at").notNull().defaultNow(),
  processedAt: timestamp("processed_at"),
  executedAt: timestamp("executed_at"),
  failureReason: text("failure_reason"),
});

// Secured signals - tracking when positions were secured
export const securedSignals = pgTable("secured_signals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  signalId: varchar("signal_id").references(() => signals.id),
  positionId: varchar("position_id").references(() => positions.id),
  tradeId: varchar("trade_id").references(() => trades.id),
  securedAt: timestamp("secured_at").notNull().defaultNow(),
  securedPrice: real("secured_price").notNull(),
  profitSecured: real("profit_secured").notNull(),
  tpLevel: integer("tp_level"),
  pipsMoved: real("pips_moved"),
  details: jsonb("details").$type<{
    symbol: string;
    entryPrice: number;
    exitPrice: number;
    lotSize: number;
    originalSL: number;
    newSL: number;
  }>(),
});

// Signal bugs - tracking signals that violated rules
export const signalBugs = pgTable("signal_bugs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  signalId: varchar("signal_id").references(() => signals.id),
  positionId: varchar("position_id").references(() => positions.id),
  bugType: text("bug_type").notNull(), // 'early_close', 'failed_activation', 'rule_violation', 'wrong_direction'
  reason: text("reason").notNull(),
  expectedBehavior: text("expected_behavior"),
  actualBehavior: text("actual_behavior"),
  priceAtEvent: real("price_at_event"),
  detectedAt: timestamp("detected_at").notNull().defaultNow(),
  severity: text("severity").default('medium'), // 'low', 'medium', 'high', 'critical'
  resolved: boolean("resolved").default(false),
});

// Trading settings and risk parameters
export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tpDistribution: jsonb("tp_distribution").$type<number[]>().default([90, 10]),
  positionSecurityMode: text("position_security_mode").default('after_tp_hit'),
  securityPipThreshold: real("security_pip_threshold").default(20),
  securityTpLevel: integer("security_tp_level").default(1),
  maxLotSize: real("max_lot_size").default(1.0),
  maxConcurrentPositions: integer("max_concurrent_positions").default(5),
  symbolWhitelist: jsonb("symbol_whitelist").$type<string[]>().default([]),
  symbolBlacklist: jsonb("symbol_blacklist").$type<string[]>().default([]),
  tradingEnabled: boolean("trading_enabled").default(true),
  autoApproveSignals: boolean("auto_approve_signals").default(false),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Risk metrics and portfolio analysis
export const riskMetrics = pgTable("risk_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  totalExposure: real("total_exposure").notNull(),
  exposureBySymbol: jsonb("exposure_by_symbol").$type<Record<string, number>>(),
  maxDrawdown: real("max_drawdown").default(0),
  currentDrawdown: real("current_drawdown").default(0),
  winRate: real("win_rate").default(0),
  profitFactor: real("profit_factor").default(0),
  averageWin: real("average_win").default(0),
  averageLoss: real("average_loss").default(0),
  totalTrades: integer("total_trades").default(0),
  winningTrades: integer("winning_trades").default(0),
  losingTrades: integer("losing_trades").default(0),
});

// Alerts and notifications
export const alerts = pgTable("alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // 'trade', 'profit_threshold', 'loss_threshold', 'security', 'system'
  message: text("message").notNull(),
  severity: text("severity").default('info'), // 'info', 'warning', 'error', 'critical'
  createdAt: timestamp("created_at").notNull().defaultNow(),
  acknowledged: boolean("acknowledged").default(false),
  acknowledgedAt: timestamp("acknowledged_at"),
  metadata: jsonb("metadata"),
});

// MT5 connection status and health
export const mt5Status = pgTable("mt5_status", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  isConnected: boolean("is_connected").default(false),
  accountBalance: real("account_balance").default(0),
  accountEquity: real("account_equity").default(0),
  accountMargin: real("account_margin").default(0),
  accountFreeMargin: real("account_free_margin").default(0),
  accountProfit: real("account_profit").default(0),
  lastUpdate: timestamp("last_update").notNull().defaultNow(),
  connectionError: text("connection_error"),
});

// Relations
export const tradesRelations = relations(trades, ({ many }) => ({
  positions: many(positions),
}));

export const positionsRelations = relations(positions, ({ one }) => ({
  trade: one(trades, {
    fields: [positions.tradeId],
    references: [trades.id],
  }),
}));

export const signalsRelations = relations(signals, ({ many }) => ({
  securedSignals: many(securedSignals),
  signalBugs: many(signalBugs),
}));

export const securedSignalsRelations = relations(securedSignals, ({ one }) => ({
  signal: one(signals, {
    fields: [securedSignals.signalId],
    references: [signals.id],
  }),
  position: one(positions, {
    fields: [securedSignals.positionId],
    references: [positions.id],
  }),
  trade: one(trades, {
    fields: [securedSignals.tradeId],
    references: [trades.id],
  }),
}));

export const signalBugsRelations = relations(signalBugs, ({ one }) => ({
  signal: one(signals, {
    fields: [signalBugs.signalId],
    references: [signals.id],
  }),
  position: one(positions, {
    fields: [signalBugs.positionId],
    references: [positions.id],
  }),
}));

// Insert schemas
export const insertTradeSchema = createInsertSchema(trades).omit({ id: true, openTime: true });
export const insertPositionSchema = createInsertSchema(positions).omit({ id: true, openTime: true });
export const insertSignalSchema = createInsertSchema(signals).omit({ id: true, receivedAt: true });
export const insertSecuredSignalSchema = createInsertSchema(securedSignals).omit({ id: true, securedAt: true });
export const insertSignalBugSchema = createInsertSchema(signalBugs).omit({ id: true, detectedAt: true });
export const insertSettingsSchema = createInsertSchema(settings).omit({ id: true, updatedAt: true });
export const insertRiskMetricsSchema = createInsertSchema(riskMetrics).omit({ id: true, timestamp: true });
export const insertAlertSchema = createInsertSchema(alerts).omit({ id: true, createdAt: true });
export const insertMt5StatusSchema = createInsertSchema(mt5Status).omit({ id: true, lastUpdate: true });

// Types
export type InsertTrade = z.infer<typeof insertTradeSchema>;
export type Trade = typeof trades.$inferSelect;
export type InsertPosition = z.infer<typeof insertPositionSchema>;
export type Position = typeof positions.$inferSelect;
export type InsertSignal = z.infer<typeof insertSignalSchema>;
export type Signal = typeof signals.$inferSelect;
export type InsertSecuredSignal = z.infer<typeof insertSecuredSignalSchema>;
export type SecuredSignal = typeof securedSignals.$inferSelect;
export type InsertSignalBug = z.infer<typeof insertSignalBugSchema>;
export type SignalBug = typeof signalBugs.$inferSelect;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settings.$inferSelect;
export type InsertRiskMetrics = z.infer<typeof insertRiskMetricsSchema>;
export type RiskMetrics = typeof riskMetrics.$inferSelect;
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Alert = typeof alerts.$inferSelect;
export type InsertMt5Status = z.infer<typeof insertMt5StatusSchema>;
export type Mt5Status = typeof mt5Status.$inferSelect;
