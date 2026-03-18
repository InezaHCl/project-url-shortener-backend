import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { usersTable } from "../models/index.js";

export async function getUserByEmail(email) {
  const [existingUser] = await db
    .select({
      id: usersTable.id,
      firstname: usersTable.firstname,
      lastname: usersTable.lastname,
      email: usersTable.email,

      //   For Login Authentication
      salt: usersTable.salt,
      hashedPassword: usersTable.password,
    })
    .from(usersTable)
    .where(eq(usersTable.email, email));

  return existingUser;
}

export async function createUser(
  firstname,
  lastname,
  email,
  salt,
  hashedpassword,
) {
  const [user] = await db
    .insert(usersTable)
    .values({
      email,
      firstname,
      lastname,
      password: hashedpassword,
      salt,
    })
    .returning({ id: usersTable.id });

  return user;
}
