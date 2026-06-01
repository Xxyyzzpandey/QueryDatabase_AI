import {END} from "@langchain/langgraph";

 export function routeAfterGeneration(state) {
  // Normalize checking variables
  const currentIntent = state.queryType ? state.queryType.toString().toUpperCase() : "READ";
  const currentApproval = state.approvalStatus ? state.approvalStatus.toString().toUpperCase() : "PENDING";

  console.log(`Routing Edge => Checking Path Conditions -> Intent: ${currentIntent}, Approval: ${currentApproval}`);

  if (currentIntent === "WRITE" && currentApproval === "PENDING") {
    console.log("Routing Edge => Target flow matches dangerous write template. Halting for approval...");
    return "require_approval";
  }
  
  console.log("Routing Edge => Safe parameters or confirmed approval detected. Proceeding to Execution node...");
  return "execute_immediately";
}

export function routeAfterExecution(state) {
  if (state.errorMessage && state.retryCount < 3 && !state.errorMessage.includes("Safety")) {
    return "retry_generation";
  }
  return "complete_workflow";
}

