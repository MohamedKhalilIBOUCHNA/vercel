"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ChevronRight,
  ArrowLeft,
  ThumbsUp,
  ThumbsDown,
  BookOpen,
  Eye,
  Calendar,
  Clock,
} from "lucide-react";

// Static article map — will be Supabase-sourced
const articlesMap: Record<string, {
  title: string;
  slug: string;
  category: string;
  categorySlug: string;
  content: string;
  viewCount: number;
  helpfulCount: number;
  notHelpfulCount: number;
  tags: string[];
  createdAt: string;
}> = {
  "connect-gpu-ssh": {
    title: "How to connect to your GPU instance via SSH",
    slug: "connect-gpu-ssh",
    category: "Getting Started",
    categorySlug: "getting-started",
    content: `## Prerequisites
- An SSH client installed (standard in Linux/macOS, or Git Bash / PuTTY on Windows).
- The private key file (\`id_rsa\` or similar) that matches the public key uploaded to your profile during checkout.

## Connection Steps

1. Locate your private key path on your machine.
2. Ensure file permissions are set correctly:

\`\`\`bash
chmod 400 /path/to/your-private-key.pem
\`\`\`

3. Connect using the SSH command provided in your dashboard:

\`\`\`bash
ssh -i /path/to/your-private-key.pem ubuntu@node-ip-address -p port_number
\`\`\`

*Replace \`node-ip-address\` and \`port_number\` with your specific values.*

## Troubleshooting

- **Permission denied (publickey):** Verify that you are pointing to the correct private key, and that its permissions are strictly \`400\`.
- **Connection timeout:** Ensure you aren't behind a corporate firewall that blocks custom SSH ports. Contact support if the node IP does not respond to ping.`,
    viewCount: 142, helpfulCount: 23, notHelpfulCount: 2,
    tags: ["ssh", "connect", "getting started"],
    createdAt: "2026-07-01",
  },
  "docker-containers-setup": {
    title: "Running Docker containers on MyDGX nodes",
    slug: "docker-containers-setup",
    category: "GPU & Infrastructure",
    categorySlug: "gpu-infrastructure",
    content: `All MyDGX GPU instances come pre-configured with the **NVIDIA Container Toolkit**.

## Launching a GPU-enabled Container

\`\`\`bash
docker run --gpus all -it --rm nvcr.io/nvidia/pytorch:23.10-py3 nvidia-smi
\`\`\`

## Useful NGC Containers

- **PyTorch:** \`nvcr.io/nvidia/pytorch:xx.xx-py3\`
- **TensorFlow:** \`nvcr.io/nvidia/tensorflow:xx.xx-py3\`
- **CUDA Base:** \`nvcr.io/nvidia/cuda:xx.x.x-devel-ubuntu22.04\`

## Docker Compose

\`\`\`yaml
version: '3.8'
services:
  gpu-service:
    image: nvcr.io/nvidia/pytorch:23.10-py3
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: all
              capabilities: [gpu]
\`\`\``,
    viewCount: 210, helpfulCount: 45, notHelpfulCount: 3,
    tags: ["docker", "containers", "gpu"],
    createdAt: "2026-07-02",
  },
  "pytorch-cuda-oom-troubleshooting": {
    title: "Troubleshooting PyTorch CUDA Out Of Memory (OOM) errors",
    slug: "pytorch-cuda-oom-troubleshooting",
    category: "GPU & Infrastructure",
    categorySlug: "gpu-infrastructure",
    content: `A common error is: \`RuntimeError: CUDA out of memory. Tried to allocate...\`

## 1. Monitor VRAM in Real Time

\`\`\`bash
watch -n 1 nvidia-smi
\`\`\`

## 2. Software Fixes

- **Reduce Batch Size:** Lower the batch size by half (e.g., from 64 to 32).
- **Clear VRAM Cache:**

\`\`\`python
import torch
torch.cuda.empty_cache()
\`\`\`

- **Mixed Precision (FP16):**

\`\`\`python
from torch.cuda.amp import autocast
with autocast():
    output = model(inputs)
\`\`\`

## 3. Hardware Scaling

- **RTX A6000:** 48 GB VRAM
- **NVIDIA L40S:** 48 GB VRAM (faster tensor cores)
- **DGX A100:** 80 GB SXM4 VRAM with NVLink`,
    viewCount: 310, helpfulCount: 89, notHelpfulCount: 4,
    tags: ["cuda", "oom", "pytorch", "vram"],
    createdAt: "2026-07-03",
  },
  "pricing-payment-options": {
    title: "Pricing structure and payment options",
    slug: "pricing-payment-options",
    category: "Billing & Account",
    categorySlug: "billing-account",
    content: `## Hourly Pricing Matrix

| GPU | Price (MAD/hour) |
|-----|-----------------|
| NVIDIA RTX A6000 | 15 MAD |
| NVIDIA L40S | 20 MAD |
| DGX A100 (80GB SXM4) | 45 MAD |

*All prices are in Moroccan Dirham (MAD) and exclude VAT (20%).*

## Payment Methods

1. **Credit Cards:** Visa, Mastercard, CMI. Credits added instantly.
2. **Bank Transfer (Virement):** Minimum 2,000 MAD. Credits loaded after verification (24-48 hours).
3. **Purchase Order (Bon de Commande):** For verified corporate accounts and universities. Contact \`sales@mydgx.ma\`.`,
    viewCount: 185, helpfulCount: 29, notHelpfulCount: 0,
    tags: ["pricing", "billing", "payment", "MAD"],
    createdAt: "2026-07-04",
  },
  "nvidia-dli-courses": {
    title: "Nvidia Deep Learning Institute (DLI) courses and scheduling",
    slug: "nvidia-dli-courses",
    category: "Training & Certifications",
    categorySlug: "training-certifications",
    content: `## Available Courses

- **Fundamentals of Deep Learning:** Comprehensive entry-level workshop.
- **Building Transformer-Based NLP Applications:** Intermediate course on BERT, GPT, transformers.
- **Accelerating CUDA C++ Applications:** HPC fundamentals with parallel C++.

## How to Register

1. Head to the **Formations & Certifications** section on mydgx.ma.
2. Select the course and fill out the request form.
3. Pay the invoice to confirm registration.
4. Receive a classroom link and temporary GPU credits for lab exercises.`,
    viewCount: 220, helpfulCount: 52, notHelpfulCount: 1,
    tags: ["dli", "nvidia", "courses", "training"],
    createdAt: "2026-07-05",
  },
  "manage-mydgx-account": {
    title: "Creating and managing your MyDGX account",
    slug: "manage-mydgx-account",
    category: "Getting Started",
    categorySlug: "getting-started",
    content: `## Step-by-Step Sign Up

1. Visit mydgx.ma/signup.
2. Enter your email and password, or choose Magic Link sign-in.
3. Confirm your email.
4. Complete your profile details.

## Personal vs. Corporate Account

- **Personal:** Grants immediate access to RTX A6000 and L40S instances. Lower credit limits.
- **Corporate:** Unlocks custom quotas, post-payment terms, and dedicated DGX pods. Upload ICE and RC in account settings.`,
    viewCount: 98, helpfulCount: 12, notHelpfulCount: 1,
    tags: ["account", "sign up", "profile"],
    createdAt: "2026-07-01",
  },
  "slurm-batch-jobs": {
    title: "Submitting batch jobs using SLURM workloads",
    slug: "slurm-batch-jobs",
    category: "GPU & Infrastructure",
    categorySlug: "gpu-infrastructure",
    content: `## Basic Commands

- \`sinfo\` — View node status
- \`squeue\` — View active queue
- \`scancel <job_id>\` — Cancel a job
- \`srun --gpus=1 --pty bash\` — Interactive shell with 1 GPU

## Batch Script Example

\`\`\`bash
#!/bin/bash
#SBATCH --job-name=deep-learning-train
#SBATCH --partition=dgx-a100
#SBATCH --nodes=1
#SBATCH --gpus=4
#SBATCH --time=12:00:00
#SBATCH --output=logs/train_%j.log

module load cuda/12.1
python3 train.py --epochs 50 --batch-size 128
\`\`\`

Submit with: \`sbatch job.sh\``,
    viewCount: 115, helpfulCount: 18, notHelpfulCount: 0,
    tags: ["slurm", "batch", "gpu cluster"],
    createdAt: "2026-07-02",
  },
  "mounting-persistent-storage-volumes": {
    title: "Mounting persistent storage volumes to your instances",
    slug: "mounting-persistent-storage-volumes",
    category: "GPU & Infrastructure",
    categorySlug: "gpu-infrastructure",
    content: `## Creating and Attaching a Volume

1. Go to **Storage** in the dashboard.
2. Click **Create Volume**, specify size and region.
3. Select your running instance and click **Attach Volume**.

## Mounting the Volume

\`\`\`bash
lsblk                                  # identify disk
sudo mkfs.ext4 /dev/vdb               # format (first time only)
sudo mkdir -p /mnt/data               # mount point
sudo mount /dev/vdb /mnt/data         # mount
sudo chown -R ubuntu:ubuntu /mnt/data # permissions
\`\`\`

## Persistent Mounts

Add to \`/etc/fstab\`:

\`\`\`
/dev/vdb  /mnt/data  ext4  defaults,nofail  0  2
\`\`\``,
    viewCount: 160, helpfulCount: 31, notHelpfulCount: 1,
    tags: ["storage", "volume", "mount"],
    createdAt: "2026-07-03",
  },
  "credit-quotas-billing": {
    title: "How credit quotas and billing allocations work",
    slug: "credit-quotas-billing",
    category: "Billing & Account",
    categorySlug: "billing-account",
    content: `## Credit Balance

- Purchase prepaid credits (MAD balance in your dashboard).
- Active GPU instances deduct hourly.
- At **0 MAD**, instances are automatically suspended. Volumes retained for 7 days.

## Default Quotas

| Resource | Limit |
|----------|-------|
| RTX A6000 nodes | 2 |
| L40S nodes | 1 |
| DGX A100 nodes | 0 |

Request a quota increase from the **Quotas** page in the dashboard.`,
    viewCount: 76, helpfulCount: 11, notHelpfulCount: 2,
    tags: ["billing", "quota", "credits"],
    createdAt: "2026-07-04",
  },
  "dli-instructor-certification": {
    title: "Getting certified as an Nvidia DLI Instructor",
    slug: "dli-instructor-certification",
    category: "Training & Certifications",
    categorySlug: "training-certifications",
    content: `## Requirements

- Strong Python, C++ background
- Participation in at least one official DLI course
- Pass the technical content exam
- 30-minute teaching demonstration

## Benefits

- Access to Nvidia's official curriculum
- Right to run branded courses
- Nvidia certificate and public directory badge

Contact \`dli-support@mydgx.ma\` to apply.`,
    viewCount: 130, helpfulCount: 24, notHelpfulCount: 0,
    tags: ["dli", "instructor", "certification"],
    createdAt: "2026-07-05",
  },
};

