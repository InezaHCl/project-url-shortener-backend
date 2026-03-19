import { and, eq } from "drizzle-orm";
import db from "../db/index.js";
import { urlsTable, usersTable } from "../models/index.js";

export async function createUrl(shortCode, url, userId) {
  const [result] = await db
    .insert(urlsTable)
    .values({
      shortCode,
      targetUrl: url,
      userId,
    })
    .returning({
      id: urlsTable.id,
      shortCode: urlsTable.shortCode,
      targetUrl: urlsTable.targetUrl,
    });

  return result;
}

export async function getTargetUrl(code) {
  const [result] = await db
    .select({
      targetUrl: urlsTable.targetUrl,
    })
    .from(urlsTable)
    .where(eq(urlsTable.shortCode, code));

  return result;
}

export async function getAllUrl(user) {
  const codes = await db
    .select()
    .from(urlsTable)
    .where(eq(urlsTable.userId, user.id));

  return codes;
}

export async function deleteUrl(id, user) {
  const [result] = await db
    .delete(urlsTable)
    .where(and(eq(urlsTable.id, id), eq(urlsTable.userId, user.id)))
    .returning({ deletedId: urlsTable.id });

  return result;
}
