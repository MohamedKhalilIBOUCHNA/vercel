<<<<<<< HEAD
-- MyDGX Support Portal — Knowledge Base & FAQ seed data

-- Clean slate: remove any previously seeded generic content
DELETE FROM public.faqs;
DELETE FROM public.kb_articles;
DELETE FROM public.kb_categories;

-- ---------------------------------------------------------
-- Categories
-- ---------------------------------------------------------
INSERT INTO public.kb_categories (id, name, slug, description, sort_order) VALUES
('c0000000-0000-0000-0000-000000000001', 'Getting Started', 'getting-started', 'Create your account, verify your company, and launch your first GPU instance.', 1),
('c0000000-0000-0000-0000-000000000002', 'GPU & Infrastructure', 'gpu-infrastructure', 'SSH access, Docker/SLURM workflows, storage volumes, and hardware specifications.', 2),
('c0000000-0000-0000-0000-000000000003', 'Billing & Account', 'billing-account', 'Pricing, credit quotas, invoices, payment methods, and account verification.', 3),
('c0000000-0000-0000-0000-000000000004', 'Training & Certifications', 'training-certifications', 'NVIDIA Deep Learning Institute workshops and instructor certification through Rkicy Technology.', 4)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------
-- Knowledge Base Articles
-- ---------------------------------------------------------

-- Article 1 (Getting Started)
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001',
'Getting started with MyDGX: from sign-up to first login',
'getting-started-with-mydgx',
'# Getting started with MyDGX

MyDGX is Morocco''s sovereign GPU cloud, giving you on-demand access to NVIDIA RTX A6000, L40S, and DGX A100 compute from data centers located in Rabat.

### 1. Create your account
Go to the sign-up page and register with either an email/password combination or a magic link. You will need to confirm your email before continuing.

### 2. Choose your account type
- **Individual**: instant access to RTX A6000 and L40S instances, with standard credit limits.
- **Organization**: higher quotas, invoicing on request, and access to DGX A100 pods once verification is complete.

### 3. Add credit
Top up your balance from the Billing tab before launching an instance — instances cannot start with a zero balance.

### 4. Launch your first instance
From the dashboard, pick a GPU type, region, and image, then click **Deploy**. Provisioning usually takes a few minutes; the instance status will change from *Provisioning* to *Running* once it is ready.

Once running, head to the SSH access article in this category to connect to your node.',
ARRAY['onboarding', 'signup', 'account', 'first steps'], true, 0, 0, 0);

-- Article 2 (Getting Started)
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000001',
'Verifying your organization account (ICE / RC)',
'verify-organization-account',
'# Verifying your organization account

Organization accounts unlock higher quotas, deferred payment terms, and access to DGX A100 pods. Verification is required before these features are enabled.

### Documents required
- **ICE** (Identifiant Commun de l''Entreprise)
- **RC** (Registre du Commerce)
- A valid company email address matching your organization''s domain

### Submitting your documents
1. Open **Account Settings → Organization**.
2. Upload clear scans or photos of your ICE and RC (PDF, JPG, or PNG, under 10 MB each).
3. Submit the request. Our team typically reviews submissions within 1–2 business days.

### After approval
Once approved, your account is upgraded automatically: your dashboard will show your organization name, a raised default quota, and the option to request a purchase order (Bon de Commande) instead of prepaying by card.

If your documents are rejected, you will receive an email explaining why and can resubmit at any time.',
ARRAY['organization', 'verification', 'ICE', 'RC', 'account'], true, 0, 0, 0);

-- Article 3 (Getting Started)
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000001',
'Choosing the right GPU for your workload',
'choosing-the-right-gpu',
'# Choosing the right GPU for your workload

MyDGX offers three GPU tiers. Picking the right one saves you money and avoids out-of-memory errors mid-training.

### RTX A6000 — 48 GB VRAM
Best for: small-to-medium model fine-tuning, computer vision workloads, inference serving, and general experimentation. The most cost-effective option for most individual users.

### NVIDIA L40S — 48 GB VRAM
Best for: workloads that benefit from newer tensor cores and faster mixed-precision throughput, such as diffusion model training/inference and larger vision transformers.

### DGX A100 — 80 GB SXM4 VRAM per GPU, NVLink interconnect
Best for: large language model fine-tuning, multi-GPU distributed training, and any workload that needs high-bandwidth GPU-to-GPU communication. Available as single-GPU slices or full pods, and requires a verified organization account.

### Rule of thumb
If your model and optimizer states comfortably fit under 40 GB, start with an RTX A6000. If you hit memory pressure or need multi-GPU scaling, move up to L40S or DGX A100 rather than over-provisioning from day one.',
ARRAY['gpu', 'rtx a6000', 'l40s', 'dgx a100', 'hardware'], true, 0, 0, 0);

-- Article 4 (GPU & Infrastructure)
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000002',
'Connecting to your instance via SSH',
'connect-via-ssh',
'# Connecting to your instance via SSH

Once your instance status is **Running**, a connection string appears in your dashboard.

### Requirements
- An SSH client (built into Linux/macOS; use Git Bash, WSL, or PuTTY on Windows).
- The private key matching the public key you registered at checkout.

### Steps
1. Secure your key file so SSH will accept it:
   ```bash
   chmod 400 /path/to/your-key.pem
   ```
2. Connect using the exact command shown in your dashboard:
   ```bash
   ssh -i /path/to/your-key.pem ubuntu@<node-ip> -p <port>
   ```

### Common issues
- **Permission denied (publickey)**: double-check you are using the key generated for this specific instance, and that its permissions are `400`.
- **Connection timed out**: some corporate or campus networks block non-standard SSH ports — try a different network, or contact support to confirm the node is reachable.
- **Host key changed warning**: this is expected the first time you connect after an instance rebuild; remove the old entry from `~/.ssh/known_hosts` if prompted.',
ARRAY['ssh', 'connect', 'access', 'troubleshooting'], true, 0, 0, 0);

-- Article 5 (GPU & Infrastructure)
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000002',
'Running GPU-accelerated Docker containers',
'gpu-docker-containers',
'# Running GPU-accelerated Docker containers

Every MyDGX instance ships with the NVIDIA Container Toolkit preinstalled, so containers can access the GPU without extra setup.

### Verify GPU access
```bash
docker run --gpus all -it --rm nvcr.io/nvidia/pytorch:24.02-py3 nvidia-smi
```
If this prints your GPU details, your container runtime is correctly configured.

