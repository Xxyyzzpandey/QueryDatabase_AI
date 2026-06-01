import mongoose from "mongoose";
import pg from "pg";
import mysql from "mysql2/promise";
export async function testDatabaseConnection(req, res) {
  const { dbType, connectionString } = req.body;

  if (!dbType || !connectionString) {
    return res.status(400).json({
      success: false,
      error: "dbType and connectionstring is required"
    });
  }

  const typeLower = dbType.toLowerCase().trim();

  try {
    if (typeLower === "postgres") {
      const client = new pg.Client({ connectionString });
      await client.connect();
      try {
        await client.query("SELECT 1;"); 
      } finally {
        await client.end(); 
      }
    } 
    
    else if (typeLower === "mongodb") {
      const tempConn = await mongoose.createConnection(connectionString).asPromise();
      try {
        await tempConn.db.admin().ping(); 
      } finally {
        await tempConn.close(); 
      }
    } 

    else if (typeLower === "mysql") {
      const connection = await mysql.createConnection(connectionString);
      try {
        await connection.query("SELECT 1;");
      } finally {
        await connection.end();
      }
    } 
    
    else {
      return res.status(400).json({
        success: false,
        error: `Unsupported database type target: '${dbType}'`
      });
    }
    return res.status(200).json({
      success: true,
      status: "CONNECTED",
      message: "Connection test successful! The database is reachable."
    });

  } catch (error) {
    console.warn(`[Connection Test Failure] Handled authentication error: ${error.message}`);
    
    return res.status(401).json({
      success: false,
      status: "FAILED",
      error: `Connection failed: ${error.message}`
    });
  }
}