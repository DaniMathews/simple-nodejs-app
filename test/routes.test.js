import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import express from 'express';
import routes from '../src/routes.js';

const app = express();
app.set('view engine', 'ejs');
app.set('views', fileURLToPath(new URL('../src/views', import.meta.url)));
app.use('/', routes);

let server;
let baseUrl;

before(async () => {
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve, reject) => {
        server.once('listening', resolve);
        server.once('error', reject);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    if (server) {
        await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    }
});

test('GET /health returns a healthy JSON response', async () => {
    const response = await fetch(`${baseUrl}/health`);

    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /^application\/json(?:;|$)/);
    assert.deepEqual(await response.json(), { status: 'healthy' });
});

test('GET / continues to render the homepage', async () => {
    const response = await fetch(`${baseUrl}/`);

    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /^text\/html(?:;|$)/);
    assert.match(await response.text(), /Add a Collaborator/);
});
