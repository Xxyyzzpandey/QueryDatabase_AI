
import { grokClient } from "./client.js";
import { getOrCreatePools } from "../config/pool.js"
import { validateQuerySafety } from "../config/validateQuery.js"
import mongoose from "mongoose"



// Node to classifiy b/w Read and write 
export async function parserNode(state) {
  if (!state.userPrompt || typeof state.userPrompt !== 'string') {
    console.warn("Parser Node => Warning: Received empty or invalid userPrompt channel string.");
    return { queryType: "READ" }; 
  }

  const prompt = `Analyze the user query text string: "${state.userPrompt}".
  Determine if this request requires altering, editing, inserting, or deleting records (e.g., INSERT, UPDATE, DELETE, DROP, ALTER, REMOVE, CREATE) -> This is a "WRITE" intent.
  If the request is purely reading, retrieving, displaying, counting, or looking up records (e.g., SELECT, SHOW, FIND, COUNT, AGGREGATE) -> This is a "READ" intent.
  
  You must choose and respond with exactly one of these two raw text formats, with absolutely no introduction or description text:
  {"intent": "READ"}
  {"intent": "WRITE"}`;

  try {
    const response = await grokClient.invoke(prompt);
    const rawContent = response.content ? response.content.trim() : "";
    
    console.log(`Parser Node => Raw incoming text from Grok Model: "${rawContent}"`);

    try {
      const parsedPayload = JSON.parse(rawContent);
      if (parsedPayload && parsedPayload.intent) {
        const validatedIntent = parsedPayload.intent.toUpperCase().trim();
        if (validatedIntent === "WRITE" || validatedIntent === "READ") {
          console.log(`Parser Node => Successfully parsed intent from JSON block: ${validatedIntent}`);
          return { queryType: validatedIntent };
        }
      }
    } catch (jsonErr) {
      console.log("Parser Node => Standard JSON processing failed. Activating regex safety fallback layer...");
    }

    console.log("Parser Node => Regex scan clear. Defaulting route path safely to: READ");
    return { queryType: "READ" };

  } catch (criticalError) {
    console.error("Parser Node => Critical Runtime Node Error Exception Caught:", criticalError);
    return { queryType: "READ" };
  }
}

