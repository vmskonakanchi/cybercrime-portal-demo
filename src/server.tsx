import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import app from './app.js';
import { getEnv } from './lib/env.js';

const serverApp = new Hono();

serverApp.use('/css/*', serveStatic({ root: './static' }));
serverApp.use('/js/*', serveStatic({ root: './static' }));
serverApp.use('/assets/*', serveStatic({ root: './static' }));
serverApp.route('/', app);

const { port } = getEnv();

serve(
  {
    fetch: serverApp.fetch,
    port,
    hostname: '0.0.0.0',
  },
  (info) => {
    console.log(`Voice Cyber Complaints listening on http://0.0.0.0:${info.port}`);
  }
);
