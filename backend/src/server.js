import { createApp } from './app.js';
import { createDatabase } from './config/database.js';

const port = Number(process.env.PORT) || 3000;
const db = createDatabase();
const server = createApp(db).listen(port, (error) => {
  if (error) throw error;
  console.log(`Task Manager API running on http://localhost:${port}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
  server.closeAllConnections();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
