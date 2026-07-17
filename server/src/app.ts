import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { corsOrigins } from './config/env';
import { requestLogger } from './middleware/requestLogger';
import { generalLimiter } from './middleware/rateLimiters';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { apiRouter } from './routes';

export function createApp(): express.Express {
  const app = express();

  app.disable('x-powered-by');
  // Behind a reverse proxy (e.g. Render) the client IP arrives in
  // X-Forwarded-For; trust exactly one hop so rate limiting works.
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin: corsOrigins,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      // Required so the browser sends the HTTP-only auth cookie.
      credentials: true,
    }),
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '50kb' }));
  app.use(requestLogger);

  app.use('/api', generalLimiter, apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
