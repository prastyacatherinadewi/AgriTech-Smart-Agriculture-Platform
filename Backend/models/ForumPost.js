import mongoose, { Schema } from "mongoose";
const ForumCommentSchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    authorName: { type: String, required: true, trim: true },
    authorRole: { type: String, enum: ["admin", "farmer", "user"], required: true },
    body: { type: String, required: true, trim: true, maxlength: 800 },
    bodyEn: { type: String, trim: true, maxlength: 800 },
    bodyId: { type: String, trim: true, maxlength: 800 },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);
const ForumPostSchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    authorName: { type: String, required: true, trim: true },
    authorRole: { type: String, enum: ["admin", "farmer", "user"], required: true },
    authorRegion: { type: String, trim: true, default: "Kota Bandung, Jawa Barat" },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 180 },
    titleEn: { type: String, trim: true, maxlength: 180 },
    titleId: { type: String, trim: true, maxlength: 180 },
    category: {
      type: String,
      enum: [
        "Crop Cultivation",
        "Soil & Compost",
        "Irrigation & Water",
        "Pest Management",
        "Market & Trade"
      ],
      default: "Crop Cultivation",
      index: true
    },
    content: { type: String, required: true, trim: true, minlength: 5, maxlength: 2500 },
    contentEn: { type: String, trim: true, maxlength: 2500 },
    contentId: { type: String, trim: true, maxlength: 2500 },
    isPinned: { type: Boolean, default: false },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    comments: { type: [ForumCommentSchema], default: [] }
  },
  {
    timestamps: true,
    collection: "forumposts"
  }
);
ForumPostSchema.index({ isPinned: -1, createdAt: -1 });
const ForumPost = mongoose.model("ForumPost", ForumPostSchema);
export {
  ForumPost
};
