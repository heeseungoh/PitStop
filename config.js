import 'dotenv/config';

const config = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,
  port: Number(process.env.DB_PORT) || 3306,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
};

if (!config.user || !config.password || !config.database) {
  console.warn(
    'Database credentials are not set. Copy .env.example to .env and fill in DB_USER, DB_PASSWORD and DB_NAME.'
  );
}

export default config;
