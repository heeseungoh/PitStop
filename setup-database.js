import mysql from 'mysql';
import config from './config.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create connection
const db = mysql.createConnection({
    host: config.host,
    user: config.user,
    password: config.password,
    database: config.database
});

// Connect to database
db.connect(err => {
    if (err) {
        console.error("DB connection error:", err);
        process.exit(1);
    }
    console.log("Connected to MySQL");
    runSchema();
});

// Check and setup database
function runSchema() {
    // First check if users table exists and has correct schema
    db.query("DESCRIBE users", (err, columns) => {
        if (err) {
            // Table doesn't exist, create it from schema file
            console.log("Creating database schema from file...");
            createFromSchemaFile();
        } else {
            // Table exists, check if it needs fixing
            const columnNames = columns.map(col => col.Field);
            console.log("Current columns:", columnNames);
            
            const needsFirebaseUid = !columnNames.includes('firebase_uid');
            const needsCleanup = columnNames.includes('username') || columnNames.includes('password_hash');
            
            if (needsFirebaseUid || needsCleanup) {
                console.log("Fixing users table schema...");
                fixUsersTable(columnNames);
            } else {
                console.log("✅ Users table is already properly configured!");
                db.end();
                process.exit(0);
            }
        }
    });
}

// Create tables from schema file
function createFromSchemaFile() {
    const schemaPath = path.join(__dirname, 'database-schema.sql');
    
    try {
        const sql = fs.readFileSync(schemaPath, 'utf8');
        
        // Split by semicolon and filter out empty statements
        const statements = sql
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0);

        let completed = 0;

        statements.forEach((statement) => {
            db.query(statement, (err, results) => {
                if (err) {
                    console.error("Error executing query:", err);
                    console.error("Query:", statement);
                } else {
                    completed++;
                    console.log(`✓ Executed statement ${completed}/${statements.length}`);
                }

                // Close connection after all queries complete
                if (completed === statements.length) {
                    console.log("\n✅ Database schema setup complete!");
                    db.end();
                    process.exit(0);
                }
            });
        });
    } catch (err) {
        console.error("Error reading schema file:", err);
        db.end();
        process.exit(1);
    }
}

// Fix users table schema if needed
function fixUsersTable(currentColumns) {
    let completed = 0;
    const operations = [];

    // Add firebase_uid if missing
    if (!currentColumns.includes('firebase_uid')) {
        operations.push({
            query: "ALTER TABLE users ADD COLUMN firebase_uid VARCHAR(255) UNIQUE",
            description: "Add firebase_uid column"
        });
    }

    // Add email if missing
    if (!currentColumns.includes('email')) {
        operations.push({
            query: "ALTER TABLE users ADD COLUMN email VARCHAR(255) UNIQUE",
            description: "Add email column"
        });
    }

    // Drop old columns
    if (currentColumns.includes('username')) {
        operations.push({
            query: "ALTER TABLE users DROP COLUMN username",
            description: "Drop username column"
        });
    }

    if (currentColumns.includes('password_hash')) {
        operations.push({
            query: "ALTER TABLE users DROP COLUMN password_hash",
            description: "Drop password_hash column"
        });
    }

    if (operations.length === 0) {
        console.log("✅ Users table is already properly configured!");
        db.end();
        process.exit(0);
        return;
    }

    operations.forEach(op => {
        db.query(op.query, (err) => {
            if (err && err.code !== 'ER_CANT_DROP_FIELD_OR_KEY' && err.code !== 'ER_DUP_FIELDNAME') {
                console.log("Note:", err.message);
            } else if (!err) {
                console.log("✓", op.description);
            }
            completed++;

            if (completed === operations.length) {
                console.log("✅ Users table is now properly configured!");
                db.end();
                process.exit(0);
            }
        });
    });
}