### Recommended base images
- **PyTorch**: `nvcr.io/nvidia/pytorch:<tag>-py3`
- **TensorFlow**: `nvcr.io/nvidia/tensorflow:<tag>-py3`
- **CUDA only**: `nvcr.io/nvidia/cuda:<version>-devel-ubuntu22.04`

Pulling from NVIDIA NGC ensures the CUDA, cuDNN, and driver versions inside the container are compatible with the drivers already installed on the host.

### docker-compose example
```yaml
services:
  training:
    image: nvcr.io/nvidia/pytorch:24.02-py3
=======
-- Seed KB Categories
INSERT INTO public.kb_categories (id, name, slug, description, sort_order) VALUES
('c0000000-0000-0000-0000-000000000001', 'Getting Started', 'getting-started', 'Everything you need to know to set up your account and access your nodes.', 1),
('c0000000-0000-0000-0000-000000000002', 'GPU & Infrastructure', 'gpu-infrastructure', 'Technical guides on SLURM, Docker containers, volume mounting, and hardware specs.', 2),
('c0000000-0000-0000-0000-000000000003', 'Billing & Account', 'billing-account', 'Guides on pricing, credit allocations, invoices, and company verification.', 3),
('c0000000-0000-0000-0000-000000000004', 'Training & Certifications', 'training-certifications', 'Information about Nvidia official training courses and professional certificates.', 4)
ON CONFLICT (id) DO NOTHING;

-- Seed KB Articles
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
-- Article 1 (Getting Started)
('a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001',
'How to connect to your GPU instance via SSH',
'connect-gpu-ssh',
'# How to connect to your GPU instance via SSH

To connect to your leased GPU or DGX instance on MyDGX, follow this guide. Once your instance is allocated and its status changes to **Running**, you will receive an SSH connection string in your dashboard.

### Prerequisites
- An SSH client installed (standard in Linux/macOS, or Git Bash / PuTTY on Windows).
- The private key file (`id_rsa` or similar) that matches the public key uploaded to your profile during checkout.

### Connection Steps
1. Locate your private key path on your machine.
2. Ensure file permissions are set correctly to secure it:
   ```bash
   chmod 400 /path/to/your-private-key.pem
   ```
3. Connect using the SSH command provided in your dashboard:
   ```bash
   ssh -i /path/to/your-private-key.pem ubuntu@node-ip-address -p port_number
   ```
   *Replace `node-ip-address` and `port_number` with your specific values.*

### Troubleshooting
- **Permission denied (publickey):** Verify that you are pointing to the correct private key, and that its permissions are strictly `400`.
- **Connection timeout:** Ensure you aren''t behind a corporate firewall that blocks custom SSH ports. Contact support if the node IP does not respond to ping.',
ARRAY['ssh', 'connect', 'getting started', 'key'], true, 142, 23, 2),

-- Article 2 (Getting Started)
('a0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000001',
'Creating and managing your MyDGX account',
'manage-mydgx-account',
'# Creating and managing your MyDGX account

Welcome to MyDGX, Morocco''s sovereign GPU cloud. Creating an account is simple, but company accounts require verification to access high-end nodes (DGX A100).

### Step-by-Step Sign Up
1. Visit [mydgx.ma/signup](https://mydgx.ma/signup).
2. Enter your email and password, or choose the Magic Link sign-in.
3. Confirm your email address by clicking the link sent to your inbox.
4. Complete your profile details, including your full name, company name (if applicable), and phone number.

### Personal vs. Corporate Account
- **Personal:** Grants immediate access to RTX A6000 and L40S instances. Subject to lower credit limits.
- **Corporate:** Unlocks custom quotas, post-payment terms, and dedicated DGX pods. To verify your corporate account, upload your ICE (Identifiant Commun de l''Entreprise) and RC (Registre du Commerce) in the account settings panel.',
ARRAY['account', 'sign up', 'verification', 'profile', 'ICE'], true, 98, 12, 1),

-- Article 3 (GPU & Infrastructure)
('a0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000002',
'Running Docker containers on MyDGX nodes',
'docker-containers-setup',
'# Running Docker containers on MyDGX nodes

All MyDGX GPU instances come pre-configured with the **NVIDIA Container Toolkit** to run GPU-accelerated Docker containers out of the box.

### Launching a GPU-enabled Container
To run a container and grant it access to the node''s GPUs, use the `--gpus all` flag in your docker run command:

```bash
docker run --gpus all -it --rm nvcr.io/nvidia/pytorch:23.10-py3 nvidia-smi
```

This command runs a PyTorch container from Nvidia NGC and runs `nvidia-smi` inside to verify GPU access.

### Useful NGC Containers
We recommend using official containers from NVIDIA GPU Cloud (NGC) which are optimized for performance:
- **PyTorch:** `nvcr.io/nvidia/pytorch:xx.xx-py3`
- **TensorFlow:** `nvcr.io/nvidia/tensorflow:xx.xx-py3`
- **CUDA Base:** `nvcr.io/nvidia/cuda:xx.x.x-devel-ubuntu22.04`

### Docker Compose
To use Docker Compose, ensure your `docker-compose.yml` specifies the Nvidia driver capabilities:
```yaml
version: ''3.8''
services:
  gpu-service:
    image: nvcr.io/nvidia/pytorch:23.10-py3
>>>>>>> 0344d73
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: all
              capabilities: [gpu]
<<<<<<< HEAD
```
Compose requires Docker Compose v2 with the NVIDIA runtime configured as default, which is already the case on MyDGX images.',
ARRAY['docker', 'containers', 'ngc', 'gpu'], true, 0, 0, 0);

-- Article 6 (GPU & Infrastructure)
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000002',
'Running multi-node jobs with SLURM',
'slurm-multi-node-jobs',
'# Running multi-node jobs with SLURM

Shared DGX pods are managed by SLURM, letting multiple users queue and share cluster resources fairly.

### Everyday commands
- `sinfo` — list partitions and node availability
- `squeue` — see what is queued or running
- `scancel <job_id>` — cancel your job
- `srun --gpus=1 --pty bash` — grab an interactive shell with one GPU

### Example batch script
```bash
#!/bin/bash
#SBATCH --job-name=finetune-run
#SBATCH --partition=dgx-a100
#SBATCH --nodes=1
#SBATCH --gpus=2
#SBATCH --time=08:00:00
#SBATCH --output=logs/%j.log

