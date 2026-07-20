"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Save,
  X,
  Loader2,
  ChevronDown,
  BookOpen,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link as LinkIcon,
  Image,
  Code,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// ─── Types ───────────────────────────────────────────────────────────────────

interface Article {
  id: string;
  title: string;
  slug: string;
  content: string;
  tags: string[];
  published: boolean;
  view_count: number;
  helpful_count: number;
  not_helpful_count: number;
  category_id: string | null;
  author_id: string | null;
  created_at: string;
  updated_at: string;
  category?: { id: string; name: string } | null;
  author?: { full_name: string | null } | null;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function ArticleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const articleId = params.id as string;

  const [article, setArticle] = useState<Article | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editCategoryId, setEditCategoryId] = useState<string>("");
  const [editTags, setEditTags] = useState("");
  const [editPublished, setEditPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [userRole, setUserRole] = useState<string>("customer");

  const editorRef = useRef<HTMLDivElement>(null);

  // ── Fetch article + categories ────────────────────────────────────────────
  useEffect(() => {
    fetchData();
  }, [articleId]);

  async function fetchData() {
    setLoading(true);
    const supabase = createClient();

    // Fetch user profile and role
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      if (profile) setUserRole(profile.role);
    }

    const { data: artData } = await supabase
      .from("kb_articles")
      .select(
        `*, category:kb_categories(id, name), author:profiles(full_name)`
      )
      .eq("id", articleId)
      .single();

    if (artData) {
      setArticle(artData as Article);
      setEditTitle(artData.title);
      setEditContent(artData.content);
      setEditCategoryId(artData.category_id || "");
      setEditTags((artData.tags || []).join(", "));
      setEditPublished(artData.published);
    }

    const { data: catData } = await supabase
      .from("kb_categories")
      .select("id, name, slug")
      .order("sort_order", { ascending: true });
    if (catData) setCategories(catData);

    setLoading(false);
  }

  // WYSIWYG commands execution
  const executeCommand = (command: string, value: string = "") => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      setEditContent(editorRef.current.innerHTML);
    }
  };

  const handleLinkCommand = () => {
    const url = prompt("Enter link URL:");
    if (url) executeCommand("createLink", url);
  };

  const handleImageCommand = () => {
    const url = prompt("Enter image URL:");
    if (url) executeCommand("insertImage", url);
  };

  const handleEditorChange = () => {
    if (editorRef.current) {
      setEditContent(editorRef.current.innerHTML);
    }
  };

  // ── Save edits → UPDATE kb_articles ───────────────────────────────────────
  async function handleSave() {
    if (!article || !editTitle.trim() || !editContent.trim() || editContent === "<br>") return;
    setSaving(true);

    const supabase = createClient();
    const tagsArray = editTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    await supabase
      .from("kb_articles")
      .update({
        title: editTitle.trim(),
        content: editContent.trim(),
        category_id: editCategoryId || null,
        tags: tagsArray,
        published: editPublished,
      })
      .eq("id", article.id);

    setIsEditing(false);
    await fetchData();
    setSaving(false);
  }

  // ── Delete article → DELETE from kb_articles ──────────────────────────────
  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this article?")) return;
    const supabase = createClient();
    await supabase.from("kb_articles").delete().eq("id", articleId);
    router.push("/dashboard/kb");
  }

  // ── Toggle publish status ─────────────────────────────────────────────────
  async function handleTogglePublish() {
    if (!article) return;
    const supabase = createClient();
    await supabase
      .from("kb_articles")
      .update({ published: !article.published })
      .eq("id", article.id);
    fetchData();
  }

  // ── Cancel edit ───────────────────────────────────────────────────────────
  function cancelEdit() {
    if (!article) return;
    setIsEditing(false);
    setEditTitle(article.title);
    setEditContent(article.content);
    setEditCategoryId(article.category_id || "");
    setEditTags((article.tags || []).join(", "));
    setEditPublished(article.published);
  }

  // ── Loading / Error ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading article...</span>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] gap-3">
        <BookOpen className="h-12 w-12 text-muted-foreground/30" />
        <p className="text-lg font-medium text-muted-foreground">
          Article not found
        </p>
        <Link
          href="/dashboard/kb"
          className="text-sm text-primary hover:text-primary/80 font-medium"
        >
          ← Back to Knowledge Base
        </Link>
      </div>
    );
  }

  // Toolbar button helper
  const ToolbarBtn = ({
    icon: Icon,
    label,
    onClick,
  }: {
    icon: any;
    label: string;
    onClick: () => void;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
      title={label}
    >
      <Icon className="h-4 w-4" />
    </button>
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden -m-4 sm:-m-6 lg:-m-8">
      {/* ════════ Style overlay for contenteditable placeholder ════════ */}
      <style>{`
        .wysiwyg-editor:empty::before {
          content: attr(data-placeholder);
          color: #6b7280;
          opacity: 0.4;
          pointer-events: none;
          display: block;
        }
      `}</style>

      {/* ════════ Main content ════════ */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-card shrink-0">
          <Link
            href="/dashboard/kb"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <div className="flex items-center gap-2">
            {userRole === "admin" && (
              isEditing ? (
                <>
                  <button
                    onClick={cancelEdit}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:bg-secondary transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving || !editTitle.trim() || !editContent.trim() || editContent === "<br>"}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-40 transition-colors"
                  >
                    {saving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    Save
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-secondary transition-colors"
                  >
                    <Edit className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    title="Delete article"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </>
              )
            )}
          </div>
        </div>

        {/* Article view / editor */}
        <div className="flex-1 overflow-y-auto">
          {/* Green progress bar for published articles (Freshdesk style) */}
          {article.published && <div className="h-1 bg-emerald-500 w-full" />}

          <div className="max-w-3xl mx-auto px-8 py-8">
            {isEditing ? (
              /* ── Edit mode ── */
              <>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full text-3xl font-bold text-foreground bg-transparent border-2 border-dashed border-border rounded-lg px-5 py-4 placeholder:text-muted-foreground/30 focus:outline-none focus:border-primary/50 transition-colors mb-6"
                />

                {/* Toolbar */}
                <div className="flex items-center gap-0.5 px-3 py-2 rounded-t-lg border border-border border-b-0 bg-secondary/30 flex-wrap select-none">
                  <ToolbarBtn icon={Bold} label="Bold" onClick={() => executeCommand("bold")} />
                  <ToolbarBtn icon={Italic} label="Italic" onClick={() => executeCommand("italic")} />
                  <ToolbarBtn icon={Underline} label="Underline" onClick={() => executeCommand("underline")} />
                  <div className="w-px h-5 bg-border mx-1.5" />
                  <ToolbarBtn icon={AlignLeft} label="Align Left" onClick={() => executeCommand("justifyLeft")} />
                  <ToolbarBtn icon={AlignCenter} label="Center" onClick={() => executeCommand("justifyCenter")} />
                  <ToolbarBtn icon={AlignRight} label="Align Right" onClick={() => executeCommand("justifyRight")} />
                  <div className="w-px h-5 bg-border mx-1.5" />
                  <ToolbarBtn icon={List} label="Bullet List" onClick={() => executeCommand("insertUnorderedList")} />
                  <ToolbarBtn icon={ListOrdered} label="Numbered List" onClick={() => executeCommand("insertOrderedList")} />
                  <div className="w-px h-5 bg-border mx-1.5" />
                  <ToolbarBtn icon={LinkIcon} label="Link" onClick={handleLinkCommand} />
                  <ToolbarBtn icon={Image} label="Image" onClick={handleImageCommand} />
                  <ToolbarBtn icon={Code} label="Code Block" onClick={() => executeCommand("formatBlock", "pre")} />
                </div>

                <div
                  ref={editorRef}
                  contentEditable={true}
                  onInput={handleEditorChange}
                  dangerouslySetInnerHTML={{ __html: editContent }}
                  data-placeholder="Type article content..."
                  className="wysiwyg-editor w-full min-h-[400px] rounded-b-lg border border-border bg-background px-5 py-4 text-sm text-foreground leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all overflow-y-auto prose dark:prose-invert max-w-none"
                />
              </>
            ) : (
              /* ── View mode ── */
              <>
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  {article.title}
                </h1>
                <hr className="border-primary/30 mb-6" />
                <div 
                  className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap prose dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: article.content }}
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* ════════ Right sidebar: Article Properties (Freshdesk style) ════════ */}
      <div className="w-[300px] border-l border-border bg-card shrink-0 flex-col overflow-y-auto hidden lg:flex">
        <div className="px-5 py-5 space-y-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Article Properties
          </h3>

          {/* Published / Draft status badge */}
          <div>
            <button
              onClick={userRole === "admin" ? handleTogglePublish : undefined}
              className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold border transition-colors ${
                article.published
                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                  : "bg-amber-500/10 text-amber-500 border-amber-500/20"
              } ${
                userRole === "admin"
                  ? "cursor-pointer hover:bg-emerald-500/20"
                  : "cursor-default opacity-85"
              }`}
            >
              {article.published ? "Published" : "Draft"}
            </button>
            <p className="text-[11px] text-muted-foreground mt-2">
              Last published{" "}
              {new Date(article.updated_at).toLocaleDateString("en-US", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          {/* Author */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 block">
              Author
            </label>
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                {(article.author?.full_name || "?").charAt(0).toUpperCase()}
              </div>
              <span className="text-sm text-primary font-medium">
                {article.author?.full_name || "Unknown"}
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Created on{" "}
              {new Date(article.created_at).toLocaleDateString("en-US", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          {/* Location / Category */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 block">
              Location
            </label>
            {isEditing ? (
              <div className="space-y-2">
                <div className="relative">
                  <select
                    value={editCategoryId}
                    onChange={(e) => setEditCategoryId(e.target.value)}
                    className="w-full h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                  >
                    <option value="">No category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Category</p>
                <p className="text-sm text-primary font-medium">
                  {article.category?.name || "Uncategorized"}
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Visible in: helppage
                </p>
                <p className="text-xs text-muted-foreground">
                  Visible to: All Users
                </p>
              </div>
            )}
          </div>

          {/* Tags */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 block">
              Tags
            </label>
            {isEditing ? (
              <input
                type="text"
                value={editTags}
                onChange={(e) => setEditTags(e.target.value)}
                placeholder="Comma separated tags"
                className="w-full h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
              />
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {article.tags && article.tags.length > 0 ? (
                  article.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded text-xs bg-secondary text-muted-foreground border border-border"
                    >
                      {tag}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-muted-foreground/60">
                    No tags
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Publish toggle in edit mode */}
          {isEditing && (
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editPublished}
                  onChange={(e) => setEditPublished(e.target.checked)}
                  className="h-4 w-4 rounded border-border accent-primary"
                />
                <span className="text-sm text-foreground">
                  Publish this article
                </span>
              </label>
            </div>
          )}

          {/* SEO section */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Search Engine Optimisation
            </h3>
            <p className="text-[11px] text-muted-foreground uppercase tracking-wide mb-1">
              Title for Search Engine
            </p>
            <p className="text-sm text-foreground">{article.title}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
