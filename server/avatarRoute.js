// server/avatarRoute.js
import express from "express";

const router = express.Router();

// ⚙️ هذا مثال بسيط يمكن تطويره لاحقًا
router.get("/avatar/video/:id", async (req, res) => {
  const { id } = req.params;
  res.json({
    success: true,
    message: `تم استدعاء الفيديو للأفاتار: ${id}`,
  });
});

export default router;
