import { getAgentEngine } from "./controller.query.js";

export async function handleHumanApprovalAction(req, res) {
  const { threadId, action } = req.body; // action values: 'APPROVED' or 'REJECTED'
  
  try {
    const engine = await getAgentEngine();
    const config = { configurable: { thread_id: threadId } };

    if (action === "REJECTED") {
      await engine.updateState(config, { approvalStatus: "REJECTED" }, "GeneratorNode");
      return res.json({ status: "CANCELLED", message: "Destructive script action aborted securely." });
    }

    await engine.updateState(config, { approvalStatus: "APPROVED" }, "GeneratorNode");
    
    const completeRunState = await engine.invoke(null, config);

    // 3. Handle potential execution errors bubble up from the ExecutorNode
    if (completeRunState.errorMessage) {
      return res.status(400).json({ 
        success: false, 
        error: completeRunState.errorMessage 
      });
    }

    return res.json({
      status: "SUCCESS",
      data: completeRunState.queryResult,
      executedQuery: completeRunState.generatedQuery
    });

  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}