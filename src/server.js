import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './db.js';
import inventoryRoutes from './routes/inventory.js';

dotenv.config();

// ✅ Connect to MongoDB
connectDB();

const app = express();
const httpServer = createServer(app);

// ✅ Setup Socket.IO with CORS
const io = new Server(httpServer, {
  cors: {
    origin: '*', // Allow all origins (dev only)
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// ✅ Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serve HTML/CSS/JS from public folder

// ✅ Attach io instance to app (for use in routes)
app.set('io', io);

// ✅ API Routes
app.use('/api/inventory', inventoryRoutes);

// ✅ Test route
app.get('/', (req, res) => {
  res.send('✅ Server is running...');
});

// ✅ Socket.IO Events
io.on('connection', (socket) => {
  console.log('🔌 New client connected');

  socket.on('disconnect', () => {
    console.log('❌ Client disconnected');
  });
});

// ✅ Start Server
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
