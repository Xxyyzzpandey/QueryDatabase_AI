import mysql from "mysql2/promise";

export async function inspectMySQL(connectionString) {
  const connection = await mysql.createConnection(connectionString);
  try {
    const dbName = connection.config.database;
    const [cols] = await connection.query(`
      SELECT table_name, column_name, data_type 
      FROM information_schema.columns 
      WHERE table_schema = ?;
    `, [dbName]);
    
    const [rels] = await connection.query(`
      SELECT table_name AS source_table, column_name AS source_column,
             referenced_table_name AS target_table, referenced_column_name AS target_column
      FROM information_schema.key_column_usage 
      WHERE table_schema = ? AND referenced_table_name IS NOT NULL;
    `, [dbName]);

    const tableMap = {};
    cols.forEach(row => {
      if (!tableMap[row.table_name]) tableMap[row.table_name] = {};
      tableMap[row.table_name][row.column_name] = row.data_type;
    });
    const rawTables = Object.keys(tableMap).map(name => ({ name, columns: tableMap[name] }));
    return { rawTables, rawRelations: rels };
  } finally {
    await connection.end();
  }
}

