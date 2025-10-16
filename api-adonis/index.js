import http from 'node:http';
import { parse } from 'node:url';
import { StringDecoder } from 'node:string_decoder';
import jwt from 'jsonwebtoken';
import jwksRsa from 'jwks-rsa';

// --- Minimal env helpers ---
const env = (k, d) => process.env[k] ?? d;
const TENANT_ID = env('TENANT_ID');
const API_AUDIENCE_1 = env('API_AUDIENCE_1');
const API_AUDIENCE_2 = env('API_AUDIENCE_2');
const CORS_ORIGINS = (env('CORS_ORIGINS','http://localhost:4200')).split(',').map(s=>s.trim());

if (!TENANT_ID || !API_AUDIENCE_1 || !API_AUDIENCE_2) {
  console.error('[BOOT] Missing envs TENANT_ID/API_AUDIENCE_1/API_AUDIENCE_2');
  process.exit(1);
}

const audiences = [API_AUDIENCE_1, API_AUDIENCE_2];
const issuer = `https://login.microsoftonline.com/${TENANT_ID}/v2.0`;

const jwksClient = jwksRsa({
  jwksUri: `https://login.microsoftonline.com/${TENANT_ID}/discovery/v2.0/keys`,
  cache: true,
  cacheMaxEntries: 5,
  cacheMaxAge: 10 * 60 * 1000,
  rateLimit: true,
  jwksRequestsPerMinute: 10,
});

function getKey(header, cb) {
  if (!header.kid) return cb(new Error('No KID in token'));
  jwksClient.getSigningKey(header.kid, (err, key) => {
    if (err) return cb(err);
    const signingKey = key?.getPublicKey();
    cb(null, signingKey);
  });
}

function corsHeaders(origin) {
  const allow = !origin || CORS_ORIGINS.includes(origin);
  return {
    'Access-Control-Allow-Origin': allow ? (origin || '*') : 'null',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization,Content-Type',
    'Access-Control-Allow-Credentials': 'false',
    'Content-Type': 'application/json; charset=utf-8',
  };
}

function ensureJwt(req, res) {
  return new Promise((resolve, reject) => {
    const authz = req.headers['authorization'] || '';
    const token = authz.startsWith('Bearer ') ? authz.slice(7) : null;
    if (!token) return reject({ status: 401, body: { error: 'invalid_token', message: 'Missing Bearer token' }});

    jwt.verify(token, getKey, { algorithms: ['RS256'], audience: audiences, issuer, clockTolerance: 30 }, (err, decoded) => {
      if (err) return reject({ status: 401, body: { error: 'invalid_token', message: err.message }});
      resolve(decoded);
    });
  });
}

function requireScopeOrRole(payload, { scopes = [], roles = [] }) {
  const scp = String(payload?.scp || '').split(' ').filter(Boolean);
  const rls = Array.isArray(payload?.roles) ? payload.roles : [];
  const hasScope = !scopes.length || scopes.some(s => scp.includes(s));
  const hasRole  = !roles.length  || roles.some(r => rls.includes(r));
  return hasScope || hasRole;
}

const app = http.createServer(async (req, res) => {
  const url = parse(req.url, true);
  const origin = req.headers['origin'] || '';
  const headers = corsHeaders(origin);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, headers);
    return res.end();
  }

  // Health
  if (req.method === 'GET' && url.pathname === '/healthz') {
    res.writeHead(200, { ...headers, 'Content-Type': 'text/plain' });
    return res.end('ok');
  }
  if (req.method === 'GET' && url.pathname === '/readyz') {
    res.writeHead(200, { ...headers, 'Content-Type': 'text/plain' });
    return res.end('ready');
  }

  // Protected route: /api/v1/kpis
  if (req.method === 'GET' && url.pathname === '/api/v1/kpis') {
    try {
      const payload = await ensureJwt(req, res);
      if (!requireScopeOrRole(payload, { scopes: ['api.read'], roles: ['Api.Read'] })) {
        res.writeHead(403, headers);
        return res.end(JSON.stringify({ error: 'insufficient_scope', required: { scopes: ['api.read'], roles: ['Api.Read'] } }));
      }
      const user = payload.name || payload.preferred_username || payload.oid || 'unknown';
      res.writeHead(200, headers);
      return res.end(JSON.stringify({ ok: true, user }));
    } catch (e):
      # noqa
      res.writeHead(e.get('status', 401) if isinstance(e, dict) else 401, headers)
      return res.end(json.dumps(e.get('body', {'error':'invalid_token'})) if isinstance(e, dict) else json.dumps({'error':'invalid_token'}))
  }

  // 404
  res.writeHead(404, headers);
  res.end(JSON.stringify({ error: 'not_found', path: url.pathname }));
});

export default app;
