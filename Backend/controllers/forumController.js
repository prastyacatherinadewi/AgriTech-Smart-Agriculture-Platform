import mongoose from "mongoose";
import { ForumPost } from "../models/ForumPost.js";
import { Notification } from "../models/Notification.js";
import { cleanString, isValidObjectId } from "../utils/sanitize.js";
const VALID_CATEGORIES = [
  "Crop Cultivation",
  "Soil & Compost",
  "Irrigation & Water",
  "Pest Management",
  "Market & Trade"
];
async function listForumPosts(req, res) {
  const category = cleanString(req.query.category, 60);
  const filter = {};
  if (category && VALID_CATEGORIES.includes(category)) {
    filter.category = category;
  }
  const posts = await ForumPost.find(filter).sort({ isPinned: -1, createdAt: -1 }).lean();
  res.json({ posts });
}
async function createForumPost(req, res) {
  const title = cleanString(req.body.title, 180);
  const content = cleanString(req.body.content, 2500);
  const category = cleanString(req.body.category, 60);
  if (!title || title.length < 3) {
    res.status(400).json({ message: "Post title must be at least 3 characters." });
    return;
  }
  if (!content || content.length < 5) {
    res.status(400).json({ message: "Post content must be at least 5 characters." });
    return;
  }
  if (!VALID_CATEGORIES.includes(category)) {
    res.status(400).json({ message: "Please select a valid forum category." });
    return;
  }
  const post = await ForumPost.create({
    authorId: req.user.id,
    authorName: req.user.name,
    authorRole: req.user.role,
    authorRegion: req.user.region,
    title,
    category,
    content
  });
  res.status(201).json({ post });
}
async function updateForumPost(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid post ID." });
    return;
  }
  const title = cleanString(req.body.title, 180);
  const content = cleanString(req.body.content, 2500);
  const category = cleanString(req.body.category, 60);
  if (!title || title.length < 3) {
    res.status(400).json({ message: "Post title must be at least 3 characters." });
    return;
  }
  if (!content || content.length < 5) {
    res.status(400).json({ message: "Post content must be at least 5 characters." });
    return;
  }
  if (!VALID_CATEGORIES.includes(category)) {
    res.status(400).json({ message: "Please select a valid forum category." });
    return;
  }
  const post = await ForumPost.findByIdAndUpdate(
    id,
    {
      $set: { title, category, content },
      $unset: { titleEn: "", titleId: "", contentEn: "", contentId: "" }
    },
    { new: true, runValidators: true }
  ).lean();
  if (!post) {
    res.status(404).json({ message: "Forum post not found." });
    return;
  }
  res.json({ post });
}
async function addForumComment(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid post ID." });
    return;
  }
  const body = cleanString(req.body.body, 800);
  if (!body) {
    res.status(400).json({ message: "Comment text is required." });
    return;
  }
  const post = await ForumPost.findByIdAndUpdate(
    id,
    {
      $push: {
        comments: {
          authorId: new mongoose.Types.ObjectId(req.user.id),
          authorName: req.user.name,
          authorRole: req.user.role,
          body,
          createdAt: /* @__PURE__ */ new Date()
        }
      }
    },
    { new: true }
  ).lean();
  if (!post) {
    res.status(404).json({ message: "Forum post not found." });
    return;
  }
  if (post.authorId.toString() !== req.user.id) {
    await Notification.create({
      userId: post.authorId,
      category: "Community",
      title: `New reply on "${post.title}"`,
      message: `${req.user.name} commented on your community forum thread.`
    });
  }
  res.json({ post });
}
async function toggleLikeForumPost(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid post ID." });
    return;
  }
  const post = await ForumPost.findById(id);
  if (!post) {
    res.status(404).json({ message: "Forum post not found." });
    return;
  }
  const userObjId = new mongoose.Types.ObjectId(req.user.id);
  const alreadyLiked = post.likes.some((l) => l.toString() === req.user.id);
  const update = alreadyLiked ? { $pull: { likes: userObjId } } : { $addToSet: { likes: userObjId } };
  const updated = await ForumPost.findByIdAndUpdate(id, update, { new: true }).lean();
  res.json({ post: updated });
}
async function togglePinForumPost(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid post ID." });
    return;
  }
  const post = await ForumPost.findById(id);
  if (!post) {
    res.status(404).json({ message: "Forum post not found." });
    return;
  }
  post.isPinned = !post.isPinned;
  await post.save();
  res.json({ post });
}
async function deleteForumPost(req, res) {
  const { id } = req.params;
  await ForumPost.deleteOne({ _id: id });
  res.json({ message: "Forum post deleted." });
}
export {
  addForumComment,
  createForumPost,
  deleteForumPost,
  listForumPosts,
  toggleLikeForumPost,
  togglePinForumPost,
  updateForumPost
};
