export default () => ({
  port: parseInt(process.env.PORT || '4000', 10),
  database: {
    url: process.env.DATABASE_URL || 'postgres://localhost:5432/mychesscoach',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
  },
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID || '',
  },
  stockfish: {
    path: process.env.STOCKFISH_PATH || 'stockfish',
    maxInstances: parseInt(process.env.STOCKFISH_MAX_INSTANCES || '4', 10),
  },
});
