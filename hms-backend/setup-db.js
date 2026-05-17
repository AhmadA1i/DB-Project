const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function setup() {
    console.log('⏳ Updating HMS Database with Procedures & Triggers...');
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });

    try {
        const client = await pool.connect();
        
        // 1. Run Basic Schema (Tables)
        const schema = fs.readFileSync(path.join(__dirname, 'db-scripts/schema.sql'), 'utf8');
        await client.query(schema);
        console.log('✅ Basic Tables created.');

        // 2. Run PL/SQL Logic (Procedures, Functions, Triggers)
        const plsql = fs.readFileSync(path.join(__dirname, 'db-scripts/plsql.sql'), 'utf8');
        await client.query(plsql);
        console.log('✅ PL/SQL Logic (Stored Procedures & Triggers) added.');

        client.release();
        console.log('🎉 ALL SET! Your database is now fully functional with Stored Procedures.');
        process.exit(0);
    } catch (err) {
        console.error('❌ Setup Failed:', err.message);
        process.exit(1);
    }
}

setup();