module load cuda/12.2
python3 train.py --epochs 20 --batch-size 64
```
Submit it with `sbatch job.sh`, then track progress with `squeue -u $USER` and inspect `logs/<job_id>.log`.

### Tips
- Request only the GPUs and time you need — overestimating `--time` delays your job in the queue behind others.
- Use `--dependency=afterok:<job_id>` to chain jobs (e.g., preprocessing before training) without babysitting the queue.',
ARRAY['slurm', 'batch jobs', 'cluster', 'sbatch'], true, 0, 0, 0);

-- Article 7 (GPU & Infrastructure)
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000007', 'c0000000-0000-0000-0000-000000000002',
'Fixing CUDA out-of-memory errors',
'fix-cuda-out-of-memory',
'# Fixing CUDA out-of-memory errors

If training crashes with `RuntimeError: CUDA out of memory`, work through these steps in order.

### 1. Confirm what''s actually using VRAM
```bash
watch -n 1 nvidia-smi
```
Check whether another process on the same instance is holding memory before assuming your job is the sole cause.

### 2. Quick software fixes
- Lower the batch size (e.g., 64 → 32) and retry.
- Clear cached allocations between runs:
=======
```',
ARRAY['docker', 'containers', 'gpu', 'nvidia-smi', 'docker-compose'], true, 210, 45, 3),

-- Article 4 (GPU & Infrastructure)
('a0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000002',
'Submitting batch jobs using SLURM workloads',
'slurm-batch-jobs',
'# Submitting batch jobs using SLURM workloads

For multi-node training and shared cluster setups, MyDGX utilizes the **SLURM workload manager** to queue, allocate, and execute computations.

### Basic SLURM Command Reference
- `sinfo`: View node status and available partitions.
- `squeue`: View active queue of jobs.
- `scancel <job_id>`: Cancel a queued or running job.
- `srun --gpus=1 --pty bash`: Start an interactive shell with 1 GPU allocated.

### Creating a Batch Script (`job.sh`)
To submit a script to run in the background, write a submission file specifying the resource directives:

```bash
#!/bin/bash
#SBATCH --job-name=deep-learning-train
#SBATCH --partition=dgx-a100
#SBATCH --nodes=1
#SBATCH --ntasks-per-node=1
#SBATCH --gpus=4
#SBATCH --time=12:00:00
#SBATCH --output=logs/train_%j.log

# Load environment modules (if applicable)
module load cuda/12.1

# Run training
python3 train.py --epochs 50 --batch-size 128
```

Submit the script with:
```bash
sbatch job.sh
```',
ARRAY['slurm', 'batch', 'sinfo', 'sbatch', 'gpu cluster', 'cuda'], true, 115, 18, 0),

-- Article 5 (GPU & Infrastructure)
('a0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000002',
'Troubleshooting PyTorch CUDA Out Of Memory (OOM) errors',
'pytorch-cuda-oom-troubleshooting',
'# Troubleshooting PyTorch CUDA Out Of Memory (OOM) errors

A common error when training deep learning models is: `RuntimeError: CUDA out of memory. Tried to allocate...`. Here is how to diagnose and fix VRAM issues on MyDGX.

### 1. Monitor VRAM in Real Time
While your job is running, execute the following command in a separate SSH pane to see allocation:
```bash
watch -n 1 nvidia-smi
```

### 2. Immediate Software Fixes
- **Reduce Batch Size:** The quickest fix is to lower the batch size. Reduce it by half (e.g., from 64 to 32) and see if the training succeeds.
- **Run Garbage Collection:** Clear cached PyTorch memory allocation between training loops or on exception:
>>>>>>> 0344d73
  ```python
  import torch
  torch.cuda.empty_cache()
  ```
<<<<<<< HEAD
- Switch to mixed precision, which can cut memory use roughly in half:
=======
- **Use Mixed Precision (FP16):** Reduces memory usage by up to 50% while speeding up execution.
>>>>>>> 0344d73
  ```python
  from torch.cuda.amp import autocast
  with autocast():
      output = model(inputs)
  ```
<<<<<<< HEAD
- Enable gradient checkpointing for large models to trade compute for memory.

### 3. Scale up hardware
If the workload genuinely needs more VRAM (e.g., fine-tuning a large model), move from RTX A6000/L40S (48 GB) to a DGX A100 (80 GB, NVLink), which also helps if you can shard the model across multiple GPUs.',
ARRAY['cuda', 'oom', 'vram', 'troubleshooting', 'pytorch'], true, 0, 0, 0);

-- Article 8 (GPU & Infrastructure)
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000008', 'c0000000-0000-0000-0000-000000000002',
'Attaching and mounting persistent storage',
'attach-persistent-storage',
'# Attaching and mounting persistent storage

Instance root disks are ephemeral: data is lost when the instance is deleted. Use a Persistent Storage Volume for anything you need to keep.

### Create and attach a volume
1. Go to **Storage → Create Volume**, choose a size and region matching your instance.
2. Select your running instance and click **Attach**.

### Format and mount (first use only)
```bash
lsblk                      # find the new device, e.g. /dev/vdb
sudo mkfs.ext4 /dev/vdb    # only on a brand-new, empty volume
sudo mkdir -p /mnt/data
sudo mount /dev/vdb /mnt/data
sudo chown -R ubuntu:ubuntu /mnt/data
```

### Keep it mounted across reboots
Add this line to `/etc/fstab`:
```text
/dev/vdb  /mnt/data  ext4  defaults,nofail  0  2
```

Volumes can be detached and reattached to a different instance, which is the recommended way to move datasets or checkpoints between runs without re-uploading them.',
ARRAY['storage', 'volumes', 'persistence', 'ext4'], true, 0, 0, 0);

-- Article 9 (Billing & Account)
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000009', 'c0000000-0000-0000-0000-000000000003',
'Pricing and payment methods',
'pricing-and-payment-methods',
'# Pricing and payment methods

Rates are billed hourly and shown in Moroccan Dirham (MAD), excluding 20% VAT.

| GPU | Rate |
|---|---|
| RTX A6000 (48 GB) | 15 MAD/hour |
| L40S (48 GB) | 20 MAD/hour |
| DGX A100 (80 GB, per GPU slice) | 45 MAD/hour |

Stopped (but not deleted) instances only incur storage charges, billed at 0.05 MAD/GB per month.

### Ways to pay
1. **Card**: Visa, Mastercard, or CMI — credit is added instantly.
2. **Bank transfer**: minimum 2,000 MAD; credit is applied once the transfer is confirmed, usually within 24–48 business hours.
3. **Purchase order**: available to verified organization accounts; contact `sales@mydgx.ma` to set up invoicing terms.

