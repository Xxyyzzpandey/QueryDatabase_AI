//defining state
export const AgentState = {
  userPrompt: null,
  dbType: null,
  connectionString: null,
  schemaMap: null,
  queryType: "READ",         
  generatedQuery: null,
  approvalStatus: "PENDING", // PENDING, APPROVED, REJECTED
  queryResult: null,
  errorMessage: null,
  retryCount: 0
};

