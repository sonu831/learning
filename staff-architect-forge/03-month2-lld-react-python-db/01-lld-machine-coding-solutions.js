/**
 * Version: v2027.1.8 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread
 * Tags: #2027-Plan #M2-Feb2027 #R2-MachineCoding #LLD #Flipkart #Atlassian #Swiggy
 * 04 — India & Global Round 2: Machine Coding / Low-Level Design (LLD) Solutions
 * Run: node staff-architect-forge/coding/04-lld-machine-coding-solutions.js
 *
 * Covers:
 *   1. Splitwise Expense Splitter + Minimum-Transfers Debt Simplification (Flipkart/Swiggy)
 *   2. Pluggable Multi-Tenant Notification Dispatcher with Strategy + Fallback (Atlassian/Swiggy)
 *   3. In-Memory Pub/Sub Broker with Partitions, Consumer Groups & DLQ (Kafka/RabbitMQ LLD)
 *   4. Concurrency-Safe Flash Sale Inventory Reservation with TTL Expiry (Flipkart/Razorpay)
 */

const assert = require('assert');

// ===========================================================================
// 1. Splitwise Expense Sharing + Debt Simplification (Integer Cents = No Float Bugs)
// ===========================================================================
class SplitwiseEngine {
  constructor() {
    // balances[u1][u2] > 0 means u1 is owed by u2
    this.net = new Map();
  }

  _addNet(user, deltaCents) {
    this.net.set(user, (this.net.get(user) || 0) + deltaCents);
  }

  addExpense({ paidBy, amountCents, splitType, participants, shares = [] }) {
    if (amountCents <= 0 || participants.length === 0) {
      throw new Error('Invalid expense input');
    }

    const owed = new Array(participants.length).fill(0);
    if (splitType === 'EQUAL') {
      const base = Math.floor(amountCents / participants.length);
      let rem = amountCents - base * participants.length;
      for (let i = 0; i < participants.length; i++) {
        owed[i] = base + (rem-- > 0 ? 1 : 0);
      }
    } else if (splitType === 'EXACT') {
      const total = shares.reduce((a, b) => a + b, 0);
      if (total !== amountCents) throw new Error('Exact shares must equal amountCents');
      shares.forEach((s, i) => { owed[i] = s; });
    } else if (splitType === 'PERCENT') {
      const pctSum = shares.reduce((a, b) => a + b, 0);
      if (pctSum !== 100) throw new Error('Percent shares must sum to 100');
      let allocated = 0;
      for (let i = 0; i < participants.length; i++) {
        owed[i] = i === participants.length - 1
          ? amountCents - allocated
          : Math.floor((amountCents * shares[i]) / 100);
        allocated += owed[i];
      }
    } else {
      throw new Error(`Unsupported splitType: ${splitType}`);
    }

    this._addNet(paidBy, amountCents);
    participants.forEach((user, idx) => this._addNet(user, -owed[idx]));
  }

  // Greedy min-cash-flow settlement: pairs largest creditor with largest debtor
  simplifyDebts() {
    const creditors = [];
    const debtors = [];
    for (const [user, bal] of this.net.entries()) {
      if (bal > 0) creditors.push({ user, amt: bal });
      else if (bal < 0) debtors.push({ user, amt: -bal });
    }
    creditors.sort((a, b) => b.amt - a.amt);
    debtors.sort((a, b) => b.amt - a.amt);

    const transfers = [];
    let i = 0;
    let j = 0;
    while (i < debtors.length && j < creditors.length) {
      const settle = Math.min(debtors[i].amt, creditors[j].amt);
      transfers.push({ from: debtors[i].user, to: creditors[j].user, amountCents: settle });
      debtors[i].amt -= settle;
      creditors[j].amt -= settle;
      if (debtors[i].amt === 0) i++;
      if (creditors[j].amt === 0) j++;
    }
    return transfers;
  }
}

// ===========================================================================
// 2. Pluggable Multi-Tenant Notification Dispatcher (Strategy + Fallback + Dedup)
// ===========================================================================
class NotificationService {
  constructor() {
    this.providers = new Map();
    this.sentIds = new Set(); // idempotency store
  }

  registerProvider(channel, providerFn) {
    this.providers.set(channel, providerFn);
  }

  async send({ idempotencyKey, tenantId, recipient, message, channels }) {
    if (this.sentIds.has(idempotencyKey)) {
      return { status: 'DEDUPED', channel: null };
    }
    const errors = [];
    for (const channel of channels) {
      const provider = this.providers.get(channel);
      if (!provider) {
        errors.push(`${channel}: unregistered`);
        continue;
      }
      try {
        await provider({ tenantId, recipient, message });
        this.sentIds.add(idempotencyKey);
        return { status: 'SENT', channel };
      } catch (err) {
        errors.push(`${channel}: ${err.message}`);
      }
    }
    throw new Error(`All channels failed: ${errors.join('; ')}`);
  }
}

// ===========================================================================
// 3. In-Memory Pub/Sub Broker with Topic Partitions, Retries & Dead-Letter Queue
// ===========================================================================
class MessageBroker {
  constructor({ maxRetries = 2 } = {}) {
    this.topics = new Map();
    this.dlq = [];
    this.maxRetries = maxRetries;
  }

  createTopic(name, partitions = 2) {
    this.topics.set(name, {
      partitions: Array.from({ length: partitions }, () => []),
      subscribers: [],
    });
  }

