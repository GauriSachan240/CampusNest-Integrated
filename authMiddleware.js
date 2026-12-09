import { auth, firebaseReady } from '../config/firebase.js';

export async function requireAuth(req, res, next) {
  try {
    if (!firebaseReady || !auth) {
      return res.status(503).json({
        message: 'Firebase Authentication is not configured on the backend server.',
      });
    }

    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

    if (!token) {
      return res.status(401).json({
        message: 'Authentication required. Please sign in first.',
      });
    }

    const decoded = await auth.verifyIdToken(token);
    req.user = {
      uid: decoded.uid,
      email: decoded.email || '',
    };

    return next();
  } catch (err) {
    return res.status(401).json({
      message: 'Session expired or invalid token. Please sign in again.',
    });
  }
}

export function errorHandler(err, req, res, next) {
  console.error('[CampusNest API Error]', err);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'Image file size must be under 5 MB.' });
  }
  const statusCode = err.status || err.statusCode || 500;
  return res.status(statusCode).json({
    message: err.message || 'An unexpected server error occurred.',
  });
}