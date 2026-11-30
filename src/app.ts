import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { errorHandler } from './middlewares/errorHandler.js';

// importing all routers
import authRoutes from './routes/auth.routes.js';
import memberRoutes from './routes/member.routes.js'
import classRoutes from './routes/class.routes.js'
import bookingRoutes from './routes/booking.routes.js'

const app = express();

// global middlewares
app.use(cors());
app.use(express.json()); // allows the server to read JSON

// health check route (to test if server is alive)
app.get('/health', (req, res) => {
  res.json({ status: "Server is running!", time: new Date() });
});

// API Routes ( Mounting all modules)
app.use('/api/auth', authRoutes)
app.use('/api/members', memberRoutes)
app.use('/api/classes', classRoutes)
app.use('/api/bookings', bookingRoutes)

// Error Handler (Must be last)
app.use(errorHandler);

// Start Server
const startServer = async () => {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`🚀 GymAPI is live on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
  }
};

startServer();
