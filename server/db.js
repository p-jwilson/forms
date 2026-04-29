import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "us-east-1",
});

export const db = DynamoDBDocumentClient.from(client);
export const TABLE_NAME = process.env.TABLE_NAME || "FormSubmissions";
export const CATEGORY_INDEX = process.env.CATEGORY_INDEX || "category-index";