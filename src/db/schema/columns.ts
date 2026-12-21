import { integer, text } from 'drizzle-orm/sqlite-core';

/** Text primary key holding a UUIDv7 (SPEC §15). */
export const id = () => text('id').primaryKey();

/**
 * Creation and last-change times of the row's own columns, UTC milliseconds. Changes to child
 * rows (a workout's sets, a folder's plans) do not touch the parent.
 */
export const timestamps = () => ({
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

/** 0-based order within the parent; gaps are allowed, ties never happen. */
export const position = () => integer('position').notNull();
