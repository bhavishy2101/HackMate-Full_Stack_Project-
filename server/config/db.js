// ============================================================
// DB CONFIG - MongoDB Atlas connection via Mongoose
// Called once at server startup in server.js
// Exits the process if connection fails (fail-fast strategy)
// ============================================================
const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error(
      'MongoDB Connection Error: Missing MONGO_URI in environment variables. Please check server/.env.'
    );
    process.exit(1);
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
