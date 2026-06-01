import mongoose from "mongoose";

const ChatSessionSchema = new mongoose.Schema({
  //it will be unique of each chat session 
  threadId: { 
    type: String, 
    required: true, 
    unique: true,
    index: true 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  dbId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "ConnectedDB", 
    required: true 
  },
  title: { 
    type: String, 
    default: "New Database Chat Session" 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

export const ChatSession = mongoose.model("ChatSession", ChatSessionSchema);