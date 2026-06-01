import { MongoClient } from 'mongodb';

export async function inspectMongoDB(connectionString) {
  console.log("inside mongodb inspector in mongodbinspect.js")
  const client = new MongoClient(connectionString);
  await client.connect();
  try {
    const db = client.db();
    const collections = await db.listCollections().toArray();
    const formattedCollections = [];

    for (let col of collections) {
      // Safely access the collection name from the document object layout
      const colName = col.name || (col.idIndex && col.idIndex.ns ? col.idIndex.ns.split('.').pop() : null);
      
      // If the name couldn't be parsed or it belongs to internal MongoDB tracking, skip safely
      if (!colName || typeof colName !== 'string' || colName.startsWith('system.')) {
        continue;
      }      
      const inferredFields = {};
      sampleDocs.forEach(doc => {
        Object.keys(doc).forEach(key => {
          inferredFields[key] = Array.isArray(doc[key]) ? 'array' : typeof doc[key];
        });
      });
      
      formattedCollections.push({ name: colName, columns: inferredFields });
    }
    
    return { rawTables: formattedCollections, rawRelations: [] };
  } finally {
    await client.close();
  }
}