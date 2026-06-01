import express from "express"
import { signup } from "../controller/controller.userauth.js";
import { signin } from "../controller/controller.userauth.js";
import { signout } from "../controller/controller.userauth.js";
import { handleDatabaseConnection } from "../controller/controller.connect.js";
import { handleNaturalLanguageQuery } from "../controller/controller.query.js";
import { handleHumanApprovalAction } from "../controller/controller.action.js";
import { initializeChatSession } from "../controller/controller.chat.js";
import { getUserChatSessions } from "../controller/controller.chat.js";
import { updateDatabaseSchema } from "../controller/controller.updatadbmap.js";
import { testDatabaseConnection } from "../controller/controller.testConnection.js";
import { getConnectedDatabases } from "../controller/controller.allDb.js";
import { getDatabaseSchemaById } from "../controller/controller.connect.js";
import { getThreadMessageHistory } from "../controller/controller.chat.js";

const router=express.Router();

router.post("/signup",signup);
router.post("/signin",signin);
router.post("signout",signout)


router.post('/connect', handleDatabaseConnection);

router.post("/chat/init", initializeChatSession);

router.post('/query', handleNaturalLanguageQuery);

router.post('/action', handleHumanApprovalAction);


router.get("/chat/list/:userId", getUserChatSessions);

router.post("/db/update", updateDatabaseSchema);

router.post("/db/testconnection",testDatabaseConnection);
router.get("/db/list/:userId", getConnectedDatabases);
router.get("/session/:userId",getUserChatSessions);
router.get("/db/schema/:dbId", getDatabaseSchemaById);
router.get("/session/chat/:threadId",getThreadMessageHistory)

export{ router};