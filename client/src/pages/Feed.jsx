import { useEffect, useState } from "react";
import { api } from "../api";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState("");
  const [commentText, setCommentText] = useState({});

  const refresh = async () => {
    const { data } = await api.get("/posts");
    setPosts(data);
  };

  useEffect(() => {
    refresh();
  }, []);

  const createPost = async () => {
    if (!content.trim()) return;
    await api.post("/posts", { content });
    setContent("");
    await refresh();
  };

  const toggleLike = async (id) => {
    await api.post(`/posts/${id}/like`);
    await refresh();
  };

  const addComment = async (id) => {
    const text = commentText[id]?.trim();
    if (!text) return;
    await api.post(`/posts/${id}/comment`, { text });
    setCommentText((s) => ({ ...s, [id]: "" }));
    await refresh();
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      {/* Post Composer */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-300 flex-shrink-0"></div>
          <input
            className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <button
            onClick={createPost}
            className="bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700 transition disabled:opacity-50"
            disabled={!content.trim()}
          >
            Post
          </button>
        </div>
      </div>

      {/* Posts */}
      {posts.map((post) => (
        <div key={post._id} className="bg-white rounded-lg shadow p-4">
          {/* Post Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-300"></div>
              <div>
                <div className="font-semibold">
                  {post.user?.name || post.user?.email}
                </div>
                <div className="text-xs text-gray-500">
                  {new Date(post.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          {/* Post Content */}
          <div className="mt-3 text-gray-800 whitespace-pre-wrap">
            {post.content}
          </div>

          {/* Actions */}
          <div className="flex gap-6 mt-4 text-sm text-gray-600">
            <button
              onClick={() => toggleLike(post._id)}
              className="flex items-center gap-1 hover:text-pink-600 transition"
            >
              ❤️ <span>{post.likes?.length || 0}</span>
            </button>
            <span>💬 {post.comments?.length || 0}</span>
          </div>

          {/* Comments */}
          <div className="mt-4 space-y-3">
            {post.comments?.map((c) => (
              <div key={c._id} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0"></div>
                <div className="bg-gray-100 rounded-lg px-3 py-2 flex-1">
                  <div className="text-sm font-medium">
                    {c.user?.name || c.user?.email}
                  </div>
                  <div className="text-sm">{c.text}</div>
                  <div className="text-xs text-gray-400">
                    {new Date(c.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
            ))}

            {/* Add Comment */}
            <div className="flex gap-2 mt-2">
              <input
                className="flex-1 border border-gray-300 rounded-full px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Write a comment…"
                value={commentText[post._id] || ""}
                onChange={(e) =>
                  setCommentText((s) => ({ ...s, [post._id]: e.target.value }))
                }
              />
              <button
                onClick={() => addComment(post._id)}
                className="bg-gray-800 text-white px-3 py-1 rounded-full text-sm hover:bg-gray-900 transition disabled:opacity-50"
                disabled={!commentText[post._id]?.trim()}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