// Generator Node: to generate actural query code 
export async function generatorNode(state) {
  console.log("inside generateNode ", state);
  if (state.approvalStatus === "REJECTED") {
    return { errorMessage: "Action aborted by user configuration request." };
  }

  const isWrite = state.queryType === "WRITE";
  const dbTypeLower = (state.dbType).toLowerCase();
  console.log("inside generator node  ", state.schemaMap);
  let prompt = "";

  
  //  Define shared structural guardrails to keep your code clean
const CORE_GUARDRAILS = `
OUTPUT CONSTRAINTS:
1. Generate ONLY a single, completely raw, executable query string.
2. DO NOT wrap your response inside JSON structures, arrays, brackets, or markdown code block fences (\`\`\`sql).
3. Respond ONLY with the executable statement string text. Absolutely no conversational prose, text prefixes, or explanations.

STRICT SCHEMA BOUNDARY RULE (ZERO ASSUMPTIONS):
- You MUST ONLY use the exact table names and column names explicitly listed inside the provided schemaMap JSON structure.
- If a column name is not explicitly present in the schemaMap, IT DOES NOT EXIST. Do not guess or assume columns like 'id', 'createdAt', or 'status' exist unless written verbatim in the map.
- If a user requests a filter or mutation on a non-existent column, omit that condition or field entirely.`;

if (dbTypeLower === "postgres") {
  prompt = isWrite
    ? `You are an expert database architect specializing in PostgreSQL data mutation queries.
       
       [TARGET POSTGRES SCHEMA CONFIGURATION]
       ${JSON.stringify(state.schemaMap)}
       
       The user wants to MUTATE/WRITE data (INSERT, UPDATE, or DELETE): "${state.userPrompt}".
       
       ${CORE_GUARDRAILS}
       
       POSTGRES SPECIFIC RULES:
       - CASE-SENSITIVITY COMPLIANCE: The schemaMap preserves exact casing (e.g., "User", "orderId"). You MUST wrap all capitalized or camelCase table and column names in double quotes (e.g., SELECT "userId" FROM "User") so Postgres does not force them to lowercase.`
    : `You are an expert database architect specializing in PostgreSQL data retrieval queries.
       
       [TARGET POSTGRES SCHEMA CONFIGURATION]
       ${JSON.stringify(state.schemaMap)}
       
       The user wants to READ data: "${state.userPrompt}".
       
       ${CORE_GUARDRAILS}
       
       POSTGRES SPECIFIC RULES:
       - CASE-SENSITIVITY COMPLIANCE: Wrap all capitalized or camelCase table/column names in double quotes (e.g., FROM "User").
       - TIME-BASED QUERY HALTING: If the user asks for "recent", "new", "latest", or "today's" records, check the schemaMap. If there is NO 'createdAt', 'updatedAt', or date/timestamp column listed in the schemaMap, you MUST NOT guess one. Instead, sort by whatever primary key is available or simply omit the ORDER BY clause entirely.
       - PERFORMANCE ROW CAP: If the user requests a general list, append 'LIMIT 50' to the end of the query string.
       - STRICT PROJECTION: Avoid 'SELECT *'. Explicitly select only the 4 to 6 most relevant columns existing in the schemaMap.`;

} else if (dbTypeLower === "mysql") {
  prompt = isWrite
    ? `You are an expert database architect specializing in MySQL data mutation queries.
       
       [TARGET MYSQL SCHEMA CONFIGURATION]
       ${JSON.stringify(state.schemaMap)}
       
       The user wants to MUTATE/WRITE data (INSERT, UPDATE, or DELETE): "${state.userPrompt}".
       
       ${CORE_GUARDRAILS}
       
       MYSQL SPECIFIC RULES:
       - QUOTING COMPLIANCE: If table or column names conflict with MySQL reserved keywords, wrap them strictly in backticks (\`\`) instead of double quotes.`
    : `You are an expert database architect specializing in MySQL data retrieval queries.
       
       [TARGET MYSQL SCHEMA CONFIGURATION]
       ${JSON.stringify(state.schemaMap)}
       
       The user wants to READ data: "${state.userPrompt}".
       
       ${CORE_GUARDRAILS}
       
       MYSQL SPECIFIC RULES:
       - TIME-BASED QUERY HALTING: If the user asks for "recent", "new", "latest", or "today's" records, check the schemaMap. If there is NO 'createdAt', 'updatedAt', or date/timestamp column listed in the schemaMap, you MUST NOT guess one. Instead, sort by whatever primary key is available or simply omit the ORDER BY clause entirely.
       - PERFORMANCE ROW CAP: If the user requests a general list, append 'LIMIT 50' to the end of the query string.
       - STRICT PROJECTION: Avoid 'SELECT *'. Explicitly select only the 4 to 6 most relevant columns existing in the schemaMap.`;
} 
  //mongodb engine
  else {
    prompt = isWrite 
      ? `You are a MongoDB database architect expert. Based on this schema structure:
         ${JSON.stringify(state.schemaMap)}
         
         The user wants to MUTATE/WRITE data: "${state.userPrompt}".
         Generate a valid JSON object matching this structural execution format. Notice you MUST identify and return the correct target collection name inside the "collection" property string key field:
         {
           "operation": "insertOne",
           "collection": "users",
           "document": { "name": "Rahul", "email": "rahul@gmail.com" }
         }
         Supported operations: "insertOne", "updateOne", "deleteOne".
         For updateOne/deleteOne operations, include valid "filter" and "update" parameter keys.
         Respond ONLY with the raw JSON object. No explanations, no markdown fences.`
      : `You are a MongoDB database architect expert. Based on this schema structure:
         ${JSON.stringify(state.schemaMap)}
         
         The user wants to READ data: "${state.userPrompt}".
         Generate a valid MongoDB Aggregation Pipeline array.
         Respond ONLY with the raw JSON array. No explanations, no markdown fences.
         
         CRITICAL RULES
         1. MONGO AGGREGATION ORDERING: Always structure aggregation arrays with memory-reducing stages first. 
          - A '$match' or '$sort' stage MUST be the very first stage in the pipeline array.
          - Place your '$limit' stage immediately after '$match' or '$sort' to prevent memory overflows.;`   
        }

  try {
    const response = await grokClient.invoke(prompt);
    let content = response.content.trim();

    return { generatedQuery: content, errorMessage: null };
  } catch (error) {
    return { errorMessage: error.message };
  }
}

