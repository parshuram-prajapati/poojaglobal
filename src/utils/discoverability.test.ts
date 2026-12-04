import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('public/llms.txt follows llmstxt.org conventions, includes all 18 sitemap routes, and excludes /admin', () => {
  const llmsPath = path.resolve(process.cwd(), 'public/llms.txt');
  const sitemapPath = path.resolve(process.cwd(), 'public/sitemap.xml');

  assert.ok(fs.existsSync(llmsPath), 'public/llms.txt must exist');
  const llms = fs.readFileSync(llmsPath, 'utf8');
  const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');

  assert.ok(llms.startsWith('# Pooja Global\n'), 'llms.txt must start with H1 "# Pooja Global"');
  assert.ok(llms.includes('\n> '), 'llms.txt must include a concise Markdown blockquote summary');
  assert.ok(llms.includes('## Core Pages'), 'llms.txt must organize links into logical sections');
  assert.ok(!llms.includes('/admin'), 'llms.txt must exclude /admin and private routes');
  assert.ok(!llms.includes('<!doctype html'), 'llms.txt must not contain HTML');

  const sitemapLocs = Array.from(sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
  assert.equal(sitemapLocs.length, 18, 'Expected 18 canonical routes in sitemap.xml');

  const mdLinks = Array.from(llms.matchAll(/\[[^\]]+\]\((https:\/\/poojaglobal\.in[^)]*)\)/g)).map(
    (m) => m[1]
  );
  assert.equal(mdLinks.length, 18, 'llms.txt must link to all 18 public routes without duplicates');
  assert.equal(new Set(mdLinks).size, 18, 'llms.txt must not contain duplicate route links');

  for (const loc of sitemapLocs) {
    assert.ok(mdLinks.includes(loc), `llms.txt is missing route: ${loc}`);
  }
});

test('public/.well-known/ard.json is valid JSON and strictly conforms to ARD schemas', () => {
  const ardPath = path.resolve(process.cwd(), 'public/.well-known/ard.json');
  assert.ok(fs.existsSync(ardPath), 'public/.well-known/ard.json must exist');

  const raw = fs.readFileSync(ardPath, 'utf8');
  const parsed = JSON.parse(raw) as {
    specVersion?: unknown;
    host?: Record<string, unknown>;
    entries?: unknown[];
    [key: string]: unknown;
  };

  const allowedRootKeys = new Set(['specVersion', 'host', 'entries']);
  for (const key of Object.keys(parsed)) {
    assert.ok(allowedRootKeys.has(key), `Unexpected root key in ard.json: ${key}`);
  }

  assert.equal(parsed.specVersion, '1.0');
  assert.ok(parsed.host && typeof parsed.host === 'object', 'ard.json must define host metadata');

  const allowedHostKeys = new Set(['displayName', 'identifier', 'documentationUrl', 'logoUrl']);
  for (const key of Object.keys(parsed.host)) {
    assert.ok(allowedHostKeys.has(key), `Unexpected host key in ard.json: ${key}`);
  }
  assert.equal(parsed.host.displayName, 'Pooja Global');
  assert.equal(parsed.host.identifier, 'did:web:poojaglobal.in');
  assert.equal(parsed.host.documentationUrl, 'https://poojaglobal.in/');
  assert.equal(parsed.host.logoUrl, 'https://poojaglobal.in/logo.png');

  assert.ok(Array.isArray(parsed.entries), 'ard.json entries must be an array');
  assert.equal(parsed.entries.length, 0);
});

test('public/_headers defines explicit Content-Type headers for /llms.txt and /.well-known/ard.json', () => {
  const headersPath = path.resolve(process.cwd(), 'public/_headers');
  const headersContent = fs.readFileSync(headersPath, 'utf8');

  assert.match(headersContent, /\/llms\.txt\s+Content-Type:\s*text\/markdown;\s*charset=utf-8/);
  assert.match(
    headersContent,
    /\/\.well-known\/ard\.json\s+Content-Type:\s*application\/json;\s*charset=utf-8/
  );
});
