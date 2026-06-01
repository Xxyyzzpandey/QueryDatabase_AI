import pg from 'pg';
import mysql from 'mysql2/promise';
import { MongoClient } from 'mongodb';

const pools = {
  postgres: null,
  mysql: null,
  mongodb: null
};

export function getOrCreatePools(dbType, connectionString) {
  const type = dbType.toLowerCase();
  if (pools[type]) return pools[type];

  switch (type) {
    case 'postgres':
      pools.postgres = new pg.Pool({
        connectionString,
        max: 10,
        idleTimeoutMillis: 30000
      });
      return pools.postgres;

    case 'mysql':
      pools.mysql = mysql.createPool({
        uri: connectionString,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });
      return pools.mysql;

    case 'mongodb':
        console.log("inside mongodb in pool.js")
      pools.mongodb = new MongoClient(connectionString, { maxPoolSize: 10 });
      pools.mongodb.connect();
      return pools.mongodb;

    default:
      throw new Error(`Unsupported pool type target: ${dbType}`);
  }
}