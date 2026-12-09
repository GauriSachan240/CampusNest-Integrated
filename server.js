import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { firebaseReady } from './config/firebase.js';
import { cloudinaryReady } from './config/cloudinary.js';
import apiRoutes from './routes/apiRoutes.js';
import { errorHandler } from './middleware/authMiddleware.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.frontendOrigin === '*' ? true : env.frontendOrigin.split(',').map((origin) => origin.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'campusnest-backend',
    region: 'Mathura & Nearby Areas',
    firebaseReady,
    cloudinaryReady,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', apiRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found: ' + req.method + ' ' + req.originalUrl });
});

app.use(errorHandler);

app.listen(env.port, () => {
  console.log('[CampusNest Backend] Running on port ' + env.port + ' (' + env.nodeEnv + ')');
});