import "dotenv/config";
import express from "express";
import { z } from "zod";

import {
  signupPostRequestBodySchema,
  loginPostRequestBodySchema,
} from "../validation/request.validation.js";
import { hashPasswordWithSalt } from "../utils/hash.js";
import { getUserByEmail, createUser } from "../services/user.service.js";
import { createdUserToken } from "../utils/token.js";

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

  const existingUser = await getUserByEmail(email);

  if (existingUser)
    return res
      .status(400)
      .json({ error: `User with email ${email} already exists!` });

  const { salt, password: hashedpassword } = hashPasswordWithSalt(password);

  const user = await createUser(
    firstname,
    lastname,
    email,
    salt,
    hashedpassword,
  );

  return res.status(201).json({ status: "success", data: { userId: user.id } });
});

// SIGNIN
router.post("/login", async (req, res) => {
  const validationResult = await loginPostRequestBodySchema.safeParseAsync(
    req.body,
  );

  if (validationResult.error)
    return res
      .status(400)
      .json({ error: z.treeifyError(validationResult.error) });

  const { email, password } = validationResult.data;

  const existingUser = await getUserByEmail(email);

  if (!existingUser)
    return res
      .status(404)
      .json({ error: `User with email ${email} doesn't exist!` });

  const salt = existingUser.salt;

  const { password: hashedpassword } = hashPasswordWithSalt(password, salt);

  if (hashedpassword !== existingUser.hashedPassword)
    return res.status(400).json({ error: `Invalid password!` });

  const token = await createdUserToken({ id: existingUser.id });

  return res.status(200).json({ status: "success", token });
});

export default router;
