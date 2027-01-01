import { app } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env } from './config/env.js';

async function startServer(): Promise<void> {
  try {
    // Do not report the server as ready until MongoDB connects successfully
    await connectDatabase();

    const server = app.listen(env.PORT, () => {
      console.log(
        `BriefReady backend ready in ${env.NODE_ENV} mode at http://localhost:${env.PORT}`
      );
      console.log(`Health check: http://localhost:${env.PORT}/api/health`);
    });

    const shutdown = (signal: string): void => {
      console.log(`\nReceived ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        try {
          await disconnectDatabase();
        } catch (err) {
          console.error(
            'Error disconnecting from MongoDB:',
            err instanceof Error ? err.message : 'Unknown error'
          );
        } finally {
          process.exit(0);
        }
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error(
      'Server failed to start:',
      err instanceof Error ? err.message : 'Unknown startup error'
    );
    process.exit(1);
  }
}

void startServer();
