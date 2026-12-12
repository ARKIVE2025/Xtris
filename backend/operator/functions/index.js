"use strict";
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { createHandler } = require("./lib/operator");

const GROQ_API_KEY = defineSecret("GROQ_API_KEY");

exports.xtrixOperator = onRequest(
  {
    region: "us-central1",
    secrets: [GROQ_API_KEY],
    timeoutSeconds: 10,
    memory: "256MiB",
    maxInstances: 2
  },
  createHandler({ getApiKey: () => GROQ_API_KEY.value() })
);
