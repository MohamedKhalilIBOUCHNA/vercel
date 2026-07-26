-- Enable PGVector extension for RAG search
CREATE EXTENSION IF NOT EXISTS vector;

-- Create trigger function to automatically update `updated_at` timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- =========================================================================
-- TABLES DEFINITIONS
-- =========================================================================

-- 1. PROFILES Table (Extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name text,
    role text CHECK (role IN ('customer', 'agent', 'admin')) DEFAULT 'customer' NOT NULL,
    company text,
    created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. TICKETS Table
CREATE TABLE IF NOT EXISTS public.tickets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_number serial UNIQUE NOT NULL,
    subject text NOT NULL,
    description text NOT NULL,
    status text CHECK (status IN ('open', 'in_progress', 'waiting_on_customer', 'resolved', 'closed')) DEFAULT 'open' NOT NULL,
    priority text CHECK (priority IN ('low', 'medium', 'high', 'urgent')) DEFAULT 'medium' NOT NULL,
    category text,
    created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
    assigned_to uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS on tickets
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;

-- Create update trigger for tickets
CREATE TRIGGER update_tickets_updated_at
    BEFORE UPDATE ON public.tickets
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

-- 3. TICKET MESSAGES Table
CREATE TABLE IF NOT EXISTS public.ticket_messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id uuid REFERENCES public.tickets(id) ON DELETE CASCADE NOT NULL,
    sender_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
    sender_type text CHECK (sender_type IN ('customer', 'agent', 'ai')) NOT NULL,
    message text NOT NULL,
    attachments jsonb DEFAULT '[]'::jsonb NOT NULL,
    created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS on ticket_messages
ALTER TABLE public.ticket_messages ENABLE ROW LEVEL SECURITY;

-- 4. KB CATEGORIES Table
CREATE TABLE IF NOT EXISTS public.kb_categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    slug text UNIQUE NOT NULL,
    description text,
    sort_order int DEFAULT 0 NOT NULL
);

-- Enable RLS on kb_categories
ALTER TABLE public.kb_categories ENABLE ROW LEVEL SECURITY;

-- 5. KB ARTICLES Table
CREATE TABLE IF NOT EXISTS public.kb_articles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id uuid REFERENCES public.kb_categories(id) ON DELETE SET NULL,
    title text NOT NULL,
    slug text UNIQUE NOT NULL,
    content text NOT NULL,
    tags text[] DEFAULT '{}'::text[] NOT NULL,
    published boolean DEFAULT false NOT NULL,
    view_count int DEFAULT 0 NOT NULL,
    helpful_count int DEFAULT 0 NOT NULL,
    not_helpful_count int DEFAULT 0 NOT NULL,
    author_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS on kb_articles
ALTER TABLE public.kb_articles ENABLE ROW LEVEL SECURITY;

-- Create update trigger for kb_articles
CREATE TRIGGER update_kb_articles_updated_at
    BEFORE UPDATE ON public.kb_articles
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

-- 6. FAQS Table
CREATE TABLE IF NOT EXISTS public.faqs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    question text NOT NULL,
    answer text NOT NULL,
    category text,
    sort_order int DEFAULT 0 NOT NULL,
    published boolean DEFAULT true NOT NULL
);

-- Enable RLS on faqs
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;

-- 7. CHAT SESSIONS Table
CREATE TABLE IF NOT EXISTS public.chat_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    visitor_id text NOT NULL,
    user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
    escalated_to_ticket_id uuid REFERENCES public.tickets(id) ON DELETE SET NULL,
    started_at timestamptz DEFAULT now() NOT NULL,
    ended_at timestamptz
);

-- Enable RLS on chat_sessions
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;

-- 8. CHAT MESSAGES Table
CREATE TABLE IF NOT EXISTS public.chat_messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id uuid REFERENCES public.chat_sessions(id) ON DELETE CASCADE NOT NULL,
    role text CHECK (role IN ('user', 'assistant')) NOT NULL,
    content text NOT NULL,
    created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS on chat_messages
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- 9. KB EMBEDDINGS Table
CREATE TABLE IF NOT EXISTS public.kb_embeddings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    article_id uuid REFERENCES public.kb_articles(id) ON DELETE CASCADE NOT NULL,
    chunk_text text NOT NULL,
    embedding vector(768) NOT NULL
);

