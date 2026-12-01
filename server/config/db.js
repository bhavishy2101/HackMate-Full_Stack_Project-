// ============================================================
// DB CONFIG - MongoDB Atlas connection via Mongoose
// Called once at server startup in server.js
// Exits the process if connection fails (fail-fast strategy)
// ============================================================
const dns = require('dns');
const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error(
      'MongoDB Connection Error: Missing MONGO_URI in environment variables. Please check server/.env.'
    );
    process.exit(1);
  }

  // Use public DNS for SRV lookups if local router/ISP DNS refuses querySrv
  if (uri.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
