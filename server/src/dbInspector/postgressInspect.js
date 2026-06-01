import pg from 'pg';

export async function inspectPostgres(connectionString) {
  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    const colsRes = await client.query(`
      SELECT table_name, column_name, data_type 
      FROM information_schema.columns 
      WHERE table_schema = 'public';
    `);
    
    const relsRes = await client.query(`
      SELECT kcu.table_name AS source_table, kcu.column_name AS source_column,
             ccu.table_name AS target_table, ccu.column_name AS target_column
      FROM information_schema.table_constraints AS tc
      JOIN information_schema.key_column_usage AS kcu ON tc.constraint_name = kcu.constraint_name
      JOIN information_schema.constraint_column_usage AS ccu ON ccu.constraint_name = tc.constraint_name
      WHERE tc.constraint_type = 'FOREIGN KEY';
    `);

    const tableMap = {};
    colsRes.rows.forEach(row => {
      if (!tableMap[row.table_name]) tableMap[row.table_name] = {};
      tableMap[row.table_name][row.column_name] = row.data_type;
    });

    const rawTables = Object.keys(tableMap).map(name => ({ name, columns: tableMap[name] }));
    return { rawTables, rawRelations: relsRes.rows };
  } finally {
    await client.end();
  }
}