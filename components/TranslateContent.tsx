"use client";

import { useState, useEffect } from "react";
import { useLanguage } from "@/lib/useLanguage";

interface TranslateContentProps {
    text: string;
    className?: string;
}

export default function TranslateContent({
    text,
    className = ""
}: TranslateContentProps) {
    const { language } = useLanguage();
    const [translatedText, setTranslatedText] = useState(text);
    const [isTranslating, setIsTranslating] = useState(false);

    useEffect(() => {
        async function translate() {
            if (language === "en") {
                setTranslatedText(text);
                return;
            }

            setIsTranslating(true);
            try {
                const response = await fetch("/api/translate", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ text, targetLang: "fr" }),
                });
                const data = await response.json();
                setTranslatedText(data.translatedText || text);
            } catch (error) {
                console.error("Translation error:", error);
                setTranslatedText(text);
            } finally {
                setIsTranslating(false);
            }
        }

        translate();
    }, [text, language]);

    return (
        <span className={className}>
            {isTranslating ? (
                <span className="opacity-50">Loading...</span>
            ) : (
                translatedText
            )}
        </span>
    );
}