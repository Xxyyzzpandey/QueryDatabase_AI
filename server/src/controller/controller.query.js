import { ConnectedDB } from "../Database/connectedDatabase.js";
import {initializeAgentEngine} from "../agent/index.js"
import {chatMessage} from "../Database/chatMessage.js"
let agentEngineInstance = null;

export async function getAgentEngine() {
  console.log("inside controller.query.js",agentEngineInstance)
  if (!agentEngineInstance) {
    agentEngineInstance = await initializeAgentEngine();
  }
  return agentEngineInstance;
}

console.log("inside controller.query.js",agentEngineInstance)

export async function handleNaturalLanguageQuery(req, res) {
  const { threadId, userPrompt, dbId } = req.body;
  console.log(req.body);
  console.log("inside controller.query.js..");
  
  try {
    const dbConfig = await ConnectedDB.findById(dbId);
    if (!dbConfig) {
      return res.status(404).json({ success: false, error: "Target database configuration not found." });
    }
    const engine = await getAgentEngine();
    const config = { configurable: { thread_id: threadId } };
    console.log("inside controller.query.js..2");
    try {
      await engine.invoke({
        userPrompt,
        dbType: dbConfig.dbType,
        connectionString: dbConfig.connectionString, 
        schemaMap: dbConfig.schemaMap,               
        approvalStatus: "PENDING",
        retryCount: 0
      }, config);
    } catch (invokeError) {
      console.log("Graph paused safely at safety gate breakpoint.");
    }

    const activeTraceMemoryState = await engine.getState(config);
    
    const graphValues = activeTraceMemoryState.values || {};
      console.log("inside query.js",graphValues.errorMessage)

    if (graphValues.errorMessage) {
      return res.status(400).json({ 
        success: false, 
        status: "ERROR",
        error: graphValues.errorMessage 
      });
    }
    if (activeTraceMemoryState.next && activeTraceMemoryState.next.length > 0) {
      
      return res.status(200).json({
        success: true,
        status: "REQUIRES_APPROVAL",
        threadId: threadId,
        message: "This operational instruction requires explicit human-in-the-loop validation before execution.",
        generatedQuery: graphValues.generatedQuery,
        queryType: graphValues.queryType,
        actionRequired: "Send a POST request to your /api/agent/approve endpoint to commit or abort this document change."
      });
    }
     const chatHistory=await chatMessage.create({
      threadId,
      sender:"user",
      message:userPrompt,
      result:graphValues.queryResult,
      executedQuery:graphValues.generatedQuery,
     });
     console.log("chat history ",chatHistory.result)
    return res.status(200).json({ 
      success: true,
      status: "SUCCESS", 
      executedQuery: graphValues.generatedQuery,
      result: graphValues.queryResult
    });

  } catch (err) {
    console.error("[Controller Error] Loop execution processing crashed:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
}