Choose the method that matches how quickly you need compute: card for immediate access, bank transfer or purchase order for planned, larger allocations.',
ARRAY['pricing', 'billing', 'MAD', 'payment', 'invoicing'], true, 0, 0, 0);

-- Article 10 (Billing & Account)
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000010', 'c0000000-0000-0000-0000-000000000003',
'Understanding credit balance, quotas, and suspensions',
'credit-balance-quotas-suspensions',
'# Understanding credit balance, quotas, and suspensions

### How your balance works
Prepaid credit sits in your dashboard as a MAD balance and is deducted hourly while instances run. You''ll get an email at 10% remaining balance, and again if you hit zero.

### What happens at zero balance
Running instances are automatically suspended — not deleted. Storage volumes are preserved for 7 days, giving you time to top up before anything is permanently removed.

### Default quotas (new accounts)
- Up to 2 concurrent RTX A6000 instances
- Up to 1 concurrent L40S instance
- 0 DGX A100 nodes (requires organization verification and a quota increase request)

### Requesting a higher quota
Go to **Quotas** in your dashboard and submit a request describing your workload and expected duration. Verified organization accounts are reviewed faster and typically receive larger default allocations.',
ARRAY['credits', 'quota', 'suspension', 'balance'], true, 0, 0, 0);

-- Article 11 (Training & Certifications)
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000011', 'c0000000-0000-0000-0000-000000000004',
'NVIDIA Deep Learning Institute (DLI) workshops in Morocco',
'nvidia-dli-workshops',
'# NVIDIA Deep Learning Institute (DLI) workshops in Morocco

As a certified NVIDIA partner, Rkicy Technology runs instructor-led DLI workshops directly on MyDGX infrastructure.

### Courses currently offered
- **Fundamentals of Deep Learning** — entry-level workshop covering training, optimization, and deployment.
- **Building Transformer-Based NLP Applications** — intermediate course covering BERT, GPT-style models, and modern transformer architectures.
- **Accelerating CUDA C++ Applications** — high-performance computing with parallel C++.

### How to register
1. Go to **Formations & Certifications** on the MyDGX homepage.
2. Choose a course and submit the registration form.
3. Once approved, you''ll receive an invoice; payment confirms your seat.
4. You get a classroom link and temporary GPU credits for the lab exercises during the workshop.

Each course concludes with a certificate of competency issued directly by NVIDIA.',
ARRAY['dli', 'nvidia', 'training', 'workshops', 'certification'], true, 0, 0, 0);

-- Article 12 (Training & Certifications)
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000012', 'c0000000-0000-0000-0000-000000000004',
'Becoming a certified NVIDIA DLI instructor',
'become-dli-instructor',
'# Becoming a certified NVIDIA DLI instructor

Academic staff and professional trainers in Morocco can become certified NVIDIA DLI instructors in partnership with Rkicy Technology.

### Requirements
- Solid Python/C++ background and familiarity with a deep learning framework (PyTorch or TensorFlow).
- Attendance of at least one official DLI course as a student.
- A passing score on the technical content exam.
- A 30-minute teaching demonstration evaluated by NVIDIA master trainers.

### What you get
- Access to NVIDIA''s official slides, textbooks, and sandbox lab environments.
- Rights to teach NVIDIA-branded courses at your university or company.
- An official NVIDIA certificate and listing in NVIDIA''s public instructor directory.

To apply, contact `dli-support@mydgx.ma` — sponsorship for the exam and demonstration can be arranged for eligible candidates.',
ARRAY['dli', 'instructor', 'certification', 'training'], true, 0, 0, 0);

-- ---------------------------------------------------------
-- FAQs
-- ---------------------------------------------------------
INSERT INTO public.faqs (question, answer, category, sort_order, published) VALUES
('What GPUs can I lease on MyDGX?', 'RTX A6000 (48 GB), NVIDIA L40S (48 GB), and NVIDIA DGX A100 slices or full pods (80 GB per GPU, NVLink). Live availability is shown in the deployment panel before you launch.', 'GPU & Infrastructure', 1, true),
('Are MyDGX instances hosted in Morocco?', 'Yes. All instances run in sovereign data centers in Rabat, ensuring low latency for local users and compliance with national data residency requirements.', 'Getting Started', 2, true),
('Do I need to install NVIDIA drivers or CUDA myself?', 'No. Every instance ships with the correct NVIDIA drivers, CUDA 11.8/12.1/12.2, and the Docker/NVIDIA Container Toolkit preinstalled. We recommend pulling containers from NVIDIA NGC to keep dependencies consistent.', 'GPU & Infrastructure', 3, true),
('How is billing calculated?', 'Hourly, charged at the end of each hour an instance runs. A stopped instance only accrues storage charges at 0.05 MAD/GB per month.', 'Billing & Account', 4, true),
('What happens if my balance reaches zero?', 'Running instances are suspended automatically, and storage volumes are kept for 7 days so you can top up before anything is deleted.', 'Billing & Account', 5, true),
('What is the difference between a personal and an organization account?', 'Personal accounts get instant access to RTX A6000/L40S with standard quotas. Organization accounts require ICE/RC verification but unlock higher quotas, invoicing, and DGX A100 access.', 'Getting Started', 6, true),
('Can I pay by bank transfer or purchase order?', 'Yes. Bank transfers (minimum 2,000 MAD) are credited within 24–48 business hours, and verified organization accounts can request purchase-order billing via sales@mydgx.ma.', 'Billing & Account', 7, true),
('How do I register for an NVIDIA DLI workshop?', 'Go to Formations & Certifications on the homepage, pick a course, and submit the registration form. An invoice follows approval, and payment confirms your seat.', 'Training & Certifications', 8, true);
INSERT INTO public.faqs (question, answer, category, sort_order, published) VALUES
('How long does it take to provision a GPU instance?', 'Most instances move from "Provisioning" to "Running" within a few minutes. DGX A100 pods can occasionally take longer during high-demand periods since they are shared cluster resources.', 'Getting Started', 9, true),
('Can I switch between a personal and an organization account later?', 'Yes. You can start with a personal account and request organization verification at any time from Account Settings — your existing instances and data are preserved during the upgrade.', 'Getting Started', 10, true),
('What operating system images are available?', 'MyDGX offers Ubuntu-based images preconfigured with NVIDIA drivers, CUDA, and Docker. Custom images can be requested for organization accounts by contacting support.', 'Getting Started', 11, true),
('Can I resize my storage volume after creating it?', 'Storage volumes cannot be resized in place. To increase capacity, create a new larger volume, mount both, and copy your data over before detaching the old one.', 'GPU & Infrastructure', 12, true),
('Why is my instance unreachable after a reboot?', 'This is usually because the SSH host key changed after a rebuild, or a persistent volume was not re-mounted via /etc/fstab. Check the SSH troubleshooting and storage articles in the knowledge base.', 'GPU & Infrastructure', 13, true),
('Can I run multiple containers on the same GPU?', 'Yes, as long as combined VRAM usage stays within your GPU''s capacity. Use nvidia-smi to monitor shared memory usage across containers running on the same instance.', 'GPU & Infrastructure', 14, true),
('Does MyDGX support Jupyter notebooks?', 'Yes. You can launch JupyterLab inside any NGC container (e.g., the PyTorch image) and access it via SSH port forwarding, or use a pre-configured Jupyter image if available in the deployment panel.', 'GPU & Infrastructure', 15, true),
('Is there a discount for long-term or reserved GPU usage?', 'Verified organization accounts can request custom reserved-capacity pricing for long-running workloads by contacting sales@mydgx.ma with expected duration and GPU type.', 'Billing & Account', 16, true),
('Can I get an invoice for my prepaid card payments?', 'Yes. Invoices for all payments, including card top-ups, are available for download from the Billing tab in your dashboard.', 'Billing & Account', 17, true),
('Do unused credits expire?', 'No, prepaid credits do not expire and remain on your account balance until used.', 'Billing & Account', 18, true),
('Is there a student or academic discount for DLI courses?', 'Public universities and verified academic institutions can request discounted DLI course pricing through dli-support@mydgx.ma when submitting a purchase order.', 'Training & Certifications', 19, true),
('Do I get a certificate after completing a DLI course?', 'Yes. Each completed DLI course concludes with an official NVIDIA certificate of competency, issued directly by NVIDIA and listed under your profile.', 'Training & Certifications', 20, true);
=======

