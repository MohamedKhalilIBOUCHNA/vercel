"use client";

import { useState } from "react";
import { Search, Plus, Edit, Trash2, Eye, Folder, BookOpen, MoreVertical } from "lucide-react";

// Mock data
const mockArticles = [
  { id: "1", title: "How to connect to your GPU instance via SSH", category: "Getting Started", status: "published", views: 142, lastUpdated: "2026-07-14T10:30:00Z" },
  { id: "2", title: "Running Docker containers on MyDGX nodes", category: "GPU & Infrastructure", status: "published", views: 210, lastUpdated: "2026-07-13T09:00:00Z" },
  { id: "3", title: "Troubleshooting PyTorch CUDA Out Of Memory (OOM)", category: "GPU & Infrastructure", status: "published", views: 310, lastUpdated: "2026-07-12T08:00:00Z" },
  { id: "4", title: "Configuring Kubernetes clusters with GPU support", category: "GPU & Infrastructure", status: "draft", views: 0, lastUpdated: "2026-07-14T11:00:00Z" },
];

export default function AdminKBPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredArticles = mockArticles.filter(a => 
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    a.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            Knowledge Base
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Manage articles and documentation categories.</p>
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
          <Plus className="h-4 w-4" />
          New Article
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-border bg-card p-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search articles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 rounded-md border border-border bg-background pl-9 pr-4 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium hover:bg-secondary transition-colors">
            <Folder className="h-4 w-4 text-muted-foreground" />
            Categories
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-xs uppercase text-muted-foreground border-b border-border">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Views</th>
                <th className="px-4 py-3 font-medium text-right">Last Updated</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredArticles.map((article) => (
                <tr key={article.id} className="hover:bg-secondary/30 transition-colors group">
                  <td className="px-4 py-3">
                    <span className="font-medium text-foreground group-hover:text-primary transition-colors cursor-pointer">
                      {article.title}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {article.category}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      article.status === 'published' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-secondary text-muted-foreground border border-border'
                    }`}>
                      {article.status.charAt(0).toUpperCase() + article.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-muted-foreground">
                    {article.views}
                  </td>
                  <td className="px-4 py-3 text-right text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(article.lastUpdated).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right space-x-1">
                     <button className="rounded-md p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors" title="View">
                        <Eye className="h-4 w-4" />
                     </button>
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
        {filteredArticles.length === 0 && (
          <div className="p-12 text-center text-muted-foreground">
            No articles found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
}
