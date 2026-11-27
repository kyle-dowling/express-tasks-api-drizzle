import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema.js';

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL ?? '';

const useSSL = connectionString.includes( 'sslmode=require' ) ||
    ( !connectionString.includes( 'localhost' ) && !connectionString.includes( '@db:' ) );

export const pool = new Pool( {
    connectionString,
    ...( useSSL && {
        ssl: {
            rejectUnauthorized: false,
        },
    } ),
} );

export const db = drizzle( pool, { schema } );