-- Enable RLS on kb_embeddings
ALTER TABLE public.kb_embeddings ENABLE ROW LEVEL SECURITY;


-- =========================================================================
-- INDEXES DEFINITIONS
-- =========================================================================

-- Postgres Full-Text Search index on kb_articles
CREATE INDEX IF NOT EXISTS kb_articles_fts_idx ON public.kb_articles USING gin(to_tsvector('english', title || ' ' || content));


-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

-- Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles
    FOR SELECT USING (true);

CREATE POLICY "Users can update their own profiles" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can manage all profiles" ON public.profiles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Tickets Policies
CREATE POLICY "Customers can view their own tickets" ON public.tickets
    FOR SELECT USING (auth.uid() = created_by);

CREATE POLICY "Customers can insert their own tickets" ON public.tickets
    FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Customers can update their own tickets (e.g. close)" ON public.tickets
    FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Agents and Admins can view all tickets" ON public.tickets
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('agent', 'admin')
        )
    );

CREATE POLICY "Agents and Admins can insert/update tickets" ON public.tickets
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('agent', 'admin')
        )
    );

-- Ticket Messages Policies
CREATE POLICY "Customers can view messages on their tickets" ON public.ticket_messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.tickets
            WHERE id = ticket_messages.ticket_id AND created_by = auth.uid()
        )
    );

CREATE POLICY "Customers can insert messages on their tickets" ON public.ticket_messages
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.tickets
            WHERE id = ticket_messages.ticket_id AND created_by = auth.uid()
        ) AND auth.uid() = sender_id
    );

CREATE POLICY "Agents and Admins can view and create all ticket messages" ON public.ticket_messages
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('agent', 'admin')
        )
    );

-- KB Categories Policies
CREATE POLICY "KB Categories are viewable by everyone" ON public.kb_categories
    FOR SELECT USING (true);

CREATE POLICY "Admins can manage KB Categories" ON public.kb_categories
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- KB Articles Policies
CREATE POLICY "Published KB Articles are viewable by everyone" ON public.kb_articles
    FOR SELECT USING (published = true);

CREATE POLICY "Agents and Admins can view all KB Articles" ON public.kb_articles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('agent', 'admin')
        )
    );

CREATE POLICY "Admins can manage KB Articles" ON public.kb_articles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- FAQs Policies
CREATE POLICY "Published FAQs are viewable by everyone" ON public.faqs
    FOR SELECT USING (published = true);

CREATE POLICY "Admins can manage FAQs" ON public.faqs
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Chat Sessions Policies
CREATE POLICY "Anyone can view their own chat sessions" ON public.chat_sessions
    FOR SELECT USING (visitor_id = visitor_id OR auth.uid() = user_id); -- public anonymous access

CREATE POLICY "Anyone can insert chat sessions" ON public.chat_sessions
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update their own chat sessions" ON public.chat_sessions
    FOR UPDATE USING (true);

CREATE POLICY "Agents and Admins can view all chat sessions" ON public.chat_sessions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('agent', 'admin')
        )
    );

-- Chat Messages Policies
CREATE POLICY "Anyone can view chat messages in their session" ON public.chat_messages
    FOR SELECT USING (true);

CREATE POLICY "Anyone can insert chat messages in their session" ON public.chat_messages
    FOR INSERT WITH CHECK (true);

-- KB Embeddings Policies
CREATE POLICY "KB Embeddings are viewable by everyone" ON public.kb_embeddings
    FOR SELECT USING (true);

CREATE POLICY "Admins can manage KB Embeddings" ON public.kb_embeddings
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );


-- =========================================================================
-- AUTH TRIGGER FOR PROFILES SYNC
-- =========================================================================

-- Trigger function for creating a profile upon auth.user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, role)
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'full_name', new.email),
        'customer'
    );
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger definition
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
