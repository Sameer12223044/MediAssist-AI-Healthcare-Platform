const mongoose = require("mongoose");

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error("MONGO_URI is not defined in environment variables.");
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000, // 10s to select server
    connectTimeoutMS:         15000, // 15s to establish connection
    socketTimeoutMS:          45000, // 45s for operations
  });

  console.log("✅ MongoDB Connected:", mongoose.connection.host);
};

module.exports = connectDB;