### 3. Hardware Scaling
If your model requires more VRAM (e.g., LLM fine-tuning), upgrade your instance:
- **RTX A6000:** 48 GB VRAM.
- **NVIDIA L40S:** 48 GB VRAM (faster tensor cores).
- **DGX A100:** 80 GB SXM4 VRAM with high-speed NVLink interconnect.',
ARRAY['cuda', 'oom', 'pytorch', 'vram', 'nvidia-smi'], true, 310, 89, 4),

-- Article 6 (GPU & Infrastructure)
('a0000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000002',
'Mounting persistent storage volumes to your instances',
'mounting-persistent-storage-volumes',
'# Mounting persistent storage volumes to your instances

MyDGX instances are ephemeral by default, meaning data on the root partition is lost when the instance is deleted. For persistent data storage, always attach a **Persistent Storage Volume**.

### Creating and Attaching a Volume
1. Go to **Storage** in the dashboard.
2. Click **Create Volume**, specify size (e.g. 500GB) and region.
3. Select your running instance and click **Attach Volume**.

### Formatting and Mounting the Volume
Once attached, you must format (if first time) and mount it to a directory on your filesystem.

1. SSH into your node and identify the disk identifier (e.g. `/dev/vdb`):
   ```bash
   lsblk
   ```
2. Format the volume with ext4 filesystem (ONLY run this on new, blank volumes):
   ```bash
   sudo mkfs.ext4 /dev/vdb
   ```
3. Create a mount point:
   ```bash
   sudo mkdir -p /mnt/data
   ```
4. Mount the volume:
   ```bash
   sudo mount /dev/vdb /mnt/data
   ```
5. Adjust permissions so your user can write to it:
   ```bash
   sudo chown -R ubuntu:ubuntu /mnt/data
   ```

### Persistent Mounts across Reboots
To auto-mount on reboot, add this entry to your `/etc/fstab` file:
```text
/dev/vdb  /mnt/data  ext4  defaults,nofail  0  2
```',
ARRAY['storage', 'volume', 'mount', 'ext4', 'persistent'], true, 160, 31, 1),

-- Article 7 (Billing & Account)
('a0000000-0000-0000-0000-000000000007', 'c0000000-0000-0000-0000-000000000003',
'Pricing structure and payment options',
'pricing-payment-options',
'# Pricing structure and payment options

We offer flexible billing plans to accommodate academic researchers, startups, and large scale enterprises in Morocco and abroad.

### Hourly Pricing Matrix (Standard Rates)
- **NVIDIA RTX A6000:** 15 MAD / hour
- **NVIDIA L40S:** 20 MAD / hour
- **DGX A100 (80GB SXM4):** 45 MAD / hour per GPU node slice.

*All prices are in Moroccan Dirham (MAD) and exclude VAT (20% applicable in Morocco).*

### Payment Methods
1. **Credit Cards:** Visa, Mastercard, CMI (Moroccan Interbank Card). Credits are added instantly.
2. **Bank Transfer (Virement):** Minimum transfer of 2,000 MAD. Credits will be loaded to the portal once transfer confirmation is verified (typically 24-48 business hours).
3. **Purchase Order (Bon de Commande):** Available for verified corporate accounts and public universities. Custom contracts and invoices are generated. Contact `sales@mydgx.ma` to arrange corporate billing terms.',
ARRAY['pricing', 'billing', 'payment', 'MAD', 'bank transfer', 'bon de commande'], true, 185, 29, 0),

-- Article 8 (Billing & Account)
('a0000000-0000-0000-0000-000000000008', 'c0000000-0000-0000-0000-000000000003',
'How credit quotas and billing allocations work',
'credit-quotas-billing',
'# How credit quotas and billing allocations work

To manage cluster workloads and prevent unexpected spending, MyDGX utilizes a credit quota allocation model.

### Credit Balance
- You purchase prepaid credits that display in your dashboard as a MAD balance.
- Active GPU instances deduct from this balance hourly.
- If your balance reaches **0 MAD**, your instances will be automatically suspended. You will receive email notifications at 10% remaining balance and at suspension. Suspended instances retain disk volumes for 7 days before permanent deletion.

### Quota Allocations
New accounts have a default concurrent resource quota of:
- Maximum 2 active RTX A6000 nodes.
- Maximum 1 active L40S node.
- 0 DGX A100 nodes.

To request a quota increase, go to your **Quotas** page in the dashboard and submit an increase form, detailing your workload and duration requirements.',
ARRAY['billing', 'quota', 'credits', 'suspension', 'sales'], true, 76, 11, 2),

