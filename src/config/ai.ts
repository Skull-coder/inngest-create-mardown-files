import "dotenv/config";
import OpenAI from "openai";

const OPEN_API_KEY = process.env.OPENAI_API_KEY;

if (!OPEN_API_KEY) {
  throw new Error("OPENAI_API_KEY environment variable is not set");
}

export const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: OPEN_API_KEY,
});