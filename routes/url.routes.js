import express from "express";
import { z } from "zod";
import { nanoid } from "nanoid";

import { shortenPostRequestBodySchema } from "../validation/request.validation.js";
import { ensureAuthenticated } from "../middlewares/auth.middlewares.js";
import { createUrl } from "../services/url.service.js";

const router = express.Router();

router.post("/shorten", ensureAuthenticated, async function (req, res) {
  // 1. Check user is authenticated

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
  const userId = req.user.id;

  const result = await createUrl(shortCode, url, userId);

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
