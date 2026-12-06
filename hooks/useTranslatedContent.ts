"use client";

import { useState, useEffect } from "react";
import { useLanguage } from "@/lib/useLanguage";

export function useTranslatedContent(originalText: string) {
    const { language } = useLanguage();
    const [translatedText, setTranslatedText] = useState(originalText);
    const [isTranslating, setIsTranslating] = useState(false);

    useEffect(() => {
        async function translate() {
            // Si la langue est l'anglais, retourner le texte original
            if (language === "en") {
                setTranslatedText(originalText);
                return;
            }

            // Si le texte est vide, ne pas traduire
            if (!originalText) {
                setTranslatedText("");
                return;
            }

            setIsTranslating(true);

            try {
                const response = await fetch("/api/translate", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        text: originalText,
                        targetLang: "fr",
                    }),
                });

                const data = await response.json();

                if (data.translatedText) {
                    setTranslatedText(data.translatedText);
                } else {
                    setTranslatedText(originalText);
                }
            } catch (error) {
                console.error("Translation error:", error);
                setTranslatedText(originalText);
            } finally {
                setIsTranslating(false);
            }
        }

        translate();
    }, [originalText, language]);

    return { translatedText, isTranslating };
}



