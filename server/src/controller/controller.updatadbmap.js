import { ConnectedDB } from "../Database/connectedDatabase.js";
import { introspectDatabase } from "../dbInspector/inspect.js"; 

export async function updateDatabaseSchema(req, res) {
  const { userId, dbId } = req.body;

  if (!userId || !dbId) {
    return res.status(400).json({
      success: false,
      error: "Missing parameters. Both 'userId' and 'dbId' must be supplied."
    });
  }

  try {
    const dbProfile = await ConnectedDB.findOne({ _id: dbId, userId });
    
    if (!dbProfile) {
      return res.status(404).json({
        success: false,
        error: "Target database connection profile not found or access is unauthorized."
      });
    }

    console.log(`[Schema Sync] Re-running introspection for: [${dbProfile.dbName}]...`);

    const updatedMap = await introspectDatabase(dbProfile.dbType, dbProfile.connectionString);

    dbProfile.schemaMap = updatedMap;
    await dbProfile.save();

    console.log(`[Schema Sync Success] Schema map successfully saved for DB: [${dbProfile.dbName}]`);

    return res.status(200).json({
      success: true,
      status: "UPDATED",
      message: `Successfully synchronized structural schema parameters for ${dbProfile.dbName}.`,
      schemaMap: dbProfile.schemaMap 
    });

  } catch (error) {
    console.error("Schema synchronization action failed:", error);
    return res.status(500).json({
      success: false,
      error: `Failed to update cache mapping trace: ${error.message}`
    });
  }
}