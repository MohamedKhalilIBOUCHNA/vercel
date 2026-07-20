"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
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
  ChevronDown,
  Loader2,
  Save,
  Upload,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// ─── Types ───────────────────────────────────────────────────────────────────

interface Category {
  id: string;
  name: string;
  slug: string;
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "")
      .slice(0, 100) || "untitled"
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function NewArticlePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [tags, setTags] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const editorRef = useRef<HTMLDivElement>(null);

  // Fetch categories for the dropdown
  useEffect(() => {
    async function fetchCategories() {
      const supabase = createClient();
      const { data } = await supabase
        .from("kb_categories")
        .select("id, name, slug")
        .order("sort_order", { ascending: true });
      if (data) setCategories(data);
      setLoading(false);
    }
    fetchCategories();
  }, []);

  // WYSIWYG commands execution
  const executeCommand = (command: string, value: string = "") => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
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

  // Sync editor innerHTML to react state
  const handleEditorChange = () => {
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
    }
  };

  // Save or Publish article → INSERT into kb_articles
  async function handleSave(publish: boolean) {
    if (!title.trim() || !content.trim() || content === "<br>") return;
    setSaving(true);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const slug = slugify(title) + "-" + Date.now();
    const tagsArray = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const { data, error } = await supabase
      .from("kb_articles")
      .insert({
        title: title.trim(),
        slug,
        content: content.trim(),
        category_id: categoryId || null,
        tags: tagsArray,
        published: publish,
        author_id: user?.id || null,
      })
      .select()
      .single();

    if (!error && data) {
      router.push(`/dashboard/kb/${data.id}`);
    } else {
      console.error("Error saving article:", error);
      setSaving(false);
    }
  }

  // Toolbar button helper
  const ToolbarButton = ({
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

      {/* ════════ Main editor area ════════ */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar: Cancel / Save / Publish (like Freshdesk) */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-card shrink-0">
          <Link
            href="/dashboard/kb"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/kb"
              className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary transition-colors"
            >
              Cancel
            </Link>
            <button
              onClick={() => handleSave(false)}
              disabled={saving || !title.trim() || !content.trim() || content === "<br>"}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Save className="h-3.5 w-3.5" />
              Save
            </button>
            <button
              onClick={() => handleSave(true)}
              disabled={saving || !title.trim() || !content.trim() || content === "<br>"}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              Publish
            </button>
          </div>
        </div>

        {/* Editor content */}
        <div className="flex-1 overflow-y-auto px-8 py-8">
          <div className="max-w-3xl mx-auto">
            {/* Title input (Freshdesk style — large, bordered) */}
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              className="w-full text-3xl font-bold text-foreground bg-transparent border-2 border-dashed border-border rounded-lg px-5 py-4 placeholder:text-muted-foreground/30 focus:outline-none focus:border-primary/50 transition-colors mb-6"
            />

            {/* Toolbar (Freshdesk style — formatting buttons) */}
            <div className="flex items-center gap-0.5 px-3 py-2 rounded-t-lg border border-border border-b-0 bg-secondary/30 flex-wrap select-none">
              <ToolbarButton icon={Bold} label="Bold" onClick={() => executeCommand("bold")} />
              <ToolbarButton icon={Italic} label="Italic" onClick={() => executeCommand("italic")} />
              <ToolbarButton icon={Underline} label="Underline" onClick={() => executeCommand("underline")} />
              <div className="w-px h-5 bg-border mx-1.5" />
              <ToolbarButton icon={AlignLeft} label="Align Left" onClick={() => executeCommand("justifyLeft")} />
              <ToolbarButton icon={AlignCenter} label="Center" onClick={() => executeCommand("justifyCenter")} />
              <ToolbarButton icon={AlignRight} label="Align Right" onClick={() => executeCommand("justifyRight")} />
              <div className="w-px h-5 bg-border mx-1.5" />
              <ToolbarButton icon={List} label="Bullet List" onClick={() => executeCommand("insertUnorderedList")} />
              <ToolbarButton icon={ListOrdered} label="Numbered List" onClick={() => executeCommand("insertOrderedList")} />
              <div className="w-px h-5 bg-border mx-1.5" />
              <ToolbarButton icon={LinkIcon} label="Insert Link" onClick={handleLinkCommand} />
              <ToolbarButton icon={Image} label="Insert Image" onClick={handleImageCommand} />
              <ToolbarButton icon={Code} label="Preformatted / Code" onClick={() => executeCommand("formatBlock", "pre")} />
            </div>

            {/* Visual contenteditable div */}
            <div
              ref={editorRef}
              contentEditable={true}
              onInput={handleEditorChange}
              data-placeholder="Type your article content here..."
              className="wysiwyg-editor w-full min-h-[400px] rounded-b-lg border border-border bg-background px-5 py-4 text-sm text-foreground leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all overflow-y-auto prose dark:prose-invert max-w-none"
            />
          </div>
        </div>
      </div>

      {/* ════════ Right sidebar: Properties (Freshdesk style) ════════ */}
      <div className="w-[300px] border-l border-border bg-card shrink-0 flex-col overflow-y-auto hidden lg:flex">
        <div className="px-5 py-5 space-y-6">
          {/* Article Properties section */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">
              Article Properties
            </h3>

            <div className="space-y-4">
              {/* Category / Hierarchy select */}
              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block">
                  Select hierarchy <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                  >
                    <option value="">Select hierarchy</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                </div>
                {categories.length === 0 && !loading && (
                  <p className="text-[10px] text-muted-foreground mt-1">
                    No categories yet. Add some via the Supabase Table Editor.
                  </p>
                )}
              </div>

              {/* Tags */}
              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block">
                  Tags
                </label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="Add Tags (comma separated)"
                  className="w-full h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                />
              </div>
            </div>
          </div>

          {/* SEO section */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">
              Search Engine Optimisation
            </h3>
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">
                Title for search engine
              </label>
              <input
                type="text"
                placeholder="SEO title (optional)"
                className="w-full h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
