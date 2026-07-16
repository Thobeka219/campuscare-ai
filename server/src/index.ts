import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './lib/prisma';

const app = createApp();

const server = app.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(
    JSON.stringify({
      time: new Date().toISOString(),
      level: 'info',
      message: `CampusCare AI API listening on port ${env.PORT} (${env.NODE_ENV})`,
    }),
  );
});

async function shutdown(signal: string): Promise<void> {
  // eslint-disable-next-line no-console
  console.log(
    JSON.stringify({
      time: new Date().toISOString(),
      level: 'info',
      message: `${signal} received — shutting down gracefully`,
    }),
  );
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  // Force exit if connections refuse to drain.
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
