import { StateGraph, START, END } from "@langchain/langgraph";
import { MongoDBSaver } from "@langchain/langgraph-checkpoint-mongodb";
import { MongoClient } from "mongodb";


import { AgentState } from "./agent.state.js";
import { parserNode, generatorNode, executorNode } from "./agent.nodes.js";
import { routeAfterGeneration, routeAfterExecution } from "./agent.routing.js";

export async function initializeAgentEngine() {
  const mongoClient = new MongoClient(process.env.APP_MONGO_URI);
  await mongoClient.connect();
  //  Initialize the checkpointer directly using standard client references
   const checkpointer = new MongoDBSaver({
    client: mongoClient,
    dbName: "agent_graph_persistence",
  });

  console.log("inside index.js in agent folder")
  //building execution path
  const graphWorkflow = new StateGraph({ channels: AgentState })
    .addNode("ParserNode", parserNode)
    .addNode("GeneratorNode", generatorNode)
    .addNode("ExecutorNode", executorNode)
    .addNode("ApprovalNode", async (state) => {
      console.log("[Approval Node] State frozen. Waiting for human intervention...");
      return {}; 
    })

    .addEdge(START, "ParserNode")
    .addEdge("ParserNode", "GeneratorNode")
    
    .addConditionalEdges("GeneratorNode", routeAfterGeneration, {
      require_approval: "ApprovalNode", 
      execute_immediately: "ExecutorNode"
    })
    
    .addEdge("ApprovalNode", "ExecutorNode")
    .addEdge("ExecutorNode", END);

  return graphWorkflow.compile({
    checkpointer,
    interruptBefore: ["ApprovalNode"]
  });
}

