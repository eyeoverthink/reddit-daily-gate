import { createServer, getServerPort, context, reddit } from '@devvit/web/server';

async function createDailyGatePost() {
  const subredditName = context.subredditName;
  if (!subredditName) {
    throw new Error('subredditName is required in Devvit context');
  }
  const today = new Date().toISOString().slice(0, 10);
  return reddit.submitCustomPost({
    subredditName,
    title: `Daily Gate: 5x5 Circuit Defusal (${today})`,
  });
}

function sendJson(res, statusCode, body) {
  const payload = JSON.stringify(body);
  res.writeHead(statusCode, {
    'content-type': 'application/json',
    'content-length': Buffer.byteLength(payload),
  });
  res.end(payload);
}

const server = createServer(async (req, res) => {
  try {
    const url = (req.url || '/').split('?')[0];

    if (url === '/internal/menu/post-create' && req.method === 'POST') {
      const post = await createDailyGatePost();
      return sendJson(res, 200, { navigateTo: post.url });
    }

    if ((url === '/internal/triggers/on-app-install' || url === '/internal/triggers/on-app-upgrade') && req.method === 'POST') {
      const post = await createDailyGatePost();
      return sendJson(res, 200, { status: 'ok', postId: post.id, url: post.url });
    }

    return sendJson(res, 200, { ok: true, app: 'ioverthk-daily-gate' });
  } catch (err) {
    console.error('Daily Gate server error:', err);
    return sendJson(res, 500, { status: 'error', message: err instanceof Error ? err.message : String(err) });
  }
});

const port = getServerPort();
server.listen(port);
