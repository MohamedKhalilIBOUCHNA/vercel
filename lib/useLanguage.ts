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

        // Reports (Signalements)
        "reports": "📋 Reports",
        "report_total": "report",
        "total": "total",
        "no_reports": "No reports",
        "no_reports_desc": "No user has reported any article yet.",
        "reply": "Reply",
        "reply_to_report": "Reply to report",
        "send_response": "Send response",
        "write_response_placeholder": "Your response to the user...",
        "response": "Response:",
        "resolve": "✅ Resolve",
        "reject": "❌ Reject",
        "resolved": "Resolved",
        "pending": "Pending",
        "rejected": "Rejected",
        "deleted_article": "Deleted article",
        "confirm_delete": "Do you really want to delete this report?",
        "response_success": "✅ Response sent successfully",
        "response_error": "❌ Error: ",
        "response_error_general": "❌ Error sending response",
        "status_updated": "✅ Status updated",
        "status_error": "❌ Error updating status",
        "report_deleted": "🗑️ Report deleted",
        "delete_error": "❌ Error deleting report",
        "report_missing_id": "❌ Error: Missing report ID",
        "write_response": "❌ Please write a response",
        "no_id": "No ID",
        "restricted_access": "Restricted access",
        "enter_admin_password": "Enter admin password",
        "password": "Password",
        "access": "Access",
        "incorrect_password": "❌ Incorrect password",

        // Stats Modal - Mots clés
        "keywords": "Keywords",
        "no_keywords": "No keywords",

        // Nouveaux pour les boutons
        "my_reports": "My reports",
        "favorites": "Favorites",
        "similar_articles": "Recommended articles",
        "no_similar_articles": "No similar articles found",

        // Feedback
        "helpful_question": "Was this article helpful?",
        "thanks_feedback": "Thank you for your feedback!",
        "useful": "Useful",
        "not_useful": "Not useful",

        // Stats Modal
        "reading_stats": "Reading & Statistics",
        "reading_progress": "Reading progress",
        "stats_overview": "Overview of this article's performance",
        "readers": "Readers",
        "total_time": "Total time",
        "views": "Views",
        "average_rating": "Average rating",
        "time_remaining": "Time remaining",
        "goal": "Goal",
        "difficulty": "Difficulty",
        "beginners": "beginners",
        "intermediate_users": "intermediate users",
        "experts": "experts",
        "more_details": "More details",
        "published_on": "Published on",
        "updated_on": "Updated on",
        "tags": "Tags",
        "continue_reading": "Continue reading",
        "add_favorite": "Add to favorites",
        "favorite": "Favorite ✓",
        "added_favorite": "✅ Added to favorites!",
        "removed_favorite": "❌ Removed from favorites",
        "report": "Report",
        "reported": "Reported ✓",
        "report_sent": "✅ Report sent",
        "report_cancelled": "❌ Report cancelled",
        "copy_link": "Copy link",
        "print": "Print",
        "share": "Share",
        "share_on": "Share on",
        "copied": "Copied!",
        "link_copied": "Link copied!",
        "allow_popups": "Please allow popups to print",
        "content_not_found": "Article content not found",
        "printed_from": "Printed from",
        "close": "Close",
        "reading_time": "of reading",
        "report_problem": "Report a problem",
        "describe_problem": "Describe the problem you encountered with this article.",
        "describe_problem_placeholder": "Describe the problem...",
        "describe_problem_min": "Please describe the problem more precisely (minimum 3 characters)",
        "error_sending": "Error sending report",
        "connection_error": "Connection error",
        "new": "New",
        "top_rated": "Top rated",
        "trending": "Trending",
        "beginner": "Beginner",
        "intermediate": "Intermediate",
        "advanced": "Advanced",
        "article_for": "Article suitable for",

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

        // Reports (Signalements)
        "reports": "📋 Signalements",
        "report_total": "signalement",
        "total": "au total",
        "no_reports": "Aucun signalement",
        "no_reports_desc": "Aucun utilisateur n'a signalé d'article pour le moment.",
        "reply": "Répondre",
        "reply_to_report": "Répondre au signalement",
        "send_response": "Envoyer la réponse",
        "write_response_placeholder": "Votre réponse à l'utilisateur...",
        "response": "Réponse :",
        "resolve": "✅ Résoudre",
        "reject": "❌ Rejeter",
        "resolved": "Résolu",
        "pending": "En attente",
        "rejected": "Rejeté",
        "deleted_article": "Article supprimé",
        "confirm_delete": "Voulez-vous vraiment supprimer ce signalement ?",
        "response_success": "✅ Réponse envoyée avec succès",
        "response_error": "❌ Erreur: ",
        "response_error_general": "❌ Erreur lors de l'envoi",
        "status_updated": "✅ Statut mis à jour",
        "status_error": "❌ Erreur lors de la mise à jour",
        "report_deleted": "🗑️ Signalement supprimé",
        "delete_error": "❌ Erreur lors de la suppression",
        "report_missing_id": "❌ Erreur: ID du signalement manquant",
        "write_response": "❌ Veuillez écrire une réponse",
        "no_id": "Aucun ID",
        "restricted_access": "Accès restreint",
        "enter_admin_password": "Entrez le mot de passe administrateur",
        "password": "Mot de passe",
        "access": "Accéder",
        "incorrect_password": "❌ Mot de passe incorrect",

        // Stats Modal - Mots clés
        "keywords": "Mots clés",
        "no_keywords": "Aucun mot clé",

        // Nouveaux pour les boutons
        "my_reports": "Mes signalements",
        "favorites": "Favoris",
        "similar_articles": "Articles recommandés",
        "no_similar_articles": "Aucun article similaire trouvé",

        // Feedback
        "helpful_question": "Cet article vous a-t-il été utile ?",
        "thanks_feedback": "Merci pour votre retour !",
        "useful": "Utile",
        "not_useful": "Pas utile",

        // Stats Modal
        "reading_stats": "Lecture & Statistiques",
        "reading_progress": "Progression de lecture",
        "stats_overview": "Vue d'ensemble des performances de cet article",
        "readers": "Lecteurs",
        "total_time": "Temps total",
        "views": "Vues",
        "average_rating": "Note moyenne",
        "time_remaining": "Temps restant",
        "goal": "Objectif",
        "difficulty": "Difficulté",
        "beginners": "débutants",
        "intermediate_users": "intermédiaires",
        "experts": "experts",
        "more_details": "Plus de détails",
        "published_on": "Publié le",
        "updated_on": "Mise à jour",
        "version": "Version",
        "tags": "Tags",
        "continue_reading": "Continuer la lecture",
        "add_favorite": "Ajouter aux favoris",
        "favorite": "Favori ✓",
        "added_favorite": "✅ Ajouté aux favoris !",
        "removed_favorite": "❌ Retiré des favoris",
        "report": "Signaler",
        "reported": "Signalé ✓",
        "report_sent": "✅ Signalement envoyé",
        "report_cancelled": "❌ Signalement annulé",
        "copy_link": "Copier le lien",
        "print": "Imprimer",
        "share": "Partager",
        "share_on": "Partager sur",
        "copied": "Copié !",
        "link_copied": "Lien copié !",
        "allow_popups": "Veuillez autoriser les popups pour imprimer",
        "content_not_found": "Contenu de l'article non trouvé",
        "printed_from": "Imprimé depuis",
        "close": "Fermer",
        "reading_time": "de lecture",
        "report_problem": "Signaler un problème",
        "describe_problem": "Décrivez le problème que vous avez rencontré avec cet article.",
        "describe_problem_placeholder": "Décrivez le problème...",
        "describe_problem_min": "Veuillez décrire le problème plus précisément (minimum 3 caractères)",
        "error_sending": "Erreur lors de l'envoi du signalement",
        "connection_error": "Erreur de connexion",
        "new": "Nouveau",
        "top_rated": "Top note",
        "trending": "Tendance",
        "beginner": "Débutant",
        "intermediate": "Intermédiaire",
        "advanced": "Avancé",
        "article_for": "Article adapté aux",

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
        },
        mounted,
    };
}