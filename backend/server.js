import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
const port = process.env.PORT || 5000;
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters.');
try { await connectDB(); app.listen(port, () => console.log(`API listening on ${port}`)); }
catch (error) { console.error('Database connection failed:', error.message); process.exit(1); }
