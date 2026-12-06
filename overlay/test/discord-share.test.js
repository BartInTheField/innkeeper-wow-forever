const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { newShots, postShot, isWebhookUrl } = require('../discord-share');

test('only PNG screenshots the folder did not hold before are shared; the player\'s own JPG screenshots are not', () => {
  const seen = new Set(['WoWScrnShot_120526_090805.png']);
  const names = ['WoWScrnShot_120526_090805.png', 'WoWScrnShot_120626_101500.png', 'WoWScrnShot_120626_101501.jpg', 'notes.txt'];
  assert.deepEqual(newShots(names, seen), ['WoWScrnShot_120626_101500.png']);
});

test('only a Discord webhook address is accepted, so the screenshot never goes anywhere else', () => {
  assert.ok(isWebhookUrl('https://discord.com/api/webhooks/123/abc-DEF_9'));
  assert.ok(isWebhookUrl('https://discordapp.com/api/webhooks/123/abc'));
  assert.ok(!isWebhookUrl('http://discord.com/api/webhooks/123/abc'), 'plain http would send the secret unencrypted');
  assert.ok(!isWebhookUrl('https://example.com/api/webhooks/123/abc'));
  assert.ok(!isWebhookUrl(undefined));
});

test('a shared screenshot arrives at the webhook as an attached PNG file, sent as the Innkeeper user', async () => {
  const received = await new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        res.writeHead(200, { 'content-type': 'application/json' }).end('{}');
        server.close();
        resolve({ type: req.headers['content-type'], body: Buffer.concat(chunks).toString('latin1') });
      });
    });
    server.listen(0, '127.0.0.1', async () => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'innkeeper-'));
      const file = path.join(dir, 'WoWScrnShot_120626_101500.png');
      fs.writeFileSync(file, Buffer.from('\x89PNG fake image', 'latin1'));
      const url = `http://127.0.0.1:${server.address().port}/api/webhooks/1/x`;
      try {
        assert.equal(await postShot(url, file), true);
      } catch (err) {
        reject(err);
      }
    });
  });
  assert.match(received.type, /^multipart\/form-data/);
  assert.match(received.body, /filename="WoWScrnShot_120626_101500\.png"/);
  assert.match(received.body, /Content-Type: image\/png/i);
  assert.match(received.body, /\x89PNG fake image/);
  assert.match(received.body, /"username":"Innkeeper"/);
});

test('a prepared screenshot is sent with its message, so the Discord post shows the event text above the picture', async () => {
  const body = await new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        res.writeHead(204).end();
        server.close();
        resolve(Buffer.concat(chunks).toString('latin1'));
      });
    });
    server.listen(0, '127.0.0.1', async () => {
      const prepare = () => ({
        buffer: Buffer.from('JPEGDATA'),
        name: 'shot.jpg',
        type: 'image/jpeg',
        message: { username: 'Innkeeper', embeds: [{ title: 'RIP Temp.' }] },
      });
      try {
        assert.equal(await postShot(`http://127.0.0.1:${server.address().port}/x`, 'unused.png', prepare), true);
      } catch (err) {
        server.close(); // an open server would keep the test run waiting
        reject(err);
      }
    });
  });
  assert.match(body, /"title":"RIP Temp\."/);
  assert.match(body, /filename="shot\.jpg"/);
  assert.match(body, /Content-Type: image\/jpeg/i);
  assert.match(body, /JPEGDATA/);
});

test('a screenshot the share choices leave out is not sent, and counts as handled', async () => {
  let called = false;
  const server = http.createServer((req, res) => {
    called = true;
    res.writeHead(204).end();
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    assert.equal(await postShot(`http://127.0.0.1:${server.address().port}/x`, 'unused.png', () => null), true);
    assert.equal(called, false);
  } finally {
    server.close();
  }
});

test('a screenshot prepared with its own address goes there and not to the main address, for a channel per event', async () => {
  let hit = 0;
  const server = http.createServer((req, res) => {
    hit++;
    req.resume();
    req.on('end', () => res.writeHead(204).end());
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const own = `http://127.0.0.1:${server.address().port}/deaths`;
    const prepare = () => ({ buffer: Buffer.from('J'), name: 'a.jpg', type: 'image/jpeg', message: { username: 'Innkeeper' }, webhook: own });
    assert.equal(await postShot('http://127.0.0.1:1/main-is-not-used', 'unused.png', prepare), true);
    assert.equal(hit, 1);
  } finally {
    server.close();
  }
});
