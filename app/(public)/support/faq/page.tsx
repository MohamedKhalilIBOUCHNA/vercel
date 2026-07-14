"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight, ChevronDown, MessageCircleQuestion, Filter } from "lucide-react";

const faqCategories = ["All", "Getting Started", "GPU & Infrastructure", "Billing & Account"];

const faqs = [
  {
    question: "What GPUs are available to lease?",
    answer:
      "We currently offer the NVIDIA RTX A6000 (48GB VRAM), NVIDIA L40S (48GB VRAM), and high-performance slices or full pods of the NVIDIA DGX A100 (80GB VRAM). Check real-time inventory in the configuration panel.",
    category: "GPU & Infrastructure",
  },
  {
    question: "How is billing calculated?",
    answer:
      "Billing is calculated on an hourly basis. Any running instance is charged at the end of each hour. Stopped instances only incur storage volume charges, which are billed at 0.05 MAD/GB per month.",
    category: "Billing & Account",
  },
  {
    question: "What happens if my credit balance goes to zero?",
    answer:
      "To prevent unpaid usage, your instance will be suspended if your balance hits 0 MAD. The virtual machine state is saved and storage volumes are preserved for 7 days, giving you time to top up your account.",
    category: "Billing & Account",
  },
  {
    question: "Are the servers hosted in Morocco?",
    answer:
      "Yes! All MyDGX GPU cloud instances are hosted in sovereign data centers located in Rabat, Morocco. This guarantees low latency for local clients and compliance with national data residency regulations.",
    category: "Getting Started",
  },
  {
    question: "Do you provide support for setting up CUDA drivers?",
    answer:
      "All our instances come pre-installed with the correct NVIDIA drivers, CUDA 11.8/12.1/12.2, and Docker toolkit. You do not need to compile drivers yourself. We recommend using NGC containers to manage dependencies.",
    category: "GPU & Infrastructure",
  },
];

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const filteredFaqs = faqs.filter(
    (faq) => activeCategory === "All" || faq.category === activeCategory
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
        <Link href="/support" className="hover:text-foreground transition-colors">
          Support
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">FAQ</span>
      </nav>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
          Frequently Asked Questions
        </h1>
        <p className="mt-2 text-muted-foreground">
          Quick answers to common questions about mydgx.ma services.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
        <Filter className="h-4 w-4 shrink-0 text-muted-foreground" />
        {faqCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setActiveCategory(cat);
              setOpenIndex(null);
            }}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
              activeCategory === cat
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                : "bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* FAQ Accordion */}
      <div className="space-y-3">
        {filteredFaqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={index}
              className={`rounded-xl border transition-all ${
                isOpen
                  ? "border-primary/30 bg-card shadow-lg shadow-primary/5"
                  : "border-border bg-card hover:border-primary/10"
              }`}
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full items-start justify-between gap-4 p-5 text-left"
                id={`faq-${index}`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      isOpen ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    <MessageCircleQuestion className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    {faq.question}
                  </span>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 mt-1 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                className={`overflow-hidden transition-all duration-200 ${
                  isOpen ? "max-h-96" : "max-h-0"
                }`}
              >
                <div className="px-5 pb-5 pl-[3.75rem]">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </p>
                  <span className="mt-3 inline-block rounded-full bg-secondary px-2.5 py-0.5 text-xs text-muted-foreground">
                    {faq.category}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="mt-12 rounded-xl border border-border bg-card p-8 text-center">
        <h3 className="text-lg font-semibold text-foreground mb-2">
          Didn&apos;t find your answer?
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Our support team is ready to help. Submit a ticket and we&apos;ll get
          back to you.
        </p>
        <Link
          href="/support/tickets/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25"
        >
          Submit a Ticket
        </Link>
      </div>
    </div>
  );
}
