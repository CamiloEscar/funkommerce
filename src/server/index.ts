import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import mercadopago from 'mercadopago';
import { ApolloServer } from 'apollo-server-express';
import { makeExecutableSchema } from '@graphql-tools/schema';
import { authErrorHandler } from './middleware/errorHandler';
import { configureRoutes } from './routes';
import { validateEnv } from './utils/validateEnv';
import { typeDefs } from './schema';
import { resolvers } from './resolvers';
import { cacheMiddleware } from './cache';
import { apiLimiter } from './rateLimiter';

// Validate environment variables
validateEnv();

const prisma = new PrismaClient();
const app = express();

// Configure MercadoPago
mercadopago.configure({
  access_token: process.env.MERCADOPAGO_ACCESS_TOKEN!
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(apiLimiter);

// Health check
app.get('/api/health', cacheMiddleware(60), (_, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Configure routes
configureRoutes(app);

// GraphQL setup
const schema = makeExecutableSchema({ typeDefs, resolvers });
const server = new ApolloServer({
  schema,
  context: ({ req }) => ({ req, prisma }),
});

async function startApolloServer() {
  await server.start();
  server.applyMiddleware({ app, path: '/graphql' });
}

startApolloServer();

// Error handling
app.use(authErrorHandler);

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  await prisma.$disconnect();
  process.exit(0);
});

const PORT = process.env.PORT || 3001;

const expressServer = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`GraphQL endpoint: http://localhost:${PORT}${server.graphqlPath}`);
});

export { app, expressServer, prisma };