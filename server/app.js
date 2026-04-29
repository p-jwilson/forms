import express from "express";
import cors from "cors";
import {
  PutCommand,
  ScanCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import { db, TABLE_NAME, CATEGORY_INDEX } from "./db.js";

const app = express();

app.use(cors());
app.use(express.json());

const VALID_CATEGORIES = ["school", "work", "personal", "other"];

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalize(value) {
  return String(value || "").trim();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  return /^\d{10}$/.test(phone);
}

function validateSignup(body) {
  const name = normalize(body?.name);
  const email = normalize(body?.email).toLowerCase();
  const phone = normalize(body?.phone).replace(/\D/g, "");
  const category = normalize(body?.category).toLowerCase();

  const errors = {};

  if (name.length < 1 || name.length > 50) {
    errors.name = "Name is required and must be 50 characters or fewer.";
  }

  if (!isValidEmail(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!isValidPhone(phone)) {
    errors.phone = "Phone number must contain exactly 10 digits.";
  }

  if (!VALID_CATEGORIES.includes(category)) {
    errors.category = "Choose a valid category.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { name, email, phone, category },
  };
}

app.get("/signups", async (req, res) => {
  try {
    const result = await db.send(
      new ScanCommand({
        TableName: TABLE_NAME,
      })
    );

    return res.status(200).json(result.Items || []);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to retrieve signups.",
    });
  }
});

app.get("/signups/category/:category", async (req, res) => {
  const category = normalize(req.params.category).toLowerCase();

  if (!VALID_CATEGORIES.includes(category)) {
    return res.status(400).json({
      message: "Invalid category.",
    });
  }

  try {
    const result = await db.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        IndexName: CATEGORY_INDEX,
        KeyConditionExpression: "category = :category",
        ExpressionAttributeValues: {
          ":category": category,
        },
      })
    );

    return res.status(200).json(result.Items || []);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to retrieve signups by category.",
    });
  }
});

app.post("/signups", async (req, res) => {
  const validation = validateSignup(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      message: "Invalid form submission.",
      errors: validation.errors,
    });
  }

  const signup = {
    id: crypto.randomUUID(),
    ...validation.data,
    createdAt: new Date().toISOString(),
  };

  try {
    await delay(5000);

    await db.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: signup,
      })
    );

    return res.status(201).json(signup);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to save signup.",
    });
  }
});

export default app;