-- Article 9 (Training & Certifications)
('a0000000-0000-0000-0000-000000000009', 'c0000000-0000-0000-0000-000000000004',
'Nvidia Deep Learning Institute (DLI) courses and scheduling',
'nvidia-dli-courses',
'# Nvidia Deep Learning Institute (DLI) courses and scheduling

As Rkicy Technology is a certified partner, MyDGX organizes local, instructor-led **Nvidia Deep Learning Institute (DLI)** workshops in Morocco.

### Available Courses
We offer DLI certifications in:
- **Fundamentals of Deep Learning:** Comprehensive entry-level workshop covering training, optimization, and deploying neural networks.
- **Building Transformer-Based Natural Language Processing Applications:** Intermediate course focusing on BERT, GPT, and modern transformer architectures.
- **Accelerating CUDA C++ Applications:** High-performance computing fundamentals using Parallel C++ algorithms.

### How to Register
1. Head to the **Formations & Certifications** section on our homepage.
2. Select the course you wish to attend and fill out the request form.
3. Once approved, you will receive an invoice. Payment confirms registration.
4. You will get a dedicated classroom link and temporary GPU credits to perform lab exercises during the workshop.',
ARRAY['dli', 'nvidia', 'courses', 'training', 'certification', 'workshops'], true, 220, 52, 1),

-- Article 10 (Training & Certifications)
('a0000000-0000-0000-0000-000000000010', 'c0000000-0000-0000-0000-000000000004',
'Getting certified as an Nvidia DLI Instructor',
'dli-instructor-certification',
'# Getting certified as an Nvidia DLI Instructor

If you are an academic professor or professional trainer in Morocco, you can partner with Rkicy Technology to become a certified **Nvidia DLI Certified Instructor**.

### Requirements
- Strong programming background in Python, C++, and basic familiarity with deep learning frameworks (PyTorch or TensorFlow).
- Participation in at least one official DLI course as a student.
- Successful pass of the technical content exam.
- Delivery of a 30-minute teaching demonstration assessed by Nvidia master trainers.

### Benefits of Certification
- Access to Nvidia''s official curriculum slides, textbooks, and interactive sandbox environments.
- Right to run Nvidia-branded courses in your university or company.
- Nvidia certificate and recognition badge in their public directory.

Contact `dli-support@mydgx.ma` to submit your application and request sponsorship.',
ARRAY['dli', 'instructor', 'certification', 'training', 'partner'], true, 130, 24, 0);

-- Seed FAQs
INSERT INTO public.faqs (question, answer, category, sort_order, published) VALUES
('What GPUs are available to lease?', 'We currently offer the NVIDIA RTX A6000 (48GB VRAM), NVIDIA L40S (48GB VRAM), and high-performance slices or full pods of the NVIDIA DGX A100 (80GB VRAM). Check real-time inventory in the configuration panel.', 'GPU & Infrastructure', 1, true),
('How is billing calculated?', 'Billing is calculated on an hourly basis. Any running instance is charged at the end of each hour. Stopped instances only incur storage volume charges, which are billed at 0.05 MAD/GB per month.', 'Billing & Account', 2, true),
('What happens if my credit balance goes to zero?', 'To prevent unpaid usage, your instance will be suspended if your balance hits 0 MAD. The virtual machine state is saved and storage volumes are preserved for 7 days, giving you time to top up your account.', 'Billing & Account', 3, true),
('Are the servers hosted in Morocco?', 'Yes! All MyDGX GPU cloud instances are hosted in sovereign data centers located in Rabat, Morocco. This guarantees low latency for local clients and compliance with national data residency regulations.', 'Getting Started', 4, true),
('Do you provide support for setting up CUDA drivers?', 'All our instances come pre-installed with the correct NVIDIA drivers, CUDA 11.8/12.1/12.2, and Docker toolkit. You do not need to compile drivers yourself. We recommend using NGC containers to manage dependencies.', 'GPU & Infrastructure', 5, true);
>>>>>>> 0344d73
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000014', 'c0000000-0000-0000-0000-000000000002',
'Présentation du NVIDIA DGX Spark : le supercalculateur IA de bureau',
'dgx-spark-presentation',
'# Présentation du NVIDIA DGX Spark

Le NVIDIA DGX Spark est un supercalculateur IA personnel au format compact (15 x 15 x 5 cm environ), conçu pour amener la puissance des data centers directement sur le bureau des développeurs, chercheurs et data scientists.

## Caractéristiques techniques

| Caractéristique | Détail |
|-----------------|--------|
| **Puce** | NVIDIA GB10 Grace Blackwell Superchip |
| **CPU** | 20 cœurs Arm (10 Cortex-X925 + 10 Cortex-A725) |
| **GPU** | Architecture Blackwell, Tensor Cores 5e génération, RT Cores 4e génération |
| **Performance IA** | Jusqu''à 1 PFLOPS (FP4, avec sparsité) |
| **Mémoire unifiée** | 128 GB LPDDR5x (partagée CPU/GPU via NVLink-C2C) |
| **Stockage** | 4 TB NVMe M.2 auto-chiffré |
| **Réseau** | ConnectX-7 200 Gb/s, 10 GbE, Wi-Fi 7, Bluetooth 5.3 |
| **OS** | NVIDIA DGX OS (base Ubuntu 24.04) |

## Utilisations principales

- **Prototypage et fine-tuning local** de modèles jusqu''à 70 milliards de paramètres
- **Inférence** de modèles jusqu''à 200 milliards de paramètres (405B en configuration double DGX Spark)
- **Développement d''agents IA autonomes** en local, sans dépendance au cloud
- **Enseignement et recherche** : plateforme pédagogique pour les universités

## DGX Spark vs DGX A100

| Critère | DGX Spark | DGX A100 |
|---------|-----------|----------|
| Format | Bureau (compact) | Rack data center |
| Mémoire | 128 GB unifiée | 640 GB (80 GB x 8 GPU) |
| Performance | 1 PFLOPS (FP4) | Plusieurs PFLOPS (multi-GPU) |
| Usage cible | Prototypage individuel, développement local | Entraînement à grande échelle, production |
| Connexion multi-systèmes | Oui, via QSFP (2 unités) | Oui, via NVLink/InfiniBand |

