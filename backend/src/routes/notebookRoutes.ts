import express from "express";
import requireAuth from "../middleware/authMiddleware";
import {
    listNotebooks,
    getNotebook,
    createNotebook,
    updateNotebook,
    deleteNotebook,
} from "../controllers/notebookController";
import {
    addPage,
    getPage,
    updatePage,
    reorderPages,
    deletePage,
} from "../controllers/pageController";

const router = express.Router();

router.use(requireAuth);

router.get("/", listNotebooks);
router.post("/", createNotebook);
router.get("/:id", getNotebook);
router.patch("/:id", updateNotebook);
router.delete("/:id", deleteNotebook);

router.post("/:id/pages", addPage);
router.patch("/:id/pages/reorder", reorderPages); // must stay above /:id/pages/:pageId
router.get("/:id/pages/:pageId", getPage);
router.patch("/:id/pages/:pageId", updatePage);
router.delete("/:id/pages/:pageId", deletePage);

export default router;