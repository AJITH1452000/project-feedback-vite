import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Dev-only middleware so multiple browsers (e.g. Edge + Chrome) hitting this
 * local Vite dev server share pending review workflows until the backend adds
 * real /api/v1/review-workflows endpoints.
 */
function devReviewWorkflowsPlugin() {
  let items = [];

  const readJson = (req) =>
    new Promise((resolve, reject) => {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
      });
      req.on('end', () => {
        try {
          resolve(body ? JSON.parse(body) : {});
        } catch (err) {
          reject(err);
        }
      });
      req.on('error', reject);
    });

  const sendJson = (res, status, data) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(data));
  };

  return {
    name: 'dev-review-workflows',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__dev/review-workflows', async (req, res) => {
        const url = new URL(req.url || '/', 'http://127.0.0.1');
        const id = url.pathname.replace(/^\/+/, '');

        try {
          if (req.method === 'GET') {
            return sendJson(res, 200, items);
          }

          if (req.method === 'POST') {
            const payload = await readJson(req);
            const now = new Date().toISOString();
            const item = {
              id: payload.id || `rw-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              status: 'employee_pending',
              employeeComment: '',
              rejectionNote: '',
              createdAt: now,
              updatedAt: now,
              ...payload,
            };
            items = [item, ...items];
            return sendJson(res, 201, item);
          }

          if (req.method === 'PATCH' && id) {
            const patch = await readJson(req);
            let updated = null;
            items = items.map((item) => {
              if (item.id !== id) return item;
              updated = { ...item, ...patch, updatedAt: new Date().toISOString() };
              return updated;
            });
            return updated ? sendJson(res, 200, updated) : sendJson(res, 404, { error: 'Not found' });
          }

          if (req.method === 'DELETE' && id) {
            items = items.filter((item) => item.id !== id);
            return sendJson(res, 200, { ok: true });
          }

          return sendJson(res, 405, { error: 'Method not allowed' });
        } catch (err) {
          return sendJson(res, 400, { error: err?.message || 'Invalid request' });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), devReviewWorkflowsPlugin()],
  server: {
    port: 5173,
    host: '127.0.0.1',
    proxy: {
      '/api': {
        target: 'http://203.88.119.83:8081',
        changeOrigin: true,
      },
    },
  },
  preview: { port: 4173, host: '127.0.0.1' },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('@mui/x-charts') || id.includes('d3-') || id.includes('@mui/x-internals'))
            return 'vendor-charts';
          if (id.includes('@mui') || id.includes('@emotion')) return 'vendor-mui';
          if (
            id.includes('react-router') ||
            id.includes('react-dom') ||
            id.includes('/react/') ||
            id.includes('scheduler')
          )
            return 'vendor-react';
          if (id.includes('lucide-react')) return 'vendor-icons';
          return undefined;
        },
      },
    },
  },
});