Le DGX Spark n''est pas destiné à remplacer le DGX A100 pour l''entraînement de modèles massifs, mais à offrir un environnement de développement local cohérent avec l''écosystème DGX, permettant de migrer facilement les charges de travail vers le cloud ou le data center une fois validées.',
ARRAY['dgx', 'spark', 'nvidia', 'gpu', 'architecture', 'performance', 'grace-blackwell'],
true, 0, 0, 0);

INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000015', 'c0000000-0000-0000-0000-000000000002',
'DGX A100 ou DGX Spark : quel système choisir selon votre besoin ?',
'dgx-a100-vs-spark-choix',
'# DGX A100 ou DGX Spark : lequel choisir ?

Ce guide compare les deux plateformes NVIDIA DGX afin d''aider à choisir la solution la plus adaptée selon le cas d''usage.

## Résumé rapide

| Besoin | Recommandation |
|--------|-----------------|
| Entraînement de LLM à grande échelle | DGX A100 |
| Fine-tuning de gros modèles en production | DGX A100 |
| Prototypage individuel / développement local | DGX Spark |
| Budget limité, usage ponctuel | DGX Spark |
| Charge de travail multi-utilisateurs | DGX A100 |
| Mobilité / usage sur site client | DGX Spark |

## Cas d''usage détaillés

### Choisir le DGX A100 si :
- Vous entraînez des modèles de plusieurs dizaines de milliards de paramètres depuis zéro
- Vous avez besoin de calcul haute performance (HPC) mutualisé entre plusieurs équipes
- Vos charges de travail nécessitent plus de 128 GB de mémoire GPU
- Vous exploitez déjà une infrastructure de calcul partagée (cluster, cloud privé)

### Choisir le DGX Spark si :
- Vous développez et testez des prototypes avant de passer à l''échelle
- Vous travaillez avec des modèles jusqu''à 70B (fine-tuning) ou 200B (inférence)
- Vous souhaitez un poste de travail IA dédié, sans réservation de ressources partagées
- Vous privilégiez la portabilité et l''autonomie (formation, recherche universitaire, développement d''agents)

## Complémentarité

Les deux systèmes partagent le même écosystème logiciel NVIDIA (CUDA, NVIDIA AI stack), ce qui permet un passage fluide du prototypage sur DGX Spark vers l''entraînement à grande échelle sur DGX A100 ou DGX Cloud, sans réécriture du code.',
ARRAY['dgx', 'a100', 'spark', 'nvidia', 'comparatif', 'choix'],
true, 0, 0, 0);
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000016', 'c0000000-0000-0000-0000-000000000002',
'Cas d''usage du NVIDIA DGX A100 : quand l''utiliser ?',
'dgx-a100-cas-usage',
'# Cas d''usage du NVIDIA DGX A100

Le DGX A100 est conçu pour les charges de travail IA les plus intensives. Voici les scénarios où il apporte le plus de valeur, et ceux où d''autres solutions peuvent être plus adaptées.

## Quand choisir le DGX A100

### Entraînement de modèles de grande taille
Grâce à ses 640 GB de mémoire HBM2e répartie sur 8 GPU et son interconnexion NVLink à 600 GB/s, le DGX A100 permet d''entraîner des modèles de plusieurs dizaines de milliards de paramètres sans être limité par la mémoire d''un seul GPU.

### Fine-tuning de LLM en production
Les modèles comme LLaMA, GPT ou BERT peuvent être affinés efficacement grâce au parallélisme multi-GPU natif, réduisant significativement les temps d''entraînement par rapport à des GPU isolés (RTX A6000, L40S).

### Calcul haute performance (HPC)
Simulations scientifiques, modélisation climatique, recherche pharmaceutique : le DGX A100 sert de nœud de calcul pour les charges HPC nécessitant à la fois précision FP64 et accélération Tensor Core.

### Inférence à grande échelle
Pour des services en production avec un fort volume de requêtes simultanées, le DGX A100 permet de servir plusieurs modèles ou plusieurs instances en parallèle grâce à la mémoire et à la bande passante disponibles.

## Quand privilégier une autre solution

| Besoin | Alternative recommandée |
|--------|--------------------------|
| Prototypage rapide, budget limité | RTX A6000 ou L40S |
| Développement local individuel | DGX Spark |
| Inférence légère, un seul modèle petit format | L40S |
| Test ponctuel de courte durée | GPU à la demande (RTX A6000) |

## Bonnes pratiques

- Réserver le DGX A100 pour les phases d''entraînement intensif plutôt que pour l''exploration initiale
- Utiliser le multi-instance GPU (MIG) pour partager les ressources entre plusieurs projets si l''entraînement ne nécessite pas les 8 GPU simultanément
- Anticiper les coûts : à 45 MAD/h, privilégier des jobs bien scriptés et automatisés pour limiter le temps d''inactivité',
ARRAY['dgx', 'a100', 'nvidia', 'cas-usage', 'llm', 'hpc'],
true, 0, 0, 0);

INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000017', 'c0000000-0000-0000-0000-000000000002',
'Guide de démarrage rapide sur DGX A100',
'dgx-a100-guide-demarrage',
'# Guide de démarrage rapide sur DGX A100

Ce guide présente les étapes essentielles pour démarrer une instance DGX A100 et lancer vos premiers travaux d''entraînement ou d''inférence.

## Prérequis

- Un compte actif avec accès aux ressources DGX A100
- Vos données et scripts d''entraînement prêts (idéalement conteneurisés)
- Une clé SSH configurée pour l''accès à l''instance

## Étapes de démarrage

1. **Provisionner l''instance** : sélectionner la configuration DGX A100 (nombre de GPU nécessaires : 1 à 8) depuis le tableau de bord
2. **Se connecter** : accès via SSH ou interface Jupyter selon la configuration choisie
3. **Vérifier l''environnement** : contrôler la disponibilité des GPU avec la commande `nvidia-smi`
4. **Déployer le conteneur** : utiliser les images NVIDIA NGC préconfigurées (PyTorch, TensorFlow, RAPIDS) pour éviter les problèmes de dépendances
5. **Lancer le job** : démarrer l''entraînement ou l''inférence, idéalement via un gestionnaire de jobs pour suivre la progression
6. **Surveiller l''usage** : suivre la consommation GPU, mémoire et le coût horaire en temps réel

## Optimisations recommandées

