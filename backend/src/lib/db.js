import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri || uri === "...") {
      console.log("MongoDB connection skipped: set a valid MONGODB_URI in backend/.env");
      return false;
    }
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.log("MongoDB connection error:", error.message);
    return false;
  }
};
