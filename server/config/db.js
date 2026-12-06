import mongoose from 'mongoose';
import dns from 'node:dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host} / ${conn.connection.name}`);
  } catch (err) {
    console.error('DB connection failed:', err.message);
    process.exit(1);
  }
};

export default connectDB;