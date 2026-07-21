"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { ChevronRight, ChevronDown, MessageCircleQuestion, Filter, Ticket } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/useLanguage";
import { useTranslatedContent } from "@/hooks/useTranslatedContent";

const faqCategories = ["All", "Getting Started", "GPU & Infrastructure", "Billing & Account", "Training & Certifications"];

type FAQ = {
  id: string;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
  published: boolean;
};

// Composant FAQItem avec traduction
function FAQItem({ faq, isOpen, onToggle }: { faq: FAQ; isOpen: boolean; onToggle: () => void }) {
  const { translatedText: translatedQuestion, isTranslating: translatingQuestion } = useTranslatedContent(faq.question);
  const { translatedText: translatedAnswer, isTranslating: translatingAnswer } = useTranslatedContent(faq.answer);
  const { language } = useLanguage();

  const displayQuestion = language === "fr" ? translatedQuestion : faq.question;
  const displayAnswer = language === "fr" ? translatedAnswer : faq.answer;

  return (
    <div
      className={`rounded-xl border transition-all ${isOpen
          ? "border-primary/30 bg-card shadow-lg shadow-primary/5"
          : "border-border bg-card hover:border-primary/10"
        }`}
    >
      <button
        onClick={onToggle}
        className="flex w-full items-start justify-between gap-4 p-5 text-left"
      >
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${isOpen ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground"
              }`}
          >
            <MessageCircleQuestion className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold text-foreground">
            {translatingQuestion && language === "fr" ? "Traduction..." : displayQuestion}
          </span>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 mt-1 ${isOpen ? "rotate-180" : ""
            }`}
        />
      </button>

      <div
        className={`overflow-hidden transition-all duration-200 ${isOpen ? "max-h-96" : "max-h-0"
          }`}
      >
        <div className="px-5 pb-5 pl-[3.75rem]">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {translatingAnswer && language === "fr" ? "Traduction..." : displayAnswer}
          </p>
          <span className="mt-3 inline-block rounded-full bg-secondary px-2.5 py-0.5 text-xs text-muted-foreground">
            {faq.category}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function FAQPage() {
  const { t, language } = useLanguage();
  const [activeCategory, setActiveCategory] = useState("All");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFAQs() {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("faqs")
        .select("*")
        .eq("published", true)
        .order("sort_order", { ascending: true });

      if (error) {
        console.error("Error loading FAQs:", error);
        setFaqs([]);
      } else {
        setFaqs(data || []);
      }
      setLoading(false);
    }
    loadFAQs();
  }, []);

  const filteredFaqs = faqs.filter(
    (faq) => activeCategory === "All" || faq.category === activeCategory
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-2 text-muted-foreground">{t("loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
        <Link href="/support" className="hover:text-foreground transition-colors">
          {t("home")}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">{t("faq")}</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{t("faq_title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("faq_desc")}</p>
        {language === "fr" && (
          <p className="mt-1 text-xs text-muted-foreground">🇫🇷 Traduction automatique</p>
        )}
      </div>

      <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
        <Filter className="h-4 w-4 shrink-0 text-muted-foreground" />
        {faqCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setActiveCategory(cat);
              setOpenIndex(null);
            }}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${activeCategory === cat
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                : "bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80"
              }`}
          >
            {cat === "All" ? t("all") : cat}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filteredFaqs.length === 0 ? (
          <div className="text-center py-12">
            <MessageCircleQuestion className="mx-auto h-12 w-12 text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground">{t("no_faqs")}</p>
          </div>
        ) : (
          filteredFaqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <FAQItem
                key={faq.id}
                faq={faq}
                isOpen={isOpen}
                onToggle={() => setOpenIndex(isOpen ? null : index)}
              />
            );
          })
        )}
      </div>

      <div className="mt-12 rounded-xl border border-border bg-card p-8 text-center">
        <h3 className="text-lg font-semibold text-foreground mb-2">Didn't find your answer?</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Our support team is ready to help. Submit a ticket and we'll get back to you.
        </p>
        <Link
          href="/support/tickets/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25"
        >
          <Ticket className="h-4 w-4" />
          {t("submit")}
        </Link>
      </div>
    </div>
  );
}