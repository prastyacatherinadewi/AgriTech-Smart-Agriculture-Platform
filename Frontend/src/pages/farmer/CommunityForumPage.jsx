import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  MessageSquare,
  Pencil,
  Pin,
  Plus,
  Search,
  Send,
  ThumbsUp,
  Trash2
} from "lucide-react";
import { useLocation } from "react-router-dom";
import { Modal } from "../../components/Modal";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import {
  getLocalizedForumCommentBody,
  getLocalizedForumPostContent,
  getLocalizedForumPostTitle
} from "../../utils/demoContentLocalization";
import { formatDateID, formatNumberID } from "../../utils/formatters";
const FORUM_CATEGORIES = [
  "Crop Cultivation",
  "Soil & Compost",
  "Irrigation & Water",
  "Pest Management",
  "Market & Trade"
];
function CommunityForumPage() {
  const { user } = useAuth();
  const { bi, language, tEnum, tStatus } = useLanguage();
  const location = useLocation();
  const isAdminView = user?.role === "admin" || location.pathname.startsWith("/admin/community");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [pinFilter, setPinFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Crop Cultivation");
  const [content, setContent] = useState("");
  const [commentDrafts, setCommentDrafts] = useState({});
  const [togglingLikeId, setTogglingLikeId] = useState(null);
  const [pinningId, setPinningId] = useState(null);
  const [commentingPostId, setCommentingPostId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const loadPosts = async () => {
    setLoading(true);
    setError("");
    try {
      const query = categoryFilter === "All" ? "" : `?category=${encodeURIComponent(categoryFilter)}`;
      const res = await apiRequest(`/forum${query}`);
      setPosts(res.posts);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load community forum.", "Gagal memuat forum komunitas.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadPosts();
  }, [categoryFilter]);
  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (pinFilter === "pinned" && !post.isPinned) return false;
      if (pinFilter === "standard" && post.isPinned) return false;
      if (!q) return true;
      const displayTitle = getLocalizedForumPostTitle(post, language).toLowerCase();
      const displayContent = getLocalizedForumPostContent(post, language).toLowerCase();
      return displayTitle.includes(q) || displayContent.includes(q) || post.title.toLowerCase().includes(q) || post.content.toLowerCase().includes(q) || post.authorName.toLowerCase().includes(q) || (post.authorRegion || "").toLowerCase().includes(q);
    });
  }, [posts, pinFilter, searchQuery, language]);
  const openCreateModal = () => {
    setEditingPost(null);
    setTitle("");
    setCategory("Crop Cultivation");
    setContent("");
    setFormError("");
    setModalOpen(true);
  };
  const openEditModal = (post) => {
    setEditingPost(post);
    setTitle(getLocalizedForumPostTitle(post, language));
    setCategory(post.category);
    setContent(getLocalizedForumPostContent(post, language));
    setFormError("");
    setModalOpen(true);
  };
  const handleSavePost = async (e) => {
    e.preventDefault();
    setFormError("");
    setNotice("");
    setSaving(true);
    try {
      if (editingPost) {
        await apiRequest(`/forum/${editingPost._id}`, {
          method: "PUT",
          body: { title, category, content }
        });
        setNotice(
          bi(
            "Community thread updated successfully.",
            "Topik diskusi komunitas berhasil diperbarui."
          )
        );
      } else {
        await apiRequest("/forum", {
          method: "POST",
          body: { title, category, content }
        });
        setNotice(
          bi(
            "New discussion thread published.",
            "Topik diskusi baru berhasil diterbitkan."
          )
        );
      }
      setEditingPost(null);
      setTitle("");
      setContent("");
      setModalOpen(false);
      await loadPosts();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : bi("Failed to save post.", "Gagal menyimpan topik diskusi.")
      );
    } finally {
      setSaving(false);
    }
  };
  const handleLike = async (postId) => {
    if (togglingLikeId === postId) return;
    setTogglingLikeId(postId);
    setError("");
    try {
      const res = await apiRequest(`/forum/${postId}/like`, {
        method: "POST"
      });
      setPosts((prev) => prev.map((p) => p._id === postId ? res.post : p));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to update like.", "Gagal memperbarui suka.")
      );
    } finally {
      setTogglingLikeId(null);
    }
  };
  const handlePin = async (post) => {
    if (pinningId === post._id) return;
    setPinningId(post._id);
    setError("");
    setNotice("");
    try {
      await apiRequest(`/forum/${post._id}/pin`, { method: "PATCH" });
      setNotice(
        post.isPinned ? bi("Thread unpinned from top.", "Sematan topik dilepas.") : bi("Thread pinned to top.", "Topik disematkan ke bagian atas.")
      );
      await loadPosts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to toggle pin.", "Gagal menyematkan topik.")
      );
    } finally {
      setPinningId(null);
    }
  };
  const handleDeleteConfirmed = async () => {
    if (!deleteTarget) return;
    setDeletingId(deleteTarget._id);
    setDeleteError("");
    setNotice("");
    try {
      await apiRequest(`/forum/${deleteTarget._id}`, { method: "DELETE" });
      setDeleteTarget(null);
      setNotice(
        bi("Discussion thread deleted permanently.", "Topik diskusi berhasil dihapus permanen.")
      );
      await loadPosts();
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : bi("Unable to delete post.", "Gagal menghapus diskusi.")
      );
    } finally {
      setDeletingId(null);
    }
  };
  const handleAddComment = async (e, postId) => {
    e.preventDefault();
    if (commentingPostId === postId) return;
    const body = (commentDrafts[postId] || "").trim();
    if (!body) {
      setError(
        bi("Please enter a comment before sending.", "Silakan tulis komentar sebelum mengirim.")
      );
      return;
    }
    setCommentingPostId(postId);
    setError("");
    try {
      const res = await apiRequest(`/forum/${postId}/comments`, {
        method: "POST",
        body: { body }
      });
      setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
      setPosts((prev) => prev.map((p) => p._id === postId ? res.post : p));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to post comment.", "Gagal mengirim komentar.")
      );
    } finally {
      setCommentingPostId(null);
    }
  };
  const totalComments = posts.reduce((acc, p) => acc + p.comments.length, 0);
  const pinnedCount = posts.filter((p) => p.isPinned).length;
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {isAdminView ? bi("Community Management", "Manajemen Komunitas") : bi("Farmer & Agronomist Community Forum", "Forum Komunitas Petani & Agronom")}
          </h2>
          <p className="text-sm text-slate-600">
            {isAdminView ? bi(
    "Moderate community threads, edit topic details, pin announcements, and remove inappropriate discussions.",
    "Moderasi diskusi komunitas, ubah kategori atau isi topik, sematkan pengumuman penting, dan hapus konten yang tidak sesuai."
  ) : bi(
    "Exchange cultivation insights, irrigation techniques, soil amendments, and regional field notes.",
    "Berbagi wawasan budidaya, teknik irigasi, perbaikan tanah, dan catatan lapangan daerah."
  )}
          </p>
        </div>

        <button
    type="button"
    onClick={openCreateModal}
    className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
  >
          <Plus className="h-4 w-4" />
          <span>
            {isAdminView ? bi("Add Announcement / Thread", "Tambah Topik Diskusi") : bi("New Discussion", "Diskusi Baru")}
          </span>
        </button>
      </div>

      {isAdminView ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">
              {bi("Total Threads", "Total Topik Diskusi")}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
              {formatNumberID(posts.length, 0)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">
              {bi("Pinned Announcements", "Topik Disematkan")}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-800">
              {formatNumberID(pinnedCount, 0)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">
              {bi("Total Member Replies", "Total Balasan Anggota")}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
              {formatNumberID(totalComments, 0)}
            </div>
          </div>
        </div> : null}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
        <div className="flex flex-wrap items-center gap-1">
          {["All", ...FORUM_CATEGORIES].map((cat) => <button
    key={cat}
    type="button"
    onClick={() => setCategoryFilter(cat)}
    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${categoryFilter === cat ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
  >
              {cat === "All" ? bi("All", "Semua") : tEnum("forumCategory", cat)}
            </button>)}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
            <input
    type="search"
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    placeholder={bi(
      "Search topic, author, or region...",
      "Cari topik, penulis, atau wilayah..."
    )}
    className="w-56 rounded-lg border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <select
    aria-label={bi("Filter by pin status", "Filter status sematan")}
    value={pinFilter}
    onChange={(e) => setPinFilter(e.target.value)}
    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-emerald-700 focus:outline-none"
  >
            <option value="all">{bi("All Status", "Semua Status")}</option>
            <option value="pinned">{bi("Pinned Only", "Disematkan Saja")}</option>
            <option value="standard">{bi("Standard Threads", "Diskusi Biasa")}</option>
          </select>
        </div>
      </div>

      {notice ? <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div> : null}

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="space-y-4">
          {[1, 2].map((i) => <div key={i} className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white" />)}
        </div> : filteredPosts.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            {bi("No forum threads found", "Belum ada topik diskusi yang sesuai")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {bi(
    "Adjust your category/search filters or create a new community thread.",
    "Ubah filter kategori atau pencarian, atau buat topik diskusi baru."
  )}
          </p>
        </div> : <div className="space-y-4">
          {filteredPosts.map((post) => {
    const isLiked = user ? post.likes.includes(user.id) : false;
    const canModify = user?.role === "admin" || post.authorId === user?.id;
    return <article key={post._id} className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      {post.isPinned ? <span className="mr-2 font-semibold text-emerald-800">
                          {bi("Pinned", "Disematkan")} ·
                        </span> : null}
                      {tEnum("forumCategory", post.category)} · {post.authorName} (
                      {tStatus(post.authorRole)}) · {post.authorRegion} ·{" "}
                      <span className="font-mono tabular-nums">
                        {formatDateID(post.createdAt, userTz)}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                      {getLocalizedForumPostTitle(post, language)}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
      type="button"
      disabled={togglingLikeId === post._id}
      onClick={() => void handleLike(post._id)}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 ${isLiked ? "border-emerald-700 bg-emerald-50 text-emerald-800" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span className="font-mono tabular-nums">
                        {formatNumberID(post.likes.length, 0)}
                      </span>
                    </button>

                    {user?.role === "admin" ? <button
      type="button"
      disabled={pinningId === post._id}
      onClick={() => void handlePin(post)}
      title={post.isPinned ? bi("Unpin thread", "Lepas sematan") : bi("Pin thread", "Sematkan topik")}
      aria-label={post.isPinned ? bi("Unpin thread", "Lepas sematan") : bi("Pin thread", "Sematkan topik")}
      className={`rounded-lg border p-1.5 disabled:opacity-50 ${post.isPinned ? "border-emerald-700 bg-emerald-50 text-emerald-800" : "border-slate-200 text-slate-500 hover:bg-slate-50"}`}
    >
                        <Pin className="h-4 w-4" />
                      </button> : null}

                    {canModify ? <button
      type="button"
      onClick={() => openEditModal(post)}
      title={bi("Edit thread", "Ubah topik")}
      aria-label={bi("Edit thread", "Ubah topik")}
      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
    >
                        <Pencil className="h-4 w-4" />
                      </button> : null}

                    {canModify ? <button
      type="button"
      disabled={deletingId === post._id}
      onClick={() => {
        setDeleteError("");
        setDeleteTarget(post);
      }}
      title={bi("Delete thread", "Hapus topik")}
      aria-label={bi("Delete thread", "Hapus topik")}
      className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
    >
                        <Trash2 className="h-4 w-4" />
                      </button> : null}
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  {getLocalizedForumPostContent(post, language)}
                </p>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>
                      {formatNumberID(post.comments.length, 0)} {bi("Comments", "Komentar")}
                    </span>
                  </div>

                  {post.comments.length > 0 ? <div className="mb-4 space-y-2.5">
                      {post.comments.map((comment) => <div
      key={comment._id}
      className="rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-sm"
    >
                          <div className="flex items-center justify-between text-xs text-slate-500">
                            <span className="font-semibold text-slate-800">
                              {comment.authorName} ({tStatus(comment.authorRole)})
                            </span>
                            <span className="font-mono tabular-nums">
                              {formatDateID(comment.createdAt, userTz)}
                            </span>
                          </div>
                          <p className="mt-1 text-slate-700">
                            {getLocalizedForumCommentBody(comment, language)}
                          </p>
                        </div>)}
                    </div> : null}

                  <form
      onSubmit={(e) => void handleAddComment(e, post._id)}
      className="flex gap-2"
    >
                    <input
      type="text"
      value={commentDrafts[post._id] || ""}
      onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [post._id]: e.target.value }))}
      placeholder={bi(
        "Write a helpful reply...",
        "Tulis balasan yang bermanfaat..."
      )}
      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
    />
                    <button
      type="submit"
      disabled={commentingPostId === post._id}
      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {commentingPostId === post._id ? bi("Sending...", "Mengirim...") : bi("Reply", "Balas")}
                      </span>
                    </button>
                  </form>
                </div>
              </article>;
  })}
        </div>}

      <Modal
    open={modalOpen}
    onClose={() => {
      setModalOpen(false);
      setEditingPost(null);
    }}
    title={editingPost ? bi("Edit Community Discussion", "Ubah Diskusi Komunitas") : bi("Start Community Discussion", "Mulai Diskusi Komunitas")}
    subtitle={editingPost ? bi(
      "Update thread title, category, or content.",
      "Perbarui judul, kategori, atau isi topik diskusi."
    ) : bi(
      "Share field experiences or ask questions across the AgriTech network.",
      "Bagikan pengalaman lapangan atau ajukan pertanyaan ke seluruh jaringan AgriTech."
    )}
  >
        <form onSubmit={handleSavePost} className="space-y-4">
          {formError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {formError}
            </div> : null}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Topic Title", "Judul Topik")}
            </label>
            <input
    type="text"
    required
    minLength={3}
    value={title}
    onChange={(e) => setTitle(e.target.value)}
    placeholder={bi(
      "e.g. Organic pest control in paddy rice fields",
      "cth. Pengendalian hama wereng organik di lahan sawah"
    )}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Category", "Kategori")}
            </label>
            <select
    value={category}
    onChange={(e) => setCategory(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
              {FORUM_CATEGORIES.map((c) => <option key={c} value={c}>
                  {tEnum("forumCategory", c)}
                </option>)}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Details", "Detail Diskusi")}
            </label>
            <textarea
    rows={4}
    required
    minLength={5}
    value={content}
    onChange={(e) => setContent(e.target.value)}
    placeholder={bi(
      "Describe field conditions, crop stages, or lessons learned...",
      "Jelaskan kondisi lahan, fase tanaman, atau pengalaman lapangan..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
    type="button"
    onClick={() => {
      setModalOpen(false);
      setEditingPost(null);
    }}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
  >
              {bi("Cancel", "Batal")}
            </button>
            <button
    type="submit"
    disabled={saving}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
              {saving ? bi("Saving...", "Menyimpan...") : editingPost ? bi("Save Changes", "Simpan Perubahan") : bi("Publish Thread", "Terbitkan Diskusi")}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
    open={Boolean(deleteTarget)}
    onClose={() => {
      setDeleteError("");
      setDeleteTarget(null);
    }}
    title={bi("Delete Discussion Thread", "Hapus Topik Diskusi")}
    subtitle={deleteTarget ? getLocalizedForumPostTitle(deleteTarget, language) : ""}
  >
        <div className="space-y-4">
          {deleteError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {deleteError}
            </div> : null}
          <p className="text-sm text-slate-600">
            {bi(
    "Are you sure you want to delete this forum discussion and all of its comments?",
    "Apakah Anda yakin ingin menghapus topik diskusi ini beserta seluruh komentarnya?"
  )}
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button
    type="button"
    disabled={Boolean(deletingId)}
    onClick={() => {
      setDeleteError("");
      setDeleteTarget(null);
    }}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
  >
              {bi("Cancel", "Batal")}
            </button>
            <button
    type="button"
    disabled={Boolean(deletingId)}
    onClick={() => void handleDeleteConfirmed()}
    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
  >
              {deletingId ? bi("Deleting...", "Menghapus...") : bi("Delete", "Hapus")}
            </button>
          </div>
        </div>
      </Modal>
    </div>;
}
export {
  CommunityForumPage
};
