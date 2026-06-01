import {inspectPostgres} from "./postgressInspect.js"
import {inspectMySQL} from "./mySqlInspect.js"
import {inspectMongoDB} from "./mongodbInspect.js"

function buildStandardSchema(dbType, rawTables, rawRelations = []) {
  return {
    db_type: dbType,
    timestamp: new Date().toISOString(),
    tables: rawTables.map(t => ({
      name: t.name,
      columns: t.columns,
      relations: rawRelations.filter(r => r.source_table === t.name)
    }))
  };
}

export async function introspectDatabase(dbType, connectionString) {
  let extractionResult;

  switch (dbType.toLowerCase()) {
    case 'postgres':
      extractionResult = await inspectPostgres(connectionString);
      break;
    case 'mysql':
      extractionResult = await inspectMySQL(connectionString);
      break;
    case 'mongodb':
      extractionResult = await inspectMongoDB(connectionString);
      break;
    default:
      throw new Error(`Unsupported database engine platform: ${dbType}`);
  }

  return buildStandardSchema(
    dbType, 
    extractionResult.rawTables, 
    extractionResult.rawRelations
  );
}

