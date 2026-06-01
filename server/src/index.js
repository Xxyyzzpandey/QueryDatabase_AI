import express from "express";
import dotenv from "dotenv";
import {router} from "./route/route.api.js";
import { connectMainDatabase } from "./Database/connectMainDb.js";
import cors from "cors"
import cookieParser from "cookie-parser"

dotenv.config();

const app = express();
app.use(cookieParser()); 

app.use(cors({
  origin: process.env.FRONTEND_URL,
  secure: true,
  sameSite: 'none',
  credentials: true 
}));

app.use(express.json());
connectMainDatabase();
app.use("/api", router);

app.listen(3002, () => {
  console.log("Server listening on port 3000...");
});