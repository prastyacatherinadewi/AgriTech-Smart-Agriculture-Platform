import { Router } from "express";
import {
  addForumComment,
  createForumPost,
  deleteForumPost,
  listForumPosts,
  toggleLikeForumPost,
  togglePinForumPost,
  updateForumPost
} from "../controllers/forumController.js";
import { authenticateToken, authorizeRole, ownershipCheck } from "../middleware/auth.js";
import { ForumPost } from "../models/ForumPost.js";
const router = Router();
router.use(authenticateToken, authorizeRole("farmer", "admin", "user"));
router.get("/", listForumPosts);
router.post("/", createForumPost);
router.put("/:id", ownershipCheck(ForumPost, "authorId"), updateForumPost);
router.post("/:id/comments", addForumComment);
router.post("/:id/like", toggleLikeForumPost);
router.patch("/:id/pin", authorizeRole("admin"), togglePinForumPost);
router.delete("/:id", ownershipCheck(ForumPost, "authorId"), deleteForumPost);
var stdin_default = router;
export {
  stdin_default as default
};
