const oracledb = require('oracledb');
require('dotenv').config();

// Auto-commit is useful for simple apps so you don't have to manually commit after every INSERT/UPDATE
oracledb.autoCommit = true; 

// Helper function to connect to Oracle and run a query
async function executeQuery(sql, binds = [], options = {}) {
  let connection;
  try {
    // 1. Establish the connection using credentials from .env
    connection = await oracledb.getConnection({
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectString: process.env.DB_CONNECTION_STRING
    });
    
    // 2. Execute the query
    // We add outFormat: oracledb.OUT_FORMAT_OBJECT so we get an array of objects back (like [{name: 'John'}, ...])
    const result = await connection.execute(sql, binds, { 
        outFormat: oracledb.OUT_FORMAT_OBJECT, 
        ...options 
    });
    // Oracle returns keys in UPPERCASE by default, but the frontend expects lowercase (like Postgres).
    // So we will map all keys to lowercase before returning.
    if (result && result.rows) {
        result.rows = result.rows.map(row => {
            const newRow = {};
            for (let key in row) {
                newRow[key.toLowerCase()] = row[key];
            }
            return newRow;
        });
    }

    return result;
  } catch (err) {
    console.error("❌ Database Error:", err.message);
    throw err;
  } finally {
    // 3. Always close the connection when done!
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("Error closing connection:", err);
      }
    }
  }
}

// Test the connection immediately when this file is imported
async function testConnection() {
  try {
    const res = await executeQuery('SELECT 1 FROM DUAL');
    if (res) {
       console.log('🔗 Successfully Connected to Oracle 11g Database!');
    }
  } catch (err) {
    console.log('⚠️ Failed to connect to Oracle Database. Check your .env file details!');
  }
}

testConnection();

module.exports = {
  query: executeQuery
};
