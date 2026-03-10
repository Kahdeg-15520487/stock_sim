import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { initializeDatabase } from './models/database.js';
import priceService from './services/priceService.js';
import { setupSockets } from './sockets/socketHandler.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// Initialize database
await initializeDatabase();

// Setup socket handlers
setupSockets(io);

// Routes
import {
  authRoutes,
  positionRoutes,
  gameRoutes,
  transactionRoutes,
  chatRoutes
} from './routes/index.js';

app.use('/api/auth', authRoutes);
app.use('/api/positions', positionRoutes);
app.use('/api/game', gameRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/chat', chatRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', tick: priceService.getCurrentTick() });
});

// Start server
const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Frontend should run on http://localhost:5173`);
});

export { io, app, httpServer };
