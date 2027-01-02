import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
dotenv.config({ path: "server/.env" });
export const db = new PrismaClient();
