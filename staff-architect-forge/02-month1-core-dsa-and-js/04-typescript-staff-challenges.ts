/**
 * Version: v2027.1.0 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread
 * Tags: #2027-Plan #M1-Jan2027 #R1-Screen #TypeScript #EPAM #Staff
 * 09 — TypeScript Staff-Level Challenges (Runnable natively on Node 26+)
 * Run: node staff-architect-forge/coding/09-typescript-staff-challenges.ts
 *
 * Covers 2026 Senior/Staff TS interview traps:
 *   1. DeepReadonly<T> recursive mapped type
 *   2. Template-literal typed EventBus (strict event -> payload coupling)
 *   3. Discriminated Union Result<T, E> + exhaustive assertNever
 *   4. Runtime boundary validator (Zod-style guard without trusting `as`)
 */

const assert = require('node:assert');

// 1. DeepReadonly<T>
type Primitive = string | number | boolean | symbol | bigint | null | undefined;
type DeepReadonly<T> = T extends Primitive
  ? T
  : T extends Array<infer U>
  ? ReadonlyArray<DeepReadonly<U>>
  : { readonly [K in keyof T]: DeepReadonly<T[K]> };

interface AppConfig {
  tenantId: string;
  limits: { rpm: number; models: string[] };
}

const frozenConfig: DeepReadonly<AppConfig> = {
  tenantId: 'alkami-01',
  limits: { rpm: 120, models: ['claude-sonnet', 'gpt-4o-mini'] },
};

// 2. Template Literal Typed Event Map (MFE / Microservice Event Contracts)
type DomainEvents = {
  'user:login': { userId: string; tenantId: string };
  'rag:citation_miss': { traceId: string; query: string };
  'sdk:sandbox_ready': { envId: string; url: string };
};

class TypedEventBus<Events extends Record<string, unknown>> {
  private listeners = new Map<keyof Events, Set<(payload: never) => void>>();

  on<K extends keyof Events>(event: K, handler: (payload: Events[K]) => void): () => void {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(handler as (payload: never) => void);
    return () => this.listeners.get(event)?.delete(handler as (payload: never) => void);
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    for (const fn of this.listeners.get(event) ?? []) {
      (fn as (p: Events[K]) => void)(payload);
    }
  }
}

// 3. Discriminated Union Result<T, E> + Exhaustive assertNever
type Result<T, E = string> =
  | { ok: true; data: T }
  | { ok: false; error: E; retryable: boolean };

function assertNever(x: never): never {
  throw new Error(`Unhandled variant: ${JSON.stringify(x)}`);
}

function formatResult<T>(res: Result<T>): string {
  switch (res.ok) {
    case true:
      return `OK:${JSON.stringify(res.data)}`;
    case false:
      return `ERR:${res.error}:retry=${res.retryable}`;
    default:
      return assertNever(res);
  }
}

// 4. Runtime Boundary Type Guard (Never trust external JSON with `as`)
interface TenantRagRequest {
  tenantId: string;
  query: string;
  topK: number;
}

function isTenantRagRequest(input: unknown): input is TenantRagRequest {
  if (typeof input !== 'object' || input === null) return false;
  const rec = input as Record<string, unknown>;
  return (
    typeof rec.tenantId === 'string' &&
    rec.tenantId.length > 0 &&
    typeof rec.query === 'string' &&
    rec.query.trim().length > 0 &&
    typeof rec.topK === 'number' &&
    Number.isInteger(rec.topK) &&
    rec.topK >= 1 &&
    rec.topK <= 50
  );
}

// ---------------------------------------------------------------------------
// Self-Tests
// ---------------------------------------------------------------------------
assert.strictEqual(frozenConfig.limits.models[0], 'claude-sonnet');

const bus = new TypedEventBus<DomainEvents>();
const seen: string[] = [];
const unsub = bus.on('user:login', (p) => seen.push(`${p.tenantId}:${p.userId}`));
bus.emit('user:login', { userId: 'u-9', tenantId: 't-1' });
unsub();
bus.emit('user:login', { userId: 'u-10', tenantId: 't-1' });
assert.deepStrictEqual(seen, ['t-1:u-9']);

assert.strictEqual(formatResult({ ok: true, data: { count: 3 } }), 'OK:{"count":3}');
assert.strictEqual(formatResult({ ok: false, error: '429', retryable: true }), 'ERR:429:retry=true');

assert.strictEqual(isTenantRagRequest({ tenantId: 't1', query: 'logs?', topK: 5 }), true);
assert.strictEqual(isTenantRagRequest({ tenantId: '', query: 'logs?', topK: 5 }), false);
assert.strictEqual(isTenantRagRequest({ tenantId: 't1', query: 'logs?', topK: 500 }), false);

console.log('All 4 TypeScript Staff challenges passed.');
