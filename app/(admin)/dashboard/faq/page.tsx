"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  MessageCircleQuestion,
  X,
  Loader2,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  GripVertical,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// ─── Types ───────────────────────────────────────────────────────────────────

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string | null;
  sort_order: number;
  published: boolean;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function AdminFAQPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [userRole, setUserRole] = useState<string>("customer");

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null);
  const [formQuestion, setFormQuestion] = useState("");
  const [formAnswer, setFormAnswer] = useState("");
  const [formCategory, setFormCategory] = useState("");
  const [formPublished, setFormPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  // ── Fetch FAQs from Supabase ──────────────────────────────────────────────
  useEffect(() => {
    fetchFaqs();
  }, []);

  async function fetchFaqs() {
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

    const { data, error } = await supabase
      .from("faqs")
      .select("*")
      .order("sort_order", { ascending: true });

    if (!error && data) {
      setFaqs(data as FAQ[]);
    } else {
      console.error("Error fetching FAQs:", error);
    }
    setLoading(false);
  }

  // ── Filter FAQs ──────────────────────────────────────────────────────────
  const filteredFaqs = faqs.filter((f) => {
    const query = searchQuery.toLowerCase();
    return (
      !query ||
      f.question.toLowerCase().includes(query) ||
      f.answer.toLowerCase().includes(query) ||
      (f.category || "").toLowerCase().includes(query)
    );
  });

  // ── Open modal for NEW FAQ ────────────────────────────────────────────────
  function openNewModal() {
    setEditingFaq(null);
    setFormQuestion("");
    setFormAnswer("");
    setFormCategory("");
    setFormPublished(true);
    setShowModal(true);
  }

  // ── Open modal for EDIT FAQ ───────────────────────────────────────────────
  function openEditModal(faq: FAQ) {
    setEditingFaq(faq);
    setFormQuestion(faq.question);
    setFormAnswer(faq.answer);
    setFormCategory(faq.category || "");
    setFormPublished(faq.published);
    setShowModal(true);
  }

  // ── Save (INSERT or UPDATE) ───────────────────────────────────────────────
  async function handleSave() {
    if (!formQuestion.trim() || !formAnswer.trim()) return;
    setSaving(true);

    const supabase = createClient();

    if (editingFaq) {
      // UPDATE existing FAQ
      await supabase
        .from("faqs")
        .update({
          question: formQuestion.trim(),
          answer: formAnswer.trim(),
          category: formCategory.trim() || null,
          published: formPublished,
        })
        .eq("id", editingFaq.id);
    } else {
      // INSERT new FAQ
      await supabase.from("faqs").insert({
        question: formQuestion.trim(),
        answer: formAnswer.trim(),
        category: formCategory.trim() || null,
        published: formPublished,
        sort_order: faqs.length,
      });
    }

    setShowModal(false);
    setSaving(false);
    fetchFaqs();
  }

  // ── DELETE FAQ ────────────────────────────────────────────────────────────
  async function handleDelete(faqId: string) {
    if (!confirm("Are you sure you want to delete this FAQ?")) return;
    const supabase = createClient();
    await supabase.from("faqs").delete().eq("id", faqId);
    fetchFaqs();
  }

  // ── Toggle published status ───────────────────────────────────────────────
  async function handleTogglePublish(faq: FAQ) {
    const supabase = createClient();
    await supabase
      .from("faqs")
      .update({ published: !faq.published })
      .eq("id", faq.id);
    fetchFaqs();
  }

  // ── Get unique categories ─────────────────────────────────────────────────
  const uniqueCategories = Array.from(
    new Set(faqs.map((f) => f.category).filter(Boolean))
  ) as string[];

  // ── Loading state ─────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading FAQs...</span>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <MessageCircleQuestion className="h-6 w-6 text-primary" />
              FAQ Manager
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage frequently asked questions and their answers.
            </p>
          </div>
          {["admin", "supervisor", "kb_editor"].includes(userRole) && (
            <button
              onClick={openNewModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
            >
              <Plus className="h-4 w-4" />
              New FAQ Item
            </button>
          )}
        </div>

        {/* ── Search + Stats bar ── */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-border bg-card p-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 rounded-lg border border-border bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
            />
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {faqs.filter((f) => f.published).length} Published
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              {faqs.filter((f) => !f.published).length} Drafts
            </span>
            <span>{faqs.length} Total</span>
          </div>
        </div>

        {/* ── FAQ List ── */}
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-[1fr_160px_100px_80px] gap-4 items-center px-5 py-3 bg-secondary/50 text-[11px] font-bold uppercase tracking-wider text-muted-foreground border-b border-border">
            <span>Question</span>
            <span>Category</span>
            <span className="text-center">Status</span>
            <span />
          </div>

          {/* FAQ rows */}
          {filteredFaqs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <MessageCircleQuestion className="h-14 w-14 mb-3 opacity-15" />
              <p className="text-lg font-medium">No FAQs found</p>
              <p className="text-sm mt-1">
                {faqs.length === 0
                  ? "Create your first FAQ to get started."
                  : "Try adjusting your search query."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredFaqs.map((faq) => (
                <div
                  key={faq.id}
                  className="grid grid-cols-[1fr_160px_100px_80px] gap-4 items-center px-5 py-4 hover:bg-secondary/20 transition-colors group"
                >
                  {/* Question + Answer preview */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <GripVertical className="h-4 w-4 text-muted-foreground/30 shrink-0 hidden sm:block" />
                      <div className="min-w-0">
                        <p className="font-medium text-foreground group-hover:text-primary transition-colors truncate">
                          {faq.question}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Category */}
                  <div className="text-sm text-muted-foreground truncate">
                    {faq.category || (
                      <span className="text-muted-foreground/40 italic">
                        None
                      </span>
                    )}
                  </div>

                  {/* Published status */}
                  <div className="text-center">
                    <button
                      onClick={userRole === "admin" ? () => handleTogglePublish(faq) : undefined}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold border transition-colors ${
                        faq.published
                          ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                      } ${
                        userRole === "admin"
                          ? "cursor-pointer hover:bg-emerald-500/20"
                          : "cursor-default opacity-85"
                      }`}
                    >
                      {faq.published ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          Published
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-3 w-3" />
                          Draft
                        </>
                      )}
                    </button>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center justify-end gap-1">
                    {["admin", "supervisor", "kb_editor"].includes(userRole) && (
                      <>
                        <button
                          onClick={() => openEditModal(faq)}
                          className="p-1.5 rounded text-muted-foreground hover:text-amber-400 hover:bg-amber-500/10 transition-colors"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(faq.id)}
                          className="p-1.5 rounded text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════════
          MODAL — Add / Edit FAQ
          ════════════════════════════════════════════════════════════════════ */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />

          {/* Modal card */}
          <div className="relative w-full max-w-xl mx-4 rounded-xl border border-border bg-card shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <MessageCircleQuestion className="h-5 w-5 text-primary" />
                {editingFaq ? "Edit FAQ" : "New FAQ"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <div className="px-6 py-5 space-y-5">
              {/* Question */}
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">
                  Question <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formQuestion}
                  onChange={(e) => setFormQuestion(e.target.value)}
                  placeholder="What GPUs are available to lease?"
                  className="w-full h-10 rounded-lg border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                  autoFocus
                />
              </div>

              {/* Answer */}
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">
                  Answer <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formAnswer}
                  onChange={(e) => setFormAnswer(e.target.value)}
                  placeholder="Write the answer to this question..."
                  rows={5}
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground leading-relaxed placeholder:text-muted-foreground/50 resize-y focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                />
              </div>

              {/* Category + Published row */}
              <div className="grid grid-cols-2 gap-4">
                {/* Category */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">
                    Category
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      placeholder="e.g. Billing & Account"
                      list="faq-categories"
                      className="w-full h-10 rounded-lg border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                    />
                    {/* Suggestions from existing categories */}
                    <datalist id="faq-categories">
                      {uniqueCategories.map((cat) => (
                        <option key={cat} value={cat} />
                      ))}
                    </datalist>
                  </div>
                </div>

                {/* Published toggle */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">
                    Status
                  </label>
                  <button
                    type="button"
                    onClick={() => setFormPublished(!formPublished)}
                    className={`w-full h-10 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                      formPublished
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                        : "border-amber-500/30 bg-amber-500/10 text-amber-500"
                    }`}
                  >
                    {formPublished ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Published
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-4 w-4" />
                        Draft
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-border bg-secondary/20">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !formQuestion.trim() || !formAnswer.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                {editingFaq ? "Save Changes" : "Create FAQ"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
