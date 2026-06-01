import { ConnectedDB } from "../Database/connectedDatabase.js";
import { ChatSession } from "../Database/chatSessionSchema.js";
import {chatMessage} from "../Database/chatMessage.js";
import {nanoid} from "nanoid"

export async function initializeChatSession(req, res) {
  const { userId, dbId, title } = req.body;

  if (!userId || !dbId) {
    return res.status(400).json({ 
      success: false, 
      error: "Missing required parameters. Both 'userId' and 'dbId' must be provided." 
    });
  }

  try {
    const targetDb = await ConnectedDB.findOne({ _id: dbId, userId });
    if (!targetDb) {
      return res.status(404).json({ 
        success: false, 
        error: "Target database connection profile not found for this user account." 
      });
    }

    const newSecureThreadId = nanoid(7)

    const newSession = await ChatSession.create({
      threadId: newSecureThreadId,
      userId,
      dbId,
      title: title || `Analytics Chat - ${targetDb.dbName}`
    });


    return res.status(201).json({
      success: true,
      status: "INITIALIZED",
      message: "Isolated chat workspace context initialized successfully.",
      threadId: newSession.threadId,
      title: newSession.title,
      databaseInfo: {
        dbId: targetDb._id,
        dbName: targetDb.dbName,
        dbType: targetDb.dbType
      }
    });

  } catch (error) {
    console.error("Critical Failure inside Chat Initialization Controller:", error);
    return res.status(500).json({ 
      success: false, 
      error: `Failed to initialize conversational tracking channel state boundaries: ${error.message}` 
    });
  }
}

export async function getUserChatSessions(req, res) {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({
      success: false,
      error: "Missing required parameter: 'userId' must be supplied in the URL path."
    });
  }

  try {
    // Finds all conversation containers and neatly populates connected database names/types
    const sessions = await ChatSession.find({ userId })
      .populate("dbId", "dbName dbType") 
      .sort({ createdAt: -1 }); 

    return res.status(200).json({
      success: true,
      count: sessions.length,
      data: sessions
    });
  } catch (error) {
    console.error(" Failed to fetch chat sessions list:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
}


export async function getThreadMessageHistory(req, res) {
  const { threadId } = req.params;

  if (!threadId) {
    return res.status(400).json({
      success: false,
      error: "Missing required parameter: 'threadId' must be supplied in the URL path."
    });
  }

  try {
    // Queries the historical turn log collection sorted sequentially by timestamp
    const messages = await chatMessage.find({ threadId:threadId })
      .sort({ timestamp: 1 }); // Oldest messages first so it reads from top to bottom like a natural book log

    return res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
}