import mongoose from 'mongoose';
import dotenv from 'dotenv';
import app from './app.js';

dotenv.config();

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/idirapp';

const HOST = process.env.HOST || '0.0.0.0';

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(Number(PORT), HOST, () => {
      console.log(`Server listening on http://${HOST}:${PORT} (LAN: use your PC IPv4 in mobile/.env)`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
  });
