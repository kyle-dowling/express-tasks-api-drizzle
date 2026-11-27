import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { db, pool } from './db.js';

const runMigrations = async () => {
    console.log( 'Running database migrations...' );
    await migrate( db, { migrationsFolder: './drizzle' } );
    console.log( 'Database migrations completed successfully.' );
    await pool.end();
};

runMigrations().catch( err => {
    console.error( 'Migration failed:', err );
    process.exit( 1 );
} );
