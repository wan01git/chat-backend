const express = require("express");
const router = express.Router();
const chatController = require("../controllers/chatController");
const messageController = require("../controllers/messageController");
const { authenticateToken } = require("../middlewares/auth");
const multer = require("multer");
const upload = multer({ dest: "uploads/" });
const isAgent = require("../middlewares/isAgent");

router.post("/start", chatController.startChat);
router.post(
  "/:chatId/message",
  upload.single("file"),
  messageController.sendMessage
);
router.get("/:chatId/messages", chatController.getChatMessages);
router.get(
  "/pending",
  authenticateToken,
  isAgent,
  chatController.getPendingChats
);

router.get(
  "/active",
  authenticateToken,
  isAgent,
  chatController.getActiveChats
);
router.get("/:chatId/history", authenticateToken, messageController.getHistory);
router.post(
  "/:chatId/accept",
  authenticateToken,
  isAgent,
  chatController.acceptChat
);
router.post(
  "/:chatId/reject",
  authenticateToken,
  isAgent,
  chatController.rejectChat
);
router.post(
  "/:chatId/transfer",
  authenticateToken,
  isAgent,
  chatController.transferChat
);
router.post(
  "/:chatId/invite",
  authenticateToken,
  isAgent,
  chatController.inviteAgent
);
router.post("/:chatId/close", authenticateToken, chatController.closeChat);
// ... outros endpoints: transfer, invite, close

module.exports = router;
