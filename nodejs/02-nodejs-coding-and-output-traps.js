/**
 * Version: v2027.1.5 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread
 * Node.js Event Loop Traps, Backpressure Streams & Backend Patterns (Runnable)
 * Tags: #2027-Plan #M2-Feb2027 #R1-Screen #NodeJS
 * Run: node nodejs/02-nodejs-coding-and-output-traps.js
 */

const assert = require('assert');
const fs = require('fs');
const { Readable, Transform, Writable } = require('stream');
const { pipeline } = require('stream/promises');

// ---------------------------------------------------------------------------
// 1. Classic Node.js Event Loop Order (nextTick -> Promise -> setImmediate vs setTimeout in I/O)
// ---------------------------------------------------------------------------
function testEventLoopInIOCallback() {
  return new Promise((resolve) => {
    const order = [];
    // Inside an I/O callback (Poll phase), setImmediate ALWAYS runs before setTimeout(0)
    fs.readFile(__filename, () => {
      setTimeout(() => {
        order.push('timeout');
        assert.deepStrictEqual(order, ['sync', 'nextTick', 'promise', 'immediate', 'timeout']);
        resolve();
      }, 0);
      setImmediate(() => order.push('immediate'));
      Promise.resolve().then(() => order.push('promise'));
      process.nextTick(() => order.push('nextTick'));
      order.push('sync');
    });
  });
}

// ---------------------------------------------------------------------------
// 2. Backpressure-Safe Stream Pipeline (Transforms NDJSON without OOM)
// ---------------------------------------------------------------------------
async function testStreamBackpressurePipeline() {
  const input = Readable.from(['{"id":1}\n{"id":2', '}\n{"id":3}\n']);
  let carry = '';
  const parseNDJSON = new Transform({
    readableObjectMode: true,
    transform(chunk, _enc, cb) {
      carry += chunk.toString('utf8');
      const lines = carry.split('\n');
      carry = lines.pop() || '';
      for (const line of lines) {
        if (line.trim()) this.push(JSON.parse(line));
      }
      cb();
    },
    flush(cb) {
      if (carry.trim()) this.push(JSON.parse(carry));
      cb();
    },
  });

  const collected = [];
  const slowSink = new Writable({
    objectMode: true,
    write(obj, _enc, cb) {
      // Simulate slower async DB write -> pipeline handles backpressure automatically
      setTimeout(() => {
        collected.push(obj.id);
        cb();
      }, 5);
    },
  });

  await pipeline(input, parseNDJSON, slowSink);
  assert.deepStrictEqual(collected, [1, 2, 3]);
}

// ---------------------------------------------------------------------------
// 3. Express Async Error Wrapper + Graceful Shutdown Drainer
// ---------------------------------------------------------------------------
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

class GracefulShutdownManager {
  constructor() {
    this.isShuttingDown = false;
    this.inFlight = 0;
    this.onDrained = null;
  }

  middleware() {
    return (_req, res, next) => {
      if (this.isShuttingDown) {
        res.status = 503;
        res.body = 'Service shutting down';
        return;
      }
      this.inFlight++;
      const done = () => {
        this.inFlight--;
        if (this.isShuttingDown && this.inFlight === 0 && this.onDrained) {
          this.onDrained();
        }
      };
      res.onFinish = done;
      next();
    };
  }

  shutdown() {
    this.isShuttingDown = true;
    if (this.inFlight === 0) return Promise.resolve();
    return new Promise((resolve) => {
      this.onDrained = resolve;
    });
  }
}

// ---------------------------------------------------------------------------
// Self-Tests
// ---------------------------------------------------------------------------
async function runTests() {
  await testEventLoopInIOCallback();
  await testStreamBackpressurePipeline();

  // Express asyncHandler test
  let capturedErr = null;
  const route = asyncHandler(async () => {
    throw new Error('DB timeout');
  });
  await route({}, {}, (err) => { capturedErr = err; });
  assert.strictEqual(capturedErr.message, 'DB timeout');

  // GracefulShutdownManager test
  const mgr = new GracefulShutdownManager();
  const mw = mgr.middleware();
  const res1 = {};
  mw({}, res1, () => {});
  assert.strictEqual(mgr.inFlight, 1);

  let drained = false;
  const drainPromise = mgr.shutdown().then(() => { drained = true; });
  const rejectedRes = {};
  mw({}, rejectedRes, () => {});
  assert.strictEqual(rejectedRes.status, 503);
  assert.strictEqual(drained, false);

  res1.onFinish();
  await drainPromise;
  assert.strictEqual(drained, true);

  console.log('All 4 Node.js internals & backend coding suites passed.');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