  subscribe(topic, handler) {
    const t = this.topics.get(topic);
    if (!t) throw new Error(`Unknown topic ${topic}`);
    t.subscribers.push(handler);
  }

  _hashKey(key) {
    let h = 0;
    for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return h;
  }

  async publish(topic, key, payload) {
    const t = this.topics.get(topic);
    if (!t) throw new Error(`Unknown topic ${topic}`);
    const partitionIdx = this._hashKey(key) % t.partitions.length;
    const msg = { id: `${topic}-${partitionIdx}-${t.partitions[partitionIdx].length}`, key, payload, partitionIdx };
    t.partitions[partitionIdx].push(msg);

    for (const handler of t.subscribers) {
      let attempt = 0;
      let delivered = false;
      while (attempt <= this.maxRetries && !delivered) {
        try {
          await handler(msg);
          delivered = true;
        } catch (err) {
          attempt++;
          if (attempt > this.maxRetries) {
            this.dlq.push({ msg, error: err.message });
          }
        }
      }
    }
    return msg;
  }
}

// ===========================================================================
// 4. Flash Sale Inventory Reservation with TTL Expiry (No Overselling)
// ===========================================================================
class InventoryService {
  constructor(nowFn = () => Date.now()) {
    this.nowFn = nowFn;
    this.stock = new Map();        // sku -> availableQty
    this.reservations = new Map(); // resId -> { sku, qty, expiresAt, confirmed }
  }

  addStock(sku, qty) {
    this.stock.set(sku, (this.stock.get(sku) || 0) + qty);
  }

  _reapExpired() {
    const now = this.nowFn();
    for (const [resId, res] of this.reservations.entries()) {
      if (!res.confirmed && res.expiresAt <= now) {
        this.stock.set(res.sku, (this.stock.get(res.sku) || 0) + res.qty);
        this.reservations.delete(resId);
      }
    }
  }

  reserve(resId, sku, qty, ttlMs = 5000) {
    this._reapExpired();
    if (this.reservations.has(resId)) return this.reservations.get(resId); // idempotent
    const avail = this.stock.get(sku) || 0;
    if (avail < qty) throw new Error('Insufficient stock');
    this.stock.set(sku, avail - qty);
    const rec = { sku, qty, expiresAt: this.nowFn() + ttlMs, confirmed: false };
    this.reservations.set(resId, rec);
    return rec;
  }

  confirm(resId) {
    this._reapExpired();
    const rec = this.reservations.get(resId);
    if (!rec) throw new Error('Reservation expired or missing');
    rec.confirmed = true;
    return rec;
  }
}

// ===========================================================================
// Self-Tests
// ===========================================================================
async function runTests() {
  // 1. Splitwise
  const sw = new SplitwiseEngine();
  sw.addExpense({ paidBy: 'Alice', amountCents: 3000, splitType: 'EQUAL', participants: ['Alice', 'Bob', 'Carol'] });
  sw.addExpense({ paidBy: 'Bob', amountCents: 1000, splitType: 'EXACT', participants: ['Alice', 'Bob'], shares: [1000, 0] });
  // Net: Alice = +3000 - 1000 - 1000 = +1000, Bob = -1000 + 1000 = 0, Carol = -1000
  assert.deepStrictEqual(sw.simplifyDebts(), [{ from: 'Carol', to: 'Alice', amountCents: 1000 }]);

  // 2. NotificationService (fallback + idempotency)
  const ns = new NotificationService();
  ns.registerProvider('email', async () => { throw new Error('SMTP 503'); });
  ns.registerProvider('sms', async () => 'ok');
  const r1 = await ns.send({ idempotencyKey: 'msg-1', tenantId: 't1', recipient: '+91', message: 'OTP', channels: ['email', 'sms'] });
  assert.deepStrictEqual(r1, { status: 'SENT', channel: 'sms' });
  const r2 = await ns.send({ idempotencyKey: 'msg-1', tenantId: 't1', recipient: '+91', message: 'OTP', channels: ['email', 'sms'] });
  assert.strictEqual(r2.status, 'DEDUPED');

  // 3. MessageBroker + DLQ
  const broker = new MessageBroker({ maxRetries: 1 });
  broker.createTopic('orders', 4);
  const ok = [];
  broker.subscribe('orders', async (msg) => {
    if (msg.payload.fail) throw new Error('poison');
    ok.push(msg.key);
  });
  await broker.publish('orders', 'acct-1', { fail: false });
  await broker.publish('orders', 'acct-2', { fail: true });
  assert.deepStrictEqual(ok, ['acct-1']);
  assert.strictEqual(broker.dlq.length, 1);

  // 4. Flash Sale Inventory TTL
  let clock = 0;
  const inv = new InventoryService(() => clock);
  inv.addStock('iphone', 2);
  inv.reserve('r1', 'iphone', 2, 100);
  assert.throws(() => inv.reserve('r2', 'iphone', 1, 100), /Insufficient stock/);
  clock = 150; // r1 expires -> stock returns
  inv.reserve('r2', 'iphone', 1, 100);
  inv.confirm('r2');
  assert.strictEqual(inv.stock.get('iphone'), 1);

  console.log('All 4 LLD / Machine Coding test suites passed.');
}

runTests().catch((e) => {
  console.error(e);
  process.exit(1);
});
