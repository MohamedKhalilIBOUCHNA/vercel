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
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: all
              capabilities: [gpu]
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
  ```python
  import torch
  torch.cuda.empty_cache()
  ```
- **Use Mixed Precision (FP16):** Reduces memory usage by up to 50% while speeding up execution.
  ```python
  from torch.cuda.amp import autocast
  with autocast():
      output = model(inputs)
  ```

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
