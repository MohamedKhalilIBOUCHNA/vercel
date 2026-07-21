"use client";

import { useState, useEffect } from "react";

type Language = "en" | "fr";

export const translations: Record<Language, Record<string, string>> = {
    en: {
        // Header
        "support": "Support Center",
        "home": "Home",
        "kb": "Knowledge Base",
        "faq": "FAQ",
        "tickets": "My Tickets",
        "submit": "Submit Ticket",
        "signin": "Sign In",
        "logout": "Logout",

        // Home
        "how": "How can we help you?",
        "search_placeholder": "Search articles, guides, and FAQ...",
        "browse": "Browse by Category",
        "popular": "Popular Articles",
        "view_all": "View all articles",
        "ai_powered": "AI-powered support available 24/7",

        // Categories
        "cat_getting_started": "Getting Started",
        "cat_gpu": "GPU & Infrastructure",
        "cat_billing": "Billing & Account",
        "cat_training": "Training & Certifications",
        "desc_getting_started": "Set up your account and access your GPU nodes.",
        "desc_gpu": "Docker, SLURM, CUDA, volumes, and hardware specs.",
        "desc_billing": "Pricing, credits, invoices, and company verification.",
        "desc_training": "Nvidia DLI courses and professional certificates.",

        // Article
        "helpful": "Was this article helpful?",
        "yes": "Helpful",
        "no": "Not Helpful",
        "thanks": "Thank you for your feedback!",
        "similar": "You might also like",
        "updated": "Updated",
        "back_kb": "Back to Knowledge Base",
        "loading": "Loading...",
        "article_not_found": "Article not found",
        "article_doesnt_exist": "The article you're looking for doesn't exist.",

        // FAQ
        "faq_title": "Frequently Asked Questions",
        "faq_desc": "Quick answers to common questions about mydgx.ma services.",
        "all": "All",
        "no_faqs": "No FAQs found",

        // Tickets
        "my_tickets": "My Tickets",
        "track": "Track and manage your support requests.",
        "new_ticket": "New Ticket",
        "no_tickets": "No tickets yet.",
        "create_first": "Create your first ticket",
        "submit_ticket": "Submit a Support Ticket",
        "subject": "Subject",
        "description": "Description",
        "category": "Category",
        "priority": "Priority",
        "select_category": "Select a category",
        "cancel": "Cancel",
        "sending": "Submitting...",
        "ticket_submitted": "Ticket Submitted!",
        "created_success": "Your ticket has been created successfully.",
        "back_tickets": "Back to My Tickets",
        "back_support": "Back to Support",
        "loading_tickets": "Loading tickets...",
        "ticket_number": "Ticket number",
        "ticket_not_found": "Ticket not found",

        // Status
        "status_open": "Open",
        "status_in_progress": "In Progress",
        "status_waiting": "Waiting on you",
        "status_resolved": "Resolved",
        "status_closed": "Closed",

        // Priority
        "priority_low": "Low",
        "priority_medium": "Medium",
        "priority_high": "High",
        "priority_urgent": "Urgent",

        // Messages
        "messages": "Messages",
        "no_messages": "No messages yet.",
        "type_message": "Type your message...",
        "send": "Send",

        // Settings
        "settings": "Settings",
        "interface_language": "Interface Language",
        "choose_language": "Choose your preferred language for the dashboard.",
        "current_language": "Current language",
        "general_branding": "General Branding",
        "helpdesk_portal_title": "Helpdesk Portal Title",
        "support_email_address": "Support Email Address",
        "portal_accent_color": "Portal Accent Color",
        "save_settings": "Save Settings",
        "french": "Français",
        "english": "English",

        // Footer
        "footer": "© 2026 Rkicy Technology — mydgx.ma",
    },
    fr: {
        // Header
        "support": "Centre d'assistance",
        "home": "Accueil",
        "kb": "Base de connaissances",
        "faq": "FAQ",
        "tickets": "Mes tickets",
        "submit": "Soumettre un ticket",
        "signin": "Se connecter",
        "logout": "Déconnexion",

        // Home
        "how": "Comment pouvons-nous vous aider ?",
        "search_placeholder": "Rechercher des articles, guides et FAQ...",
        "browse": "Parcourir par catégorie",
        "popular": "Articles populaires",
        "view_all": "Voir tous les articles",
        "ai_powered": "Support IA disponible 24/7",

        // Categories
        "cat_getting_started": "Premiers pas",
        "cat_gpu": "GPU et Infrastructure",
        "cat_billing": "Facturation et compte",
        "cat_training": "Formations et certifications",
        "desc_getting_started": "Configurez votre compte et accédez à vos nœuds GPU.",
        "desc_gpu": "Docker, SLURM, CUDA, volumes et spécifications matérielles.",
        "desc_billing": "Tarifs, crédits, factures et vérification d'entreprise.",
        "desc_training": "Cours Nvidia DLI et certificats professionnels.",

        // Article
        "helpful": "Cet article vous a-t-il été utile ?",
        "yes": "Utile",
        "no": "Pas utile",
        "thanks": "Merci pour votre retour !",
        "similar": "Vous pourriez aussi aimer",
        "updated": "Mis à jour",
        "back_kb": "Retour à la base de connaissances",
        "loading": "Chargement...",
        "article_not_found": "Article non trouvé",
        "article_doesnt_exist": "L'article que vous recherchez n'existe pas.",

        // FAQ
        "faq_title": "Questions fréquentes",
        "faq_desc": "Réponses rapides aux questions courantes sur les services mydgx.ma.",
        "all": "Toutes",
        "no_faqs": "Aucune FAQ trouvée",

        // Tickets
        "my_tickets": "Mes tickets",
        "track": "Suivez et gérez vos demandes d'assistance.",
        "new_ticket": "Nouveau ticket",
        "no_tickets": "Aucun ticket pour le moment.",
        "create_first": "Créez votre premier ticket",
        "submit_ticket": "Soumettre un ticket d'assistance",
        "subject": "Sujet",
        "description": "Description",
        "category": "Catégorie",
        "priority": "Priorité",
        "select_category": "Sélectionner une catégorie",
        "cancel": "Annuler",
        "sending": "Envoi en cours...",
        "ticket_submitted": "Ticket soumis !",
        "created_success": "Votre ticket a été créé avec succès.",
        "back_tickets": "Retour à mes tickets",
        "back_support": "Retour à l'assistance",
        "loading_tickets": "Chargement des tickets...",
        "ticket_number": "Numéro de ticket",
        "ticket_not_found": "Ticket non trouvé",

        // Status
        "status_open": "Ouvert",
        "status_in_progress": "En cours",
        "status_waiting": "En attente de vous",
        "status_resolved": "Résolu",
        "status_closed": "Fermé",

        // Priority
        "priority_low": "Basse",
        "priority_medium": "Moyenne",
        "priority_high": "Haute",
        "priority_urgent": "Urgente",

        // Messages
        "messages": "Messages",
        "no_messages": "Aucun message pour le moment.",
        "type_message": "Tapez votre message...",
        "send": "Envoyer",

        // Settings
        "settings": "Paramètres",
        "interface_language": "Langue d'interface",
        "choose_language": "Choisissez votre langue préférée pour le tableau de bord.",
        "current_language": "Langue actuelle",
        "general_branding": "Identité générale",
        "helpdesk_portal_title": "Titre du portail",
        "support_email_address": "Email du support",
        "portal_accent_color": "Couleur d'accent",
        "save_settings": "Enregistrer",
        "french": "Français",
        "english": "Anglais",

        // Footer
        "footer": "© 2026 Rkicy Technology — mydgx.ma",
    },
};

export function useLanguage() {
    const [language, setLanguage] = useState<Language>("en");
    const [mounted, setMounted] = useState(false);
    const [isTranslating, setIsTranslating] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem("language") as Language;
        if (saved && (saved === "en" || saved === "fr")) {
            setLanguage(saved);
        }
        setMounted(true);
    }, []);

    const toggleLanguage = async () => {
        const newLang = language === "en" ? "fr" : "en";
        setIsTranslating(true);
        setLanguage(newLang);
        localStorage.setItem("language", newLang);

        // ✅ Forcer le rechargement pour appliquer la nouvelle langue
        window.location.reload();
    };

    const t = (key: string): string => {
        if (!mounted) return key;
        return translations[language][key] || translations.en[key] || key;
    };

    return {
        language,
        toggleLanguage,
        t,
        isTranslating,
        setLanguage: (lang: Language) => {
            setLanguage(lang);
            localStorage.setItem("language", lang);
            window.location.reload();
        }
    };
}