function SimpleMarkdown({ content }: { content: string }) {
  // Very simple markdown rendering for static content
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeContent = "";
  let codeLang = "";
  let inTable = false;
  let tableRows: string[][] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Code blocks
    if (line.startsWith("```")) {
      if (inCodeBlock) {
        elements.push(
          <div key={`code-${i}`} className="my-4 rounded-lg border border-border bg-[#0d1117] overflow-hidden">
            {codeLang && (
              <div className="px-4 py-1.5 border-b border-border text-xs font-mono text-muted-foreground bg-secondary/30">
                {codeLang}
              </div>
            )}
            <pre className="p-4 overflow-x-auto text-sm font-mono text-gray-300 leading-relaxed">
              <code>{codeContent.trim()}</code>
            </pre>
          </div>
        );
        inCodeBlock = false;
        codeContent = "";
        codeLang = "";
      } else {
        inCodeBlock = true;
        codeLang = line.slice(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeContent += line + "\n";
      continue;
    }

    // Table handling
    if (line.includes("|") && line.trim().startsWith("|")) {
      const cells = line.split("|").slice(1, -1).map((c) => c.trim());
      if (cells.every((c) => /^[-:]+$/.test(c))) continue; // separator row
      if (!inTable) {
        inTable = true;
        tableRows = [];
      }
      tableRows.push(cells);
      // Check if next line is not a table row
      if (i + 1 >= lines.length || !lines[i + 1]?.includes("|") || !lines[i + 1]?.trim().startsWith("|") || lines[i + 1]?.trim().split("|").slice(1, -1).every((c: string) => /^[-:]+$/.test(c.trim()))) {
        // Check if the NEXT next line also isn't a table
        const nextNextIsTable = i + 2 < lines.length && lines[i + 2]?.includes("|") && lines[i + 2]?.trim().startsWith("|");
        if (!nextNextIsTable && (i + 1 >= lines.length || !lines[i + 1]?.includes("|") || !lines[i + 1]?.trim().startsWith("|"))) {
          // End table
          elements.push(
            <div key={`table-${i}`} className="my-4 overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    {tableRows[0]?.map((cell, ci) => (
                      <th key={ci} className="px-4 py-2.5 text-left font-semibold text-foreground">
                        {cell}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableRows.slice(1).map((row, ri) => (
                    <tr key={ri} className="border-b border-border/50 last:border-0">
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-4 py-2 text-muted-foreground">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
          inTable = false;
          tableRows = [];
        }
      }
      continue;
    }

    // Headings
    if (line.startsWith("## ")) {
      elements.push(
        <h2 key={i} className="text-xl font-bold text-foreground mt-8 mb-3">
          {line.slice(3)}
        </h2>
      );
      continue;
    }
    if (line.startsWith("### ")) {
      elements.push(
        <h3 key={i} className="text-lg font-semibold text-foreground mt-6 mb-2">
          {line.slice(4)}
        </h3>
      );
      continue;
    }

    // Lists
    if (line.startsWith("- **")) {
      const match = line.match(/^- \*\*(.+?)\*\*:?\s*(.*)$/);
      if (match) {
        elements.push(
          <li key={i} className="flex gap-2 text-muted-foreground ml-4 my-1">
            <span className="text-primary mt-1.5 text-xs">●</span>
            <span>
              <strong className="text-foreground">{match[1]}:</strong> {match[2]}
            </span>
          </li>
        );
        continue;
      }
    }
    if (line.startsWith("- ")) {
      elements.push(
        <li key={i} className="flex gap-2 text-muted-foreground ml-4 my-1">
          <span className="text-primary mt-1.5 text-xs">●</span>
          <span>{renderInlineMarkdown(line.slice(2))}</span>
        </li>
      );
      continue;
    }
    if (/^\d+\.\s/.test(line)) {
      const num = line.match(/^(\d+)\.\s(.*)$/);
      if (num) {
        elements.push(
          <li key={i} className="flex gap-3 text-muted-foreground ml-4 my-1.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
              {num[1]}
            </span>
            <span className="pt-0.5">{renderInlineMarkdown(num[2])}</span>
          </li>
        );
        continue;
      }
    }

    // Empty line
    if (!line.trim()) {
      elements.push(<div key={i} className="h-2" />);
      continue;
    }

    // Paragraph with italics/bold
    elements.push(
      <p key={i} className="text-muted-foreground leading-relaxed my-1">
        {renderInlineMarkdown(line)}
      </p>
    );
  }

  return <div className="space-y-0">{elements}</div>;
}

function renderInlineMarkdown(text: string): React.ReactNode {
  // Handle inline code
  const parts: React.ReactNode[] = [];
  const regex = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let lastIndex = 0;
  let match;

  const str = text;
  const tempRegex = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  while ((match = tempRegex.exec(str)) !== null) {
    if (match.index > lastIndex) {
      parts.push(str.slice(lastIndex, match.index));
    }
    if (match[1]) {
      parts.push(
        <code key={match.index} className="rounded bg-secondary px-1.5 py-0.5 text-sm font-mono text-primary">
          {match[1]}
        </code>
      );
    } else if (match[2]) {
      parts.push(
        <strong key={match.index} className="font-semibold text-foreground">
          {match[2]}
        </strong>
      );
    } else if (match[3]) {
      parts.push(
        <em key={match.index} className="italic text-muted-foreground">
          {match[3]}
        </em>
      );
    }
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < str.length) {
    parts.push(str.slice(lastIndex));
  }
  return parts.length > 0 ? parts : text;
}

export default function ArticleDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const article = articlesMap[slug];
  const [feedbackGiven, setFeedbackGiven] = useState<"helpful" | "not_helpful" | null>(null);

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <BookOpen className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-foreground mb-2">Article not found</h1>
        <p className="text-muted-foreground mb-6">
          The article you&apos;re looking for doesn&apos;t exist or has been removed.
        </p>
        <Link
          href="/support/kb"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Knowledge Base
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6 flex-wrap">
        <Link href="/support" className="hover:text-foreground transition-colors">Support</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/support/kb" className="hover:text-foreground transition-colors">Knowledge Base</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/support/kb?category=${article.categorySlug}`} className="hover:text-foreground transition-colors">
          {article.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium truncate max-w-[200px]">{article.title}</span>
      </nav>

      {/* Article */}
      <article className="rounded-xl border border-border bg-card overflow-hidden">
        {/* Header */}
        <div className="border-b border-border bg-gradient-to-r from-primary/5 via-transparent to-transparent p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary border border-primary/20">
              {article.category}
            </span>
            {article.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-secondary px-2.5 py-0.5 text-xs text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground leading-tight">
            {article.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {article.createdAt}
            </span>
            <span className="flex items-center gap-1.5">
              <Eye className="h-4 w-4" />
              {article.viewCount} views
            </span>
            <span className="flex items-center gap-1.5">
              <ThumbsUp className="h-4 w-4" />
              {article.helpfulCount} found helpful
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8">
          <SimpleMarkdown content={article.content} />
        </div>

        {/* Feedback */}
        <div className="border-t border-border p-6 sm:p-8">
          <div className="rounded-xl bg-secondary/30 border border-border p-6 text-center">
            {feedbackGiven ? (
              <div>
                <p className="text-lg font-semibold text-foreground mb-1">
                  Thank you for your feedback!
                </p>
                <p className="text-sm text-muted-foreground">
                  Your response helps us improve our documentation.
                </p>
              </div>
            ) : (
              <>
                <p className="text-lg font-semibold text-foreground mb-1">
                  Was this article helpful?
                </p>
                <p className="text-sm text-muted-foreground mb-4">
                  Let us know if this resolved your question.
                </p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={() => setFeedbackGiven("helpful")}
                    className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-5 py-2.5 text-sm font-medium text-emerald-400 transition-all hover:bg-emerald-500/20 hover:border-emerald-500/50 active:scale-[0.98]"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    Yes, helpful
                  </button>
                  <button
                    onClick={() => setFeedbackGiven("not_helpful")}
                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-secondary px-5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-secondary/80 hover:text-foreground active:scale-[0.98]"
                  >
                    <ThumbsDown className="h-4 w-4" />
                    Not really
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </article>

      {/* Back link */}
      <div className="mt-6">
        <Link
          href="/support/kb"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Knowledge Base
        </Link>
      </div>
    </div>
  );
}
