import {
    pgTable,
    uuid,
    varchar,
    text,
    timestamp,
    integer,
    boolean,
    index
} from 'drizzle-orm/pg-core';

export const users = pgTable( 'users', {
    id: uuid( 'id' ).defaultRandom().primaryKey(),
    email: varchar( 'email', { length: 255 } ).notNull().unique(),
    passwordHash: text( 'password_hash' ).notNull(),
    createdAt: timestamp( 'created_at', { withTimezone: true } ).defaultNow().notNull(),
} );

export const tasks = pgTable(
    'tasks',
    {
        id: integer( 'id' ).generatedAlwaysAsIdentity().primaryKey(),
        title: varchar( 'title', { length: 255 } ).notNull(),
        completed: boolean( 'completed' ).default( false ).notNull(),
        userId: uuid( 'user_id' ).notNull().references( () => users.id, { onDelete: 'cascade' } ),
    },
    ( table ) => [
        index( 'idx_tasks_user_id' ).on( table.userId ),
    ]
);

// Inferrer TypeScript types for selecting and inserting rows
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
