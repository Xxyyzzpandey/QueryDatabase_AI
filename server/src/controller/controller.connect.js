import { introspectDatabase } from "../dbInspector/inspect.js";
import { ConnectedDB } from "../Database/connectedDatabase.js";

export async function handleDatabaseConnection(req, res) {
  const { userId, dbName, dbType, connectionString } = req.body;
  console.log("inside handledatabseconnection ",req.body);
  if (!userId || !dbName || !dbType || !connectionString) {
    return res.status(400).json({
      success: false,
      error: "Missing parameters. Required fields: userId, dbName, dbType, connectionString"
    });
  }

  try {
    const schemaMap = await introspectDatabase(dbType, connectionString);
    console.log(schemaMap);
    const databaseProfile = await ConnectedDB.create({
      userId,
      dbName,
      dbType: dbType.toLowerCase(),
      connectionString, 
      schemaMap         
    });

    return res.status(201).json({ 
      success: true, 
      status: "DATABASE_REGISTERED",
      message: "Database footprint successfully recorded and schema mapped.",
      data: {
        databaseId: databaseProfile._id,
        dbName: databaseProfile.dbName,
        dbType: databaseProfile.dbType,
        detectedEntities: Object.keys(schemaMap || {})
      }
    });

  } catch (err) {
    console.error(" Introspection of database Failed:", err);
    return res.status(500).json({ 
      success: false,
       error: err.message
    });
  }
}


export async function getDatabaseSchemaById(req, res) {
  const { dbId } = req.params;
  const { userId } = req.query; 

  if (!dbId || !userId) {
    return res.status(400).json({
      success: false,
      error: "Missing databaseId or userId."
    });
  }

  try {
    const dbProfile = await ConnectedDB.findOne({ _id: dbId, userId }).select("-connectionString");

    if (!dbProfile) {
      return res.status(404).json({
        success: false,
        error: "database not found with given credentials ."
      });
    }
    return res.status(200).json({
      success: true,
      status: "SUCCESS",
      data: {
        id: dbProfile._id,
        dbName: dbProfile.dbName,
        dbType: dbProfile.dbType,
        schemaMap: dbProfile.schemaMap, 
        createdAt: dbProfile.createdAt
      }
    });

  } catch (error) {
    console.error("Failed to fetch database schema :", error);
    return res.status(500).json({
      success: false,
      error: `Internal server error during database profile lookup: ${error.message}`
    });
  }
}