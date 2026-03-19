import express from "express";
import { z } from "zod";
import { nanoid } from "nanoid";

import { db } from "../db/index.js";
import { urlsTable } from "../models/url.model.js";
import { shortenPostRequestBodySchema } from "../validation/request.validation.js";

const router = express.Router();

router.post("/shorten", async function (req, res) {
  // 1. Check user is authenticated
  const userId = req.user?.id;

  if (!userId)
    return res
      .status(401)
      .json({ error: `You must be logged in to access this resources` });

  // 2. Validate the input
  const validationResult = await shortenPostRequestBodySchema.safeParseAsync(
    req.body,
  );

  if (validationResult.error)
    return res
      .status(400)
      .json({ error: z.treeifyError(validationResult.error) });

  const { url, code } = validationResult.data;

  // 3. Insert the input into the database

  const shortCode = code ?? nanoid(6);

  const [result] = await db
    .insert(urlsTable)
    .values({
      shortCode,
      targetUrl: url,
      userId: req.user.id,
    })
    .returning({
      id: urlsTable.id,
      shortCode: urlsTable.shortCode,
      targetUrl: urlsTable.targetUrl,
    });

  return res.status(200).json({
    status: "success",
    data: {
      id: result.id,
      shortCode: result.shortCode,
      targetUrl: result.targetUrl,
    },
  });
});

export default router;
