import { cleanEnv, str, port, url } from 'envalid';

export function validateEnv() {
  cleanEnv(process.env, {
    // Database
    DATABASE_URL: url(),

    // Server
    PORT: port({ default: 3001 }),

    // Auth0
    AUTH0_DOMAIN: str(),
    AUTH0_AUDIENCE: str(),
    AUTH0_ISSUER: url(),

    // MercadoPago
    MERCADOPAGO_ACCESS_TOKEN: str(),

    // Redis (for caching)
    REDIS_URL: url(),

    // Frontend URL (for CORS and redirects)
    FRONTEND_URL: url(),

    // JWT (if you're still using it alongside Auth0)
    JWT_SECRET: str(),

    // Optional: Node environment
    NODE_ENV: str({ choices: ['development', 'test', 'production'], default: 'development' }),
  });
}