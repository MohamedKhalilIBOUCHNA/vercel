"use client";

import { useState } from "react";
import { Search, Plus, Edit, Trash2, MessageCircleQuestion } from "lucide-react";

// Mock data
const mockFaqs = [
  { id: "1", question: "What GPUs are available to lease?", category: "GPU & Infrastructure", status: "published" },
  { id: "2", question: "How is billing calculated?", category: "Billing & Account", status: "published" },
  { id: "3", question: "What happens if my credit balance goes to zero?", category: "Billing & Account", status: "published" },
  { id: "4", question: "Are the servers hosted in Morocco?", category: "Getting Started", status: "draft" },
];

export default function AdminFAQPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredFaqs = mockFaqs.filter(f => 
    f.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
    f.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <MessageCircleQuestion className="h-6 w-6 text-primary" />
            FAQ Manager
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Manage frequently asked questions and their answers.</p>
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
          <Plus className="h-4 w-4" />
          New FAQ Item
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-border bg-card p-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search FAQs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 rounded-md border border-border bg-background pl-9 pr-4 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50"
          />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-xs uppercase text-muted-foreground border-b border-border">
              <tr>
                <th className="px-4 py-3 font-medium">Question</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredFaqs.map((faq) => (
                <tr key={faq.id} className="hover:bg-secondary/30 transition-colors group">
                  <td className="px-4 py-3">
                    <span className="font-medium text-foreground group-hover:text-primary transition-colors cursor-pointer line-clamp-1">
                      {faq.question}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {faq.category}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      faq.status === 'published' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-secondary text-muted-foreground border border-border'
                    }`}>
                      {faq.status.charAt(0).toUpperCase() + faq.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1">
                     <button className="rounded-md p-1.5 text-muted-foreground hover:text-amber-400 hover:bg-amber-500/10 transition-colors" title="Edit">
                        <Edit className="h-4 w-4" />
                     </button>
                     <button className="rounded-md p-1.5 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors" title="Delete">
                        <Trash2 className="h-4 w-4" />
                     </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredFaqs.length === 0 && (
          <div className="p-12 text-center text-muted-foreground">
            No FAQs found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
}
