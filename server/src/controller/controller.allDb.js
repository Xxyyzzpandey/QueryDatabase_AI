import { ConnectedDB } from "../Database/connectedDatabase.js";

//controller to fetch all database connected by a user
export async function getConnectedDatabases(req, res) {
  const { userId } = req.params;
  if (!userId) {
    return res.status(400).json({
      success: false,
      error: "userid not found in params"
    });
  }

  try {
    const databases = await ConnectedDB.find({ userId })
      .select("-connectionString") 
      .sort({ createdAt: -1 }); 

    return res.status(200).json({
      success: true,
      count: databases.length,
      data: databases
    });

  } catch (error) {
    console.error("Failed to fetch user databases:", error);
    return res.status(500).json({
      success: false,
      error: `Internal server error during database listing : ${error.message}`
    });
  }
}