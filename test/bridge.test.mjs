import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import http from 'node:http';
import test from 'node:test';

function runBridge(args, { input, env } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['./bin/cli.mjs', ...args], {
      env: { ...process.env, ...env },
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('error', reject);
    child.on('close', (code) => resolve({ code, stdout, stderr }));
    child.stdin.end(input ?? '');
  });
}

async function withMockEndpoint(handler, fn) {
  const server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    return await fn(`http://127.0.0.1:${port}/api/mcp`);
  } finally {
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
}

test('--version prints 1.1.0', () => {
  const out = execFileSync(process.execPath, ['./bin/cli.mjs', '--version'], {
    encoding: 'utf8',
  }).trim();
  assert.equal(out, '1.1.0');
});

test('forwards key-free read-only requests without Authorization when OPENVIDEO_API_KEY is unset', async () => {
  const seen = [];
  await withMockEndpoint(
    (req, res) => {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
      });
      req.on('end', () => {
        const parsed = JSON.parse(body);
        seen.push({ auth: req.headers.authorization ?? null, method: parsed.method });
        res.writeHead(200, { 'Content-Type': 'text/event-stream' });
        res.end(
          `event: message\ndata: ${JSON.stringify({
            jsonrpc: '2.0',
            id: parsed.id,
            result: { tools: [] },
          })}\n\n`
        );
      });
    },
    async (url) => {
      const res = await runBridge([], {
        input: `${JSON.stringify({ jsonrpc: '2.0', id: 7, method: 'tools/list' })}\n`,
        env: { OPENVIDEO_API_KEY: '', OPENVIDEO_MCP_URL: url },
      });
      assert.equal(res.code, 0, res.stderr);
      const parsed = JSON.parse(res.stdout.trim());
      assert.equal(parsed.id, 7);
      assert.deepEqual(parsed.result, { tools: [] });
    }
  );
  assert.deepEqual(seen, [{ auth: null, method: 'tools/list' }]);
});

test('sends Authorization header when OPENVIDEO_API_KEY is set', async () => {
  let seenAuth = null;
  await withMockEndpoint(
    (req, res) => {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
      });
      req.on('end', () => {
        seenAuth = req.headers.authorization ?? null;
        const parsed = JSON.parse(body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ jsonrpc: '2.0', id: parsed.id, result: { ok: true } }));
      });
    },
    async (url) => {
      const res = await runBridge([], {
        input: `${JSON.stringify({
          jsonrpc: '2.0',
          id: 8,
          method: 'tools/call',
          params: { name: 'get_user_balance', arguments: {} },
        })}\n`,
        env: { OPENVIDEO_API_KEY: 'sk_test_key', OPENVIDEO_MCP_URL: url },
      });
      assert.equal(res.code, 0, res.stderr);
      assert.deepEqual(JSON.parse(res.stdout.trim()).result, { ok: true });
    }
  );
  assert.equal(seenAuth, 'Bearer sk_test_key');
});

test('relays tool-level authentication_required errors from key-protected tools', async () => {
  await withMockEndpoint(
    (req, res) => {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
      });
      req.on('end', () => {
        const parsed = JSON.parse(body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            jsonrpc: '2.0',
            id: parsed.id,
            result: {
              isError: true,
              content: [{ type: 'text', text: '{"error":"authentication_required"}' }],
            },
          })
        );
      });
    },
    async (url) => {
      const res = await runBridge([], {
        input: `${JSON.stringify({
          jsonrpc: '2.0',
          id: 9,
          method: 'tools/call',
          params: { name: 'generate_video', arguments: { prompt: 'test' } },
        })}\n`,
        env: { OPENVIDEO_API_KEY: '', OPENVIDEO_MCP_URL: url },
      });
      assert.equal(res.code, 0, res.stderr);
      const parsed = JSON.parse(res.stdout.trim());
      assert.equal(parsed.id, 9);
      assert.equal(parsed.result.isError, true);
    }
  );
});
