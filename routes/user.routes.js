import express from "express";
import { eq } from "drizzle-orm";
import { createHmac, randomBytes } from "node:crypto";
import { z } from "zod";

import { db } from "../db/index.js";
import { usersTable } from "../models/index.js";
import { signupPostRequestBodySchema } from "../validation/request.validation.js";

const router = express.Router();

// SIGNUP
router.post("/signup", async (req, res) => {
  const validationResult = await signupPostRequestBodySchema.safeParseAsync(
    req.body,
  );

  if (validationResult.error)
    return res
      .status(400)
      .json({ error: z.treeifyError(validationResult.error) });

  const { firstname, lastname, email, password } = validationResult.data;

  const [existingUser] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, email));

  if (existingUser)
    return res
      .status(400)
      .json({ error: `User with email ${email} already exists!` });

  const salt = randomBytes(256).toString("hex");

  const hashedpassword = createHmac("sha256", salt)
    .update(password)
    .digest("hex");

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

  return res.status(201).json({ status: "success", data: { userId: user.id } });
});

export default router;
