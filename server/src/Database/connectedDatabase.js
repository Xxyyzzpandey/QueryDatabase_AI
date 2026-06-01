import mongoose from "mongoose";

const ConnectedDatabaseSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true, 
    ref: 'User' 
  },
  dbName: { 
    type: String,
     required: true }, 
  dbType: { 
    type: String, 
    enum: ["mongodb", "postgres", "mysql"], 
    required: true },
  connectionString: { 
    type: String,
     required: true }, 
  schemaMap: { 
    type: mongoose.Schema.Types.Mixed, 
    default: {} }, 
  
  createdAt: { type: Date, default: Date.now }
});

export const ConnectedDB = mongoose.model("ConnectedDB", ConnectedDatabaseSchema);