"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ChevronRight,
  Upload,
  X,
  CheckCircle,
  Ticket,
  AlertTriangle,
} from "lucide-react";

const categories = [
  "GPU & Infrastructure",
  "Billing & Account",
  "Training & Certifications",
  "Account Access",
  "Performance Issue",
  "Bug Report",
  "Feature Request",
  "Other",
];

const priorities = [
  { value: "low", label: "Low", description: "General inquiry", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
  { value: "medium", label: "Medium", description: "Needs attention", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  { value: "high", label: "High", description: "Impacting work", color: "text-orange-400 bg-orange-500/10 border-orange-500/20" },
  { value: "urgent", label: "Urgent", description: "System down", color: "text-red-400 bg-red-500/10 border-red-500/20" },
];

export default function NewTicketPage() {
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("medium");
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || []);
    const validFiles = newFiles.filter((f) => f.size <= 10 * 1024 * 1024); // 10MB
    if (validFiles.length < newFiles.length) {
      setError("Some files exceeded the 10MB limit and were removed.");
    }
    setFiles((prev) => [...prev, ...validFiles].slice(0, 5));
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!subject.trim() || !description.trim() || !category) {
      setError("Please fill in all required fields.");
      return;
    }

    setSubmitting(true);

    // Simulate submission — will be replaced with Supabase API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setSubmitting(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
          <CheckCircle className="h-10 w-10 text-emerald-400" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-2">
          Ticket Submitted!
        </h1>
        <p className="text-muted-foreground mb-2">
          Your ticket has been created successfully. We&apos;ll get back to you
          within 4 hours for high-priority issues.
        </p>
        <p className="text-sm text-muted-foreground mb-8">
          Ticket number: <span className="font-mono font-bold text-primary">#TK-{Math.floor(Math.random() * 9000 + 1000)}</span>
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/support/tickets"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90"
          >
            View My Tickets
          </Link>
          <Link
            href="/support"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-all hover:bg-secondary"
          >
            Back to Support
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
        <Link href="/support" className="hover:text-foreground transition-colors">Support</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/support/tickets" className="hover:text-foreground transition-colors">Tickets</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">New Ticket</span>
      </nav>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
            <Ticket className="h-5 w-5 text-primary" />
          </div>
          Submit a Support Ticket
        </h1>
        <p className="mt-2 text-muted-foreground">
          Describe your issue in detail so our team can help you efficiently.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Subject */}
        <div>
          <label htmlFor="ticket-subject" className="block text-sm font-medium text-foreground mb-2">
            Subject <span className="text-red-400">*</span>
          </label>
          <input
            id="ticket-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief summary of your issue..."
            className="w-full h-11 rounded-lg border border-border bg-card px-4 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
            required
          />
        </div>

        {/* Category & Priority */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ticket-category" className="block text-sm font-medium text-foreground mb-2">
              Category <span className="text-red-400">*</span>
            </label>
            <select
              id="ticket-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-11 rounded-lg border border-border bg-card px-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
              required
            >
              <option value="" className="text-muted-foreground">Select a category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Priority
            </label>
            <div className="grid grid-cols-2 gap-2">
              {priorities.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPriority(p.value)}
                  className={`rounded-lg border px-3 py-2 text-left transition-all ${
                    priority === p.value
                      ? `${p.color} border-current/30`
                      : "border-border bg-card text-muted-foreground hover:bg-secondary"
                  }`}
                >
                  <span className="text-xs font-semibold">{p.label}</span>
                  <p className="text-[10px] opacity-70">{p.description}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="ticket-description" className="block text-sm font-medium text-foreground mb-2">
            Description <span className="text-red-400">*</span>
          </label>
          <textarea
            id="ticket-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue in detail. Include any error messages, steps to reproduce, and what you expected to happen..."
            rows={8}
            className="w-full rounded-lg border border-border bg-card px-4 py-3 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all resize-y"
            required
          />
        </div>

        {/* File upload */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Attachments <span className="text-muted-foreground text-xs">(optional, max 5 files, 10MB each)</span>
          </label>
          <div className="rounded-lg border border-dashed border-border bg-card/50 p-6 text-center hover:border-primary/30 transition-colors">
            <Upload className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground mb-2">
              Drag & drop files here or{" "}
              <label
                htmlFor="file-upload"
                className="text-primary hover:text-primary/80 cursor-pointer font-medium"
              >
                browse
              </label>
            </p>
            <input
              id="file-upload"
              type="file"
              multiple
              className="hidden"
              onChange={handleFileChange}
              accept="image/*,.pdf,.txt,.log,.zip"
            />
            <p className="text-xs text-muted-foreground/60">
              PNG, JPG, PDF, TXT, LOG, ZIP
            </p>
          </div>

          {/* File list */}
          {files.length > 0 && (
            <div className="mt-3 space-y-2">
              {files.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 px-3 py-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm text-foreground truncate">
                      {file.name}
                    </span>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {(file.size / 1024).toFixed(0)} KB
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="text-muted-foreground hover:text-red-400 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Link
            href="/support"
            className="inline-flex items-center rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-all hover:bg-secondary"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Submitting...
              </>
            ) : (
              <>
                <Ticket className="h-4 w-4" />
                Submit Ticket
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