- Utiliser l''entraînement en précision mixte (FP16/TF32) pour tirer parti des Tensor Cores
- Activer NVLink pour le parallélisme multi-GPU plutôt que PCIe seul
- Sauvegarder régulièrement les checkpoints sur le stockage NVMe local pour limiter les pertes en cas d''interruption
- Arrêter l''instance dès la fin du job pour éviter une facturation inutile

## Dépannage courant

| Problème | Cause probable | Solution |
|----------|-----------------|----------|
| GPU non détecté | Pilotes non chargés | Vérifier `nvidia-smi`, redémarrer l''instance si besoin |
| Out of memory (OOM) | Batch size trop élevé | Réduire le batch size ou activer le gradient checkpointing |
| Lenteur multi-GPU | NVLink non utilisé | Vérifier la configuration du parallélisme (DDP, NCCL) |
| Connexion SSH refusée | Clé non enregistrée | Ajouter la clé publique dans les paramètres du compte |',
ARRAY['dgx', 'a100', 'nvidia', 'guide', 'demarrage', 'configuration'],
true, 0, 0, 0);
INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000018', 'c0000000-0000-0000-0000-000000000002',
'Cas d''usage du NVIDIA DGX Spark : quand l''utiliser ?',
'dgx-spark-cas-usage',
'# Cas d''usage du NVIDIA DGX Spark

Le DGX Spark cible un usage individuel ou en petite équipe, avec un fort accent sur le prototypage local et l''autonomie vis-à-vis du cloud. Voici les scénarios où il est le plus pertinent.

## Quand choisir le DGX Spark

### Prototypage et développement local
Avec 128 GB de mémoire unifiée et l''écosystème NVIDIA AI préinstallé, le DGX Spark permet de développer, tester et itérer sur des modèles sans dépendre d''une réservation de ressources partagées.

### Fine-tuning de modèles jusqu''à 70B paramètres
Le GB10 Grace Blackwell Superchip permet d''affiner localement des modèles de taille moyenne à grande, avant un passage à l''échelle sur DGX A100 ou DGX Cloud si nécessaire.

### Inférence de modèles jusqu''à 200B paramètres
Grâce aux Tensor Cores 5e génération et au support FP4, le DGX Spark peut exécuter en local des modèles de raisonnement de grande taille (jusqu''à 405B en configuration double DGX Spark reliée par QSFP).

### Développement d''agents IA autonomes
La combinaison mémoire élevée + compute local est particulièrement adaptée au développement et test d''agents IA qui doivent tourner sans latence réseau ni dépendance cloud.

### Enseignement et recherche
Format compact et autonome, idéal pour équiper un laboratoire universitaire ou une salle de cours sans dépendre d''un accès data center.

## Quand privilégier une autre solution

| Besoin | Alternative recommandée |
|--------|--------------------------|
| Entraînement de modèles depuis zéro, à grande échelle | DGX A100 |
| Charge de travail multi-utilisateurs simultanée | DGX A100 |
| Mémoire GPU supérieure à 128 GB nécessaire | DGX A100 |
| Service d''inférence à très fort volume en production | DGX A100 ou cloud |

## Bonnes pratiques

- Utiliser le DGX Spark comme environnement de validation avant de lancer un entraînement complet sur une infrastructure partagée
- Profiter de la compatibilité logicielle native avec DGX Cloud pour migrer un projet sans réécriture de code
- Prévoir la connexion de deux unités via câble QSFP si le projet nécessite de dépasser les 200B paramètres en inférence',
ARRAY['dgx', 'spark', 'nvidia', 'cas-usage', 'llm', 'prototypage'],
true, 0, 0, 0);

INSERT INTO public.kb_articles (id, category_id, title, slug, content, tags, published, view_count, helpful_count, not_helpful_count) VALUES
('a0000000-0000-0000-0000-000000000019', 'c0000000-0000-0000-0000-000000000002',
'Guide de démarrage rapide sur DGX Spark',
'dgx-spark-guide-demarrage',
'# Guide de démarrage rapide sur DGX Spark

Ce guide présente les étapes essentielles pour configurer et démarrer un DGX Spark, en local ou en mode headless.

## Prérequis

- Accès physique ou réseau au DGX Spark (mode direct ou headless)
- Un écran, clavier et souris pour la première configuration (ou une connexion réseau pour le mode headless)
- Un compte NVIDIA pour l''accès à l''écosystème logiciel préinstallé

## Étapes de démarrage

1. **Choisir le mode de déploiement** : autonome (écran/clavier/souris connectés) ou headless (accès réseau uniquement)
2. **Premier démarrage** : configurer le système via NVIDIA DGX OS (basé sur Ubuntu 24.04), incluant le réseau (Wi-Fi 7, 10 GbE ou ConnectX-7)
3. **Vérifier le matériel** : contrôler la disponibilité du GPU et la mémoire unifiée avec `nvidia-smi`
4. **Utiliser la pile logicielle préinstallée** : les frameworks NVIDIA (Isaac, Metropolis, Holoscan) et les outils IA standards sont prêts à l''emploi
5. **Charger un modèle** : démarrer avec un modèle préentraîné (DeepSeek, Meta, Google, Qwen, etc.) pour valider l''environnement
6. **Lancer fine-tuning ou inférence** selon le besoin, en surveillant l''usage mémoire (128 GB partagés CPU/GPU)

## Configuration multi-systèmes (optionnel)

Pour des modèles dépassant les capacités d''une seule unité (jusqu''à 405B en inférence) :
- Relier deux DGX Spark via câble DAC QSFP56 200G (0.5m recommandé)
- Prévoir un câble de secours ou une configuration à deux câbles pour la redondance
- Un câble Ethernet reste nécessaire en complément selon la topologie réseau retenue

## Dépannage courant

| Problème | Cause probable | Solution |
|----------|-----------------|----------|
| Modèle trop volumineux pour la mémoire | Dépassement des 128 GB unifiés | Passer en configuration double DGX Spark ou réduire la taille du modèle (quantification FP4) |
| Connexion réseau instable en mode headless | Wi-Fi 7 mal configuré | Basculer sur la connexion Ethernet 10 GbE ou ConnectX-7 |
| Performances d''inférence inférieures aux attentes | Modèle non optimisé FP4 | Vérifier la quantification et l''utilisation des Tensor Cores 5e génération |
| Échec de connexion entre deux unités | Câble QSFP non compatible | Utiliser les câbles approuvés (ex. Q56-200G-CU0-5) |',
ARRAY['dgx', 'spark', 'nvidia', 'guide', 'demarrage', 'configuration'],
true, 0, 0, 0);