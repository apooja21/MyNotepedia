import express from "express";
import requireAuth from "../middleware/authMiddleware";
import { uploadAsset, getAsset } from "../controllers/assetController";

const router = express.Router();

router.use(requireAuth);

// The image arrives as the raw request body, so no multipart library is needed
router.post(
    "/",
    express.raw({ type: ["image/png", "image/jpeg", "image/gif", "image/webp"], limit: "8mb" }),
    uploadAsset
);
router.get("/:id", getAsset);

export default router;