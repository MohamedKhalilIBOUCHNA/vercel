"use client";

import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronRight,
  Upload,
  X,
  CheckCircle,
  Ticket,
  AlertTriangle,
  Loader2,
  ArrowLeft,
  Send,
  Paperclip,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/useLanguage";
import { useTranslatedContent } from "@/hooks/useTranslatedContent";

// ─── Constants ───────────────────────────────────────────────────────────────

const categories: string[] = [
  "GPU & Infrastructure",
  "Billing & Account",
  "Training & Certifications",
  "Account Access",
  "Performance Issue",
  "Bug Report",
  "Feature Request",
  "Other",
];

interface Priority {
  value: string;
  label: string;
  description: string;
  color: string;
}

const priorities: Priority[] = [
  { value: "low", label: "Low", description: "General inquiry", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
  { value: "medium", label: "Medium", description: "Needs attention", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  { value: "high", label: "High", description: "Impacting work", color: "text-orange-400 bg-orange-500/10 border-orange-500/20" },
  { value: "urgent", label: "Urgent", description: "System down", color: "text-red-400 bg-red-500/10 border-red-500/20" },
];

interface User {
  id: string;
  email?: string;
}

// ─── Sample Tickets ──────────────────────────────────────────────────────────

const sampleTickets = [
  {
    id: "t1",
    ticketNumber: "TK-1042",
    subject: "Cannot access DGX A100 node after credit top-up",
    status: "in_progress",
    priority: "high",
    category: "GPU & Infrastructure",
    createdAt: "2026-07-12T10:30:00Z",
    updatedAt: "2026-07-13T14:20:00Z",
    messages: [
      {
        id: "m1",
        senderType: "customer",
        message: "I topped up my account with 5000 MAD this morning but my DGX A100 instance is still showing as suspended. Can you check?",
        createdAt: "2026-07-12T10:30:00Z",
      },
      {
        id: "m2",
        senderType: "agent",
        message: "Hi! Thanks for reaching out. I can see the payment was received. It looks like there's a provisioning delay on node dgx-a100-03. I'm escalating to the infra team and will update you within 2 hours.",
        createdAt: "2026-07-12T11:15:00Z",
      },
      {
        id: "m3",
        senderType: "agent",
        message: "Update: The node has been reprovisioned and your instance should be accessible now. Please try connecting via SSH and let me know if it works.",
        createdAt: "2026-07-13T14:20:00Z",
      },
    ],
  },
  {
    id: "t2",
    ticketNumber: "TK-1038",
    subject: "Request for invoice with ICE and RC details",
    status: "resolved",
    priority: "medium",
    category: "Billing & Account",
    createdAt: "2026-07-10T09:00:00Z",
    updatedAt: "2026-07-11T16:00:00Z",
    messages: [
      {
        id: "m4",
        senderType: "customer",
        message: "I need a formal invoice with our company ICE and RC numbers for our accounting department. Company: TechCorp SARL, ICE: 002145678000045, RC: 123456.",
        createdAt: "2026-07-10T09:00:00Z",
      },
      {
        id: "m5",
        senderType: "agent",
        message: "Done! The updated invoice has been generated and sent to your email. You can also download it from your account dashboard under Billing > Invoices.",
        createdAt: "2026-07-11T16:00:00Z",
      },
    ],
  },
  {
    id: "t3",
    ticketNumber: "TK-1045",
    subject: "Docker container fails to start with GPU access",
    status: "open",
    priority: "urgent",
    category: "GPU & Infrastructure",
    createdAt: "2026-07-14T08:00:00Z",
    updatedAt: "2026-07-14T08:00:00Z",
    messages: [
      {
        id: "m6",
        senderType: "customer",
        message: "Getting error: 'docker: Error response from daemon: could not select device driver \"\" with capabilities: [[gpu]].' when running docker run --gpus all. This was working yesterday.",
        createdAt: "2026-07-14T08:00:00Z",
      },
    ],
  },
];

// ─── Composant Principal ─────────────────────────────────────────────────────

function NewTicketPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId");
  const { language } = useLanguage();
  const [subject, setSubject] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [priority, setPriority] = useState<string>("medium");
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [submittedTicketNumber, setSubmittedTicketNumber] = useState<number | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);

  // ─── Traductions UI avec useTranslatedContent ─────────────────────────────

  const { translatedText: translatedTitle, isTranslating: translatingTitle } = useTranslatedContent("Submit a Support Ticket");
  const { translatedText: translatedSubtitle, isTranslating: translatingSubtitle } = useTranslatedContent("Describe your issue in detail so our team can help you efficiently.");
  const { translatedText: translatedBreadcrumbSupport, isTranslating: translatingBreadcrumbSupport } = useTranslatedContent("Support");
  const { translatedText: translatedBreadcrumbTickets, isTranslating: translatingBreadcrumbTickets } = useTranslatedContent("Tickets");
  const { translatedText: translatedBreadcrumbNew, isTranslating: translatingBreadcrumbNew } = useTranslatedContent("New Ticket");
  const { translatedText: translatedSubject, isTranslating: translatingSubject } = useTranslatedContent("Subject");
  const { translatedText: translatedSubjectPlaceholder, isTranslating: translatingSubjectPlaceholder } = useTranslatedContent("Brief summary of your issue...");
  const { translatedText: translatedCategory, isTranslating: translatingCategory } = useTranslatedContent("Category");
  const { translatedText: translatedCategoryPlaceholder, isTranslating: translatingCategoryPlaceholder } = useTranslatedContent("Select a category");
  const { translatedText: translatedPriority, isTranslating: translatingPriority } = useTranslatedContent("Priority");
  const { translatedText: translatedDescription, isTranslating: translatingDescription } = useTranslatedContent("Description");
  const { translatedText: translatedDescriptionPlaceholder, isTranslating: translatingDescriptionPlaceholder } = useTranslatedContent("Describe the issue in detail. Include any error messages, steps to reproduce, and what you expected to happen...");
  const { translatedText: translatedAttachments, isTranslating: translatingAttachments } = useTranslatedContent("Attachments");
  const { translatedText: translatedAttachmentsOptional, isTranslating: translatingAttachmentsOptional } = useTranslatedContent("optional, max 5 files, 10MB each");
  const { translatedText: translatedDragDrop, isTranslating: translatingDragDrop } = useTranslatedContent("Drag & drop files here or");
  const { translatedText: translatedBrowse, isTranslating: translatingBrowse } = useTranslatedContent("browse");
  const { translatedText: translatedFileTypes, isTranslating: translatingFileTypes } = useTranslatedContent("PNG, JPG, PDF, TXT, LOG, ZIP");
  const { translatedText: translatedCancel, isTranslating: translatingCancel } = useTranslatedContent("Cancel");
  const { translatedText: translatedSubmit, isTranslating: translatingSubmit } = useTranslatedContent("Submit Ticket");
  const { translatedText: translatedSubmitting, isTranslating: translatingSubmitting } = useTranslatedContent("Submitting...");
  const { translatedText: translatedRequired, isTranslating: translatingRequired } = useTranslatedContent("Please fill in all required fields.");
  const { translatedText: translatedLoginError, isTranslating: translatingLoginError } = useTranslatedContent("You must be logged in to create a ticket.");
  const { translatedText: translatedSubmitError, isTranslating: translatingSubmitError } = useTranslatedContent("Failed to submit ticket. Please check your permissions.");
  const { translatedText: translatedCheckingAuth, isTranslating: translatingCheckingAuth } = useTranslatedContent("Checking authentication...");
  const { translatedText: translatedTicketSubmitted, isTranslating: translatingTicketSubmitted } = useTranslatedContent("Ticket Submitted!");
  const { translatedText: translatedTicketCreated, isTranslating: translatingTicketCreated } = useTranslatedContent("Your ticket has been created successfully. An auto-reply confirmation email has been dispatched.");
  const { translatedText: translatedTicketNumber, isTranslating: translatingTicketNumber } = useTranslatedContent("Ticket number");
  const { translatedText: translatedViewTickets, isTranslating: translatingViewTickets } = useTranslatedContent("View My Tickets");
  const { translatedText: translatedBackToSupport, isTranslating: translatingBackToSupport } = useTranslatedContent("Back to Support");
  const { translatedText: translatedBackToTickets, isTranslating: translatingBackToTickets } = useTranslatedContent("Back to tickets");
  const { translatedText: translatedCreated, isTranslating: translatingCreated } = useTranslatedContent("Created");
  const { translatedText: translatedSupportAgent, isTranslating: translatingSupportAgent } = useTranslatedContent("Support Agent");
  const { translatedText: translatedYou, isTranslating: translatingYou } = useTranslatedContent("You");
  const { translatedText: translatedTypeReply, isTranslating: translatingTypeReply } = useTranslatedContent("Type your reply...");
  const { translatedText: translatedAttachFile, isTranslating: translatingAttachFile } = useTranslatedContent("Attach file");
  const { translatedText: translatedSendReply, isTranslating: translatingSendReply } = useTranslatedContent("Send Reply");

  // ─── Traductions des statuts ──────────────────────────────────────────────

  const { translatedText: translatedStatusOpen, isTranslating: translatingStatusOpen } = useTranslatedContent("Open");
  const { translatedText: translatedStatusInProgress, isTranslating: translatingStatusInProgress } = useTranslatedContent("In Progress");
  const { translatedText: translatedStatusWaitingOnYou, isTranslating: translatingStatusWaitingOnYou } = useTranslatedContent("Waiting on you");
  const { translatedText: translatedStatusResolved, isTranslating: translatingStatusResolved } = useTranslatedContent("Resolved");
  const { translatedText: translatedStatusClosed, isTranslating: translatingStatusClosed } = useTranslatedContent("Closed");

  // ─── Traductions des priorités ────────────────────────────────────────────

  const { translatedText: translatedLow, isTranslating: translatingLow } = useTranslatedContent("Low");
  const { translatedText: translatedMedium, isTranslating: translatingMedium } = useTranslatedContent("Medium");
  const { translatedText: translatedHigh, isTranslating: translatingHigh } = useTranslatedContent("High");
  const { translatedText: translatedUrgent, isTranslating: translatingUrgent } = useTranslatedContent("Urgent");
  const { translatedText: translatedLowDesc, isTranslating: translatingLowDesc } = useTranslatedContent("General inquiry");
  const { translatedText: translatedMediumDesc, isTranslating: translatingMediumDesc } = useTranslatedContent("Needs attention");
  const { translatedText: translatedHighDesc, isTranslating: translatingHighDesc } = useTranslatedContent("Impacting work");
  const { translatedText: translatedUrgentDesc, isTranslating: translatingUrgentDesc } = useTranslatedContent("System down");

  // ─── Traductions des catégories ──────────────────────────────────────────

  const [translatedCategories, setTranslatedCategories] = useState<Record<string, string>>({});
  const [translatingCategories, setTranslatingCategories] = useState(false);

  // ─── Traductions du ticket sélectionné ────────────────────────────────────

  const [translatedTicketSubject, setTranslatedTicketSubject] = useState<string>("");
  const [translatedTicketCategory, setTranslatedTicketCategory] = useState<string>("");
  const [translatedTicketMessages, setTranslatedTicketMessages] = useState<Record<string, string>>({});
  const [translatingTicket, setTranslatingTicket] = useState(false);

  // ─── Fonction de traduction ──────────────────────────────────────────────

  const translateText = async (text: string, targetLang: string): Promise<string> => {
    if (targetLang === "en" || !text) return text;
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, targetLang }),
      });
      const data = await response.json();
      return data.translatedText || text;
    } catch (error) {
      console.error("Translation error:", error);
      return text;
    }
  };

  // Traduire les catégories
  useEffect(() => {
    const translateCategories = async () => {
      if (language === "en") {
        setTranslatedCategories({});
        setTranslatingCategories(false);
        return;
      }

      setTranslatingCategories(true);
      try {
        const translations: Record<string, string> = {};
        for (const cat of categories) {
          translations[cat] = await translateText(cat, language);
        }
        setTranslatedCategories(translations);
      } catch (error) {
        console.error("Error translating categories:", error);
      } finally {
        setTranslatingCategories(false);
      }
    };

    translateCategories();
  }, [language]);

  // Traduire le ticket sélectionné
  useEffect(() => {
    const translateSelectedTicket = async () => {
      if (!selectedTicket || language === "en") {
        setTranslatedTicketSubject("");
        setTranslatedTicketCategory("");
        setTranslatedTicketMessages({});
        setTranslatingTicket(false);
        return;
      }

      const ticket = sampleTickets.find(t => t.id === selectedTicket);
      if (!ticket) return;

      setTranslatingTicket(true);
      try {
        const translatedSubject = await translateText(ticket.subject, language);
        setTranslatedTicketSubject(translatedSubject);

        const translatedCategory = await translateText(ticket.category, language);
        setTranslatedTicketCategory(translatedCategory);

        const messages: Record<string, string> = {};
        for (const msg of ticket.messages) {
          messages[msg.id] = await translateText(msg.message, language);
        }
        setTranslatedTicketMessages(messages);
      } catch (error) {
        console.error("Error translating ticket:", error);
      } finally {
        setTranslatingTicket(false);
      }
    };

    translateSelectedTicket();
  }, [selectedTicket, language]);

  // Helper pour afficher le texte traduit
  const displayText = (translated: string, original: string, isTranslating: boolean): string => {
    if (language === "fr") {
      if (isTranslating) return "Traduction...";
      return translated || original;
    }
    return original;
  };

  // Helper pour obtenir la catégorie traduite
  const getTranslatedCategory = (cat: string): string => {
    if (language === "fr" && translatedCategories[cat]) {
      return translatedCategories[cat];
    }
    return cat;
  };

  // Helper pour obtenir la priorité traduite
  const getTranslatedPriority = (value: string): string => {
    const map: Record<string, string> = {
      low: translatedLow,
      medium: translatedMedium,
      high: translatedHigh,
      urgent: translatedUrgent,
    };
    return displayText(map[value], value, false);
  };

  const getTranslatedPriorityDesc = (value: string): string => {
    const map: Record<string, string> = {
      low: translatedLowDesc,
      medium: translatedMediumDesc,
      high: translatedHighDesc,
      urgent: translatedUrgentDesc,
    };
    return displayText(map[value], value, false);
  };

  // Helper pour obtenir le statut traduit
  const getTranslatedStatus = (status: string): string => {
    const map: Record<string, string> = {
      open: translatedStatusOpen,
      in_progress: translatedStatusInProgress,
      waiting_on_customer: translatedStatusWaitingOnYou,
      resolved: translatedStatusResolved,
      closed: translatedStatusClosed,
    };
    return displayText(map[status], status, false);
  };

  // Helper pour obtenir un message traduit
  const getTranslatedMessage = (messageId: string, original: string): string => {
    if (language === "fr" && translatedTicketMessages[messageId]) {
      return translatedTicketMessages[messageId];
    }
    return original;
  };

  // Check authentication on mount
  useEffect(() => {
    async function checkAuth(): Promise<void> {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login?redirectedFrom=/support/tickets/new");
      } else {
        setCurrentUser(user);
      }
      setCheckingAuth(false);
    }
    checkAuth();
  }, [router]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const newFiles = Array.from(e.target.files || []);
    const validFiles = newFiles.filter((file: File) => file.size <= 10 * 1024 * 1024);
    if (validFiles.length < newFiles.length) {
      setError("Some files exceeded the 10MB limit and were removed.");
    }
    setFiles((prevFiles: File[]) => [...prevFiles, ...validFiles].slice(0, 5));
  };

  const removeFile = (index: number): void => {
    setFiles((prevFiles: File[]) => prevFiles.filter((_: File, i: number) => i !== index));
  };

  // Submit Ticket
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError("");

    if (!subject.trim() || !description.trim() || !category) {
      setError(displayText(translatedRequired, "Please fill in all required fields.", translatingRequired));
      return;
    }

    if (!currentUser) {
      setError(displayText(translatedLoginError, "You must be logged in to create a ticket.", translatingLoginError));
      return;
    }

    setSubmitting(true);
    const supabase = createClient();

    try {
      const { data: ticket, error: ticketError } = await supabase
        .from("tickets")
        .insert({
          subject: subject.trim(),
          description: description.trim(),
          category,
          priority,
          created_by: currentUser.id,
        })
        .select()
        .single();

      if (ticketError) throw ticketError;

      if (sessionId) {
        await supabase
          .from("chat_sessions")
          .update({ escalated_to_ticket_id: ticket.id })
          .eq("id", sessionId);
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", currentUser.id)
        .single();

      const customerName = profile?.full_name || currentUser.email || "Customer";

      const autoReplyTemplate = `Hi {name},

We have received your ticket #{number} regarding "{subject}". Our team has been notified and we will review it shortly.

Best regards,
Support System Admin`;

      let autoReplyText = autoReplyTemplate
        .replace("{name}", customerName)
        .replace("{number}", ticket.ticket_number.toString())
        .replace("{subject}", subject.trim());

      if (language !== "en") {
        autoReplyText = await translateText(autoReplyText, language);
      }

      await supabase.from("ticket_messages").insert({
        ticket_id: ticket.id,
        sender_id: null,
        sender_type: "ai",
        message: autoReplyText,
      });

      setSubmittedTicketNumber(ticket.ticket_number);
      setSubmitted(true);
    } catch (err: unknown) {
      console.error("Error submitting ticket:", err);
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      setError(errorMessage || displayText(translatedSubmitError, "Failed to submit ticket. Please check your permissions.", translatingSubmitError));
    } finally {
      setSubmitting(false);
    }
  };

  // Voir un ticket (démo)
  const handleViewTicket = (ticketId: string) => {
    setSelectedTicket(ticketId === selectedTicket ? null : ticketId);
  };

  if (checkingAuth) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="text-sm text-muted-foreground">
          {displayText(translatedCheckingAuth, "Checking authentication...", translatingCheckingAuth)}
        </span>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
          <CheckCircle className="h-10 w-10 text-emerald-400" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-2">
          {displayText(translatedTicketSubmitted, "Ticket Submitted!", translatingTicketSubmitted)}
        </h1>
        <p className="text-muted-foreground mb-2">
          {displayText(translatedTicketCreated, "Your ticket has been created successfully. An auto-reply confirmation email has been dispatched.", translatingTicketCreated)}
        </p>
        <p className="text-sm text-muted-foreground mb-8">
          {displayText(translatedTicketNumber, "Ticket number", translatingTicketNumber)}: <span className="font-mono font-bold text-primary">#{submittedTicketNumber}</span>
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/support/tickets"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90"
          >
            {displayText(translatedViewTickets, "View My Tickets", translatingViewTickets)}
          </Link>
          <Link
            href="/support"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-all hover:bg-secondary"
          >
            {displayText(translatedBackToSupport, "Back to Support", translatingBackToSupport)}
          </Link>
        </div>
        {language === "fr" && (
          <span className="text-xs text-muted-foreground mt-4 block">🇫🇷 Traduction automatique</span>
        )}
      </div>
    );
  }

  // Ticket detail view (si un ticket est sélectionné)
  const activeTicket = sampleTickets.find((t) => t.id === selectedTicket);

  if (activeTicket) {
    const displaySubject = language === "fr" && translatedTicketSubject ? translatedTicketSubject : activeTicket.subject;
    const displayCategory = language === "fr" && translatedTicketCategory ? translatedTicketCategory : activeTicket.category;

    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <button
          onClick={() => setSelectedTicket(null)}
          className="flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          {displayText(translatedBackToTickets, "Back to tickets", translatingBackToTickets)}
        </button>

        <div className="rounded-xl border border-border bg-card p-6 mb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="font-mono text-sm text-muted-foreground">
                  {activeTicket.ticketNumber}
                </span>
                <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium bg-blue-500/10 border-blue-500/20 text-blue-400">
                  {getTranslatedStatus(activeTicket.status)}
                </span>
                <span className="text-xs font-medium text-orange-400">
                  {getTranslatedPriority(activeTicket.priority)}
                </span>
              </div>
              <h1 className="text-xl font-bold text-foreground">
                {translatingTicket && language === "fr" ? "Traduction..." : displaySubject}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {translatingTicket && language === "fr" ? "..." : displayCategory} · {displayText(translatedCreated, "Created", translatingCreated)}{" "}
                {new Date(activeTicket.createdAt).toLocaleDateString()}
              </p>
              {language === "fr" && (
                <span className="text-xs text-muted-foreground">🇫🇷 Traduction automatique</span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          {activeTicket.messages.map((msg) => {
            const translatedMessage = getTranslatedMessage(msg.id, msg.message);
            return (
              <div
                key={msg.id}
                className={`rounded-xl border p-4 ${msg.senderType === "agent"
                  ? "border-primary/20 bg-primary/5 ml-4 sm:ml-8"
                  : "border-border bg-card mr-4 sm:mr-8"
                  }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${msg.senderType === "agent"
                      ? "bg-primary/20 text-primary"
                      : "bg-secondary text-muted-foreground"
                      }`}
                  >
                    {msg.senderType === "agent" ? "A" : "Y"}
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    {msg.senderType === "agent"
                      ? displayText(translatedSupportAgent, "Support Agent", translatingSupportAgent)
                      : displayText(translatedYou, "You", translatingYou)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(msg.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed pl-9">
                  {translatingTicket && language === "fr" ? "Traduction..." : translatedMessage}
                </p>
              </div>
            );
          })}
        </div>

        {activeTicket.status !== "closed" && activeTicket.status !== "resolved" && (
          <div className="rounded-xl border border-border bg-card p-4">
            <textarea
              placeholder={displayText(translatedTypeReply, "Type your reply...", translatingTypeReply)}
              rows={3}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all resize-y mb-3"
            />
            <div className="flex items-center justify-between">
              <button className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <Paperclip className="h-4 w-4" />
                {displayText(translatedAttachFile, "Attach file", translatingAttachFile)}
              </button>
              <button className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50">
                <Send className="h-4 w-4" />
                {displayText(translatedSendReply, "Send Reply", translatingSendReply)}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Formulaire principal
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
        <Link href="/support" className="hover:text-foreground transition-colors">
          {displayText(translatedBreadcrumbSupport, "Support", translatingBreadcrumbSupport)}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/support/tickets" className="hover:text-foreground transition-colors">
          {displayText(translatedBreadcrumbTickets, "Tickets", translatingBreadcrumbTickets)}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">
          {displayText(translatedBreadcrumbNew, "New Ticket", translatingBreadcrumbNew)}
        </span>
      </nav>

      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
            <Ticket className="h-5 w-5 text-primary" />
          </div>
          {displayText(translatedTitle, "Submit a Support Ticket", translatingTitle)}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {displayText(translatedSubtitle, "Describe your issue in detail so our team can help you efficiently.", translatingSubtitle)}
        </p>
        {language === "fr" && (
          <span className="text-xs text-muted-foreground mt-1 block">🇫🇷 Traduction automatique</span>
        )}
      </div>

      {/* Tickets de démonstration */}
      <div className="mb-8 border border-border rounded-xl p-4 bg-card/50">
        <h3 className="text-sm font-semibold text-foreground mb-3">Voir un ticket existant (démo)</h3>
        <div className="flex flex-wrap gap-2">
          {sampleTickets.map((ticket) => (
            <button
              key={ticket.id}
              onClick={() => handleViewTicket(ticket.id)}
              className={`px-3 py-1.5 text-xs rounded-lg transition-all ${selectedTicket === ticket.id
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
            >
              {ticket.ticketNumber}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="ticket-subject" className="block text-sm font-medium text-foreground mb-2">
            {displayText(translatedSubject, "Subject", translatingSubject)} <span className="text-red-400">*</span>
          </label>
          <input
            id="ticket-subject"
            type="text"
            value={subject}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSubject(e.target.value)}
            placeholder={displayText(translatedSubjectPlaceholder, "Brief summary of your issue...", translatingSubjectPlaceholder)}
            className="w-full h-11 rounded-lg border border-border bg-card px-4 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ticket-category" className="block text-sm font-medium text-foreground mb-2">
              {displayText(translatedCategory, "Category", translatingCategory)} <span className="text-red-400">*</span>
            </label>
            <select
              id="ticket-category"
              value={category}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setCategory(e.target.value)}
              className="w-full h-11 rounded-lg border border-border bg-card px-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
              required
            >
              <option value="" className="text-muted-foreground">
                {displayText(translatedCategoryPlaceholder, "Select a category", translatingCategoryPlaceholder)}
              </option>
              {categories.map((cat: string) => (
                <option key={cat} value={cat}>
                  {translatingCategories && language === "fr" ? "..." : getTranslatedCategory(cat)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {displayText(translatedPriority, "Priority", translatingPriority)}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {priorities.map((p: Priority) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPriority(p.value)}
                  className={`rounded-lg border px-3 py-2 text-left transition-all ${priority === p.value
                    ? `${p.color} border-current/30`
                    : "border-border bg-card text-muted-foreground hover:bg-secondary"
                    }`}
                >
                  <span className="text-xs font-semibold">
                    {getTranslatedPriority(p.value)}
                  </span>
                  <p className="text-[10px] opacity-70">
                    {getTranslatedPriorityDesc(p.value)}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="ticket-description" className="block text-sm font-medium text-foreground mb-2">
            {displayText(translatedDescription, "Description", translatingDescription)} <span className="text-red-400">*</span>
          </label>
          <textarea
            id="ticket-description"
            value={description}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
            placeholder={displayText(translatedDescriptionPlaceholder, "Describe the issue in detail. Include any error messages, steps to reproduce, and what you expected to happen...", translatingDescriptionPlaceholder)}
            rows={8}
            className="w-full rounded-lg border border-border bg-card px-4 py-3 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all resize-y"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            {displayText(translatedAttachments, "Attachments", translatingAttachments)}{" "}
            <span className="text-muted-foreground text-xs">
              ({displayText(translatedAttachmentsOptional, "optional, max 5 files, 10MB each", translatingAttachmentsOptional)})
            </span>
          </label>
          <div className="rounded-lg border border-dashed border-border bg-card/50 p-6 text-center hover:border-primary/30 transition-colors">
            <Upload className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground mb-2">
              {displayText(translatedDragDrop, "Drag & drop files here or", translatingDragDrop)}{" "}
              <label
                htmlFor="file-upload"
                className="text-primary hover:text-primary/80 cursor-pointer font-medium"
              >
                {displayText(translatedBrowse, "browse", translatingBrowse)}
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
              {displayText(translatedFileTypes, "PNG, JPG, PDF, TXT, LOG, ZIP", translatingFileTypes)}
            </p>
          </div>

          {files.length > 0 && (
            <div className="mt-3 space-y-2">
              {files.map((file: File, index: number) => (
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

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Link
            href="/support"
            className="inline-flex items-center rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-all hover:bg-secondary"
          >
            {displayText(translatedCancel, "Cancel", translatingCancel)}
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                {displayText(translatedSubmitting, "Submitting...", translatingSubmitting)}
              </>
            ) : (
              <>
                <Ticket className="h-4 w-4" />
                {displayText(translatedSubmit, "Submit Ticket", translatingSubmit)}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function NewTicketPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Chargement...</span>
      </div>
    }>
      <NewTicketPageContent />
    </Suspense>
  );
}