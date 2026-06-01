import mongoose from "mongoose";

const ChatMessageSchema = new mongoose.Schema({
  threadId: { 
    type: String, 
    required: true, 
    index: true 
  },
  sender: { 
    type: String, 
    enum: ["user", "agent"], 
    required: true 
  },
  message: { 
    type: String, 
    required: true 
  },
  executedQuery: { 
    type: String, 
    default: null 
  },
  result: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  timestamp: { 
    type: Date, 
    default: Date.now 
  }
});

export const chatMessage = mongoose.model("chatMessage", ChatMessageSchema);