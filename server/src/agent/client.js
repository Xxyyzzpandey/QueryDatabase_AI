import { ChatGroq } from "@langchain/groq";
import env from "dotenv"
env.config();

const grokClient = new ChatGroq({
  apiKey: process.env.GROQ_API_KEY,
  model: "llama-3.3-70b-versatile",
  temperature: 0.1,
});

export { grokClient };