//executor Node - to execute code generated by generator node 
export async function executorNode(state) {
  console.log("running in executorNode .....");

  if (state.queryType === "WRITE" && state.approvalStatus !== "APPROVED") {
    return { errorMessage: "User explicitly rejected executing this structural modification script query." };
  }
  
  const safetyCheck = validateQuerySafety(state.dbType, state.generatedQuery);
  if (!safetyCheck.safe) {
    return { errorMessage: safetyCheck.reason };
  }

  try {
    let outputData = null;
    const dbTypeLower = state.dbType.toLowerCase();
    console.log(dbTypeLower);

    if (dbTypeLower === 'postgres') {
      const pool = getOrCreatePools(state.dbType, state.connectionString);
      const res = await pool.query(state.generatedQuery);
      outputData = res.rows;
    } 
    else if (dbTypeLower === 'mysql') {
      const pool = getOrCreatePools(state.dbType, state.connectionString);
      const [rows] = await pool.query(state.generatedQuery);
      outputData = rows;
    }
    else if (dbTypeLower === 'mongodb') {
      if (mongoose.connection.readyState === 0) {
        await mongoose.connect(state.connectionString);
      }
      
      let cleanQueryString = state.generatedQuery.trim();
      cleanQueryString = cleanQueryString.replace(/```json/gi, "").replace(/```/g, "").trim();

      let targetCol = "";

      //subroute inside mongodb b/w read and write
      if (state.queryType === "WRITE") {
        const writePayload = JSON.parse(cleanQueryString);
        const { operation, collection, document, filter, update } = writePayload;

        if (collection) {
          targetCol = collection.trim().replace(/['"\n\r]/g, "");
        } else {
          const collectionResponse = await grokClient.invoke(`Identify target collection name string from this mutation instruction context parameters: "${cleanQueryString}" based on available schema targets: ${JSON.stringify(state.schemaMap)}. Output only raw target collection string text.`);
          targetCol = collectionResponse.content.trim().replace(/['"\n\r]/g, "");
        }

        if (!targetCol || targetCol.startsWith('system.')) {
          throw new Error(`Target collection identified ('${targetCol}') is invalid or forbidden.`);
        }

        const Model = getDynamicModel(targetCol);

        if (operation === "insertOne") {
          const result = await Model.create(document);
          outputData = { success: true, insertedId: result._id };
        } 
        else if (operation === "updateOne") {
          const result = await Model.updateOne(filter || {}, update || {});
          outputData = { success: true, matchedCount: result.matchedCount, modifiedCount: result.modifiedCount };
        } 
        else if (operation === "deleteOne") {
          const result = await Model.deleteOne(filter || {});
          outputData = { success: true, deletedCount: result.deletedCount };
        } 
        else {
          throw new Error(`Unsupported database write operation instruction: ${operation}`);
        }
      } else {
        const firstBracket = cleanQueryString.indexOf("[");
        const lastBracket = cleanQueryString.lastIndexOf("]");
        if (firstBracket !== -1 && lastBracket !== -1) {
          cleanQueryString = cleanQueryString.slice(firstBracket, lastBracket + 1);
        }

        const collectionResponse = await grokClient.invoke(`Identify target collection name string from this aggregation array text: "${cleanQueryString}" based on available schema targets: ${JSON.stringify(state.schemaMap)}. Output only raw target collection string text.`);
        targetCol = collectionResponse.content.trim().replace(/['"\n\r]/g, "");

        if (!targetCol || targetCol.startsWith('system.')) {
           throw new Error(`Target collection identified ('${targetCol}') is invalid or forbidden.`);
        }

        const Model = getDynamicModel(targetCol);
        
        const pipeline = JSON.parse(cleanQueryString);
        outputData = await Model.aggregate(pipeline);
      }
    }
    return { queryResult: outputData, errorMessage: null };
  } catch (err) {
    return { errorMessage: err.message, retryCount: (state.retryCount || 0) + 1 };
  }
}