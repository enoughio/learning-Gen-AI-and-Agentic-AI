import { text, boolean, timestamp } from "drizzle-orm/cockroach-core";
import { integer, pgTable, varchar } from "drizzle-orm/pg-core";

export const todosTable = pgTable("todos", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  todo: text().notNull(),
  isDone: boolean().default(false).notNull(),
  createdAt: timestamp().defaultNow().notNull(),
  updatedAt: timestamp('updated_at').$onUpdate( () => new Date() )
});

