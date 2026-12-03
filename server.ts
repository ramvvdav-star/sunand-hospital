import express from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { createApiApp } from './src/server/app.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const app = createApiApp();

async function configureApp() {
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }
}

if (!process.env.VERCEL) {
  configureApp()
    .then(() => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Sunand Hospital server running at http://0.0.0.0:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start Sunand Hospital server:', err);
      process.exit(1);
    });
}

export default app;
