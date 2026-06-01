import mongoose from "mongoose";

export async function connectMainDatabase() {
  const MAIN_MONGO_URI = process.env.APP_MONGO_URI ;
  try {
    //prevent reconnection if one already exist
    if (mongoose.connection.readyState === 1) {
      console.log("Main MongoDB connection already exist.");
      return;
    }
    mongoose.connection.on("connected", () => {
      console.log(" Success: Connected to Main MongoDB Database.");
    });
    mongoose.connection.on("error", (err) => {
      console.error(" Main MongoDB Connection Pool encountered an error:", err);
    });
    mongoose.connection.on("disconnected", () => {
      console.log("Main MongoDB connection closed.");
    });
    await mongoose.connect(MAIN_MONGO_URI);

  } catch (error) {
    console.error(" Critical Failure: Main MongoDB connection failed initialization:", error.message);
    process.exit(1); // Shuts down the process if our main state layer can't be reached
  }
}

