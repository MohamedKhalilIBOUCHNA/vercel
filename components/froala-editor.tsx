"use client";

import { useEffect, useRef, useState } from "react";

interface FroalaEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  minHeight?: number;
}

export default function FroalaEditorComponent({
  value,
  onChange,
  placeholder = "Commencez à rédiger votre article...",
  readOnly = false,
  minHeight = 350,
}: FroalaEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const editorInstanceRef = useRef<any>(null);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);
  const isUpdatingFromSelf = useRef(false);

  // Load CSS dynamically
  useEffect(() => {
    const loadStyle = (href: string, id: string) => {
      if (!document.getElementById(id)) {
        const link = document.createElement("link");
        link.id = id;
        link.rel = "stylesheet";
        link.href = href;
        document.head.appendChild(link);
      }
    };

    loadStyle("/froala/froala_editor.pkgd.min.css", "froala-editor-pkgd-css");
    loadStyle("/froala/froala_style.min.css", "froala-style-css");
    loadStyle(
      "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css",
      "font-awesome-css"
    );
  }, []);

  // Load JS dynamically
  useEffect(() => {
    if ((window as any).FroalaEditor) {
      setIsScriptLoaded(true);
      return;
    }

    const scriptId = "froala-editor-js";
    let script = document.getElementById(scriptId) as HTMLScriptElement;

    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.src = "/froala/froala_editor.pkgd.min.js";
      script.async = true;
      script.onload = () => setIsScriptLoaded(true);
      document.body.appendChild(script);
    } else {
      script.addEventListener("load", () => setIsScriptLoaded(true));
    }
  }, []);

  // Initialize Froala Editor instance
  useEffect(() => {
    if (!isScriptLoaded || !containerRef.current) return;
    if (editorInstanceRef.current) return;

    const FroalaEditor = (window as any).FroalaEditor;
    if (!FroalaEditor) return;

    try {
      editorInstanceRef.current = new FroalaEditor(containerRef.current, {
        placeholderText: placeholder,
        heightMin: minHeight,
        charCounterCount: true,
        attribution: false, // Suppress promo license badge if desired
        editInPopup: false,
        spellcheck: true,
        toolbarSticky: true,
        toolbarButtons: [
          ["bold", "italic", "underline", "strikeThrough", "subscript", "superscript"],
          ["fontFamily", "fontSize", "color", "inlineClass", "inlineStyle", "clearFormatting"],
          ["paragraphFormat", "align", "formatOL", "formatUL", "outdent", "indent", "quote"],
          ["insertLink", "insertImage", "insertVideo", "insertTable", "emoticons", "specialCharacters", "insertHR"],
          ["selectAll", "clearFormatting"],
          ["undo", "redo", "fullscreen", "html"],
        ],
        quickInsertButtons: ["image", "table", "ol", "ul", "hr"],
        events: {
          initialized: function (this: any) {
            const instance = this;
            if (value) {
              instance.html.set(value);
            }
            if (readOnly) {
              instance.edit.off();
            }
          },
          contentChanged: function (this: any) {
            const instance = this;
            isUpdatingFromSelf.current = true;
            const html = instance.html.get();
            onChange(html);
            setTimeout(() => {
              isUpdatingFromSelf.current = false;
            }, 50);
          },
          blur: function (this: any) {
            const instance = this;
            const html = instance.html.get();
            onChange(html);
          },
        },
      });
    } catch (err) {
      console.error("Error initializing Froala Editor:", err);
    }

    return () => {
      if (editorInstanceRef.current) {
        try {
          editorInstanceRef.current.destroy();
        } catch (e) {
          // Ignore destruction errors on unmount
        }
        editorInstanceRef.current = null;
      }
    };
  }, [isScriptLoaded]);

  // Sync external value changes to Froala instance (e.g. initial fetch async)
  useEffect(() => {
    if (
      editorInstanceRef.current &&
      !isUpdatingFromSelf.current &&
      typeof editorInstanceRef.current.html?.get === "function"
    ) {
      const currentHtml = editorInstanceRef.current.html.get();
      if (currentHtml !== value && value !== undefined) {
        editorInstanceRef.current.html.set(value || "");
      }
    }
  }, [value]);

  return (
    <div className="froala-editor-wrapper w-full rounded-xl border border-border bg-card overflow-hidden shadow-sm">
      <style>{`
        /* Styling overrides to integrate seamlessly with app theme */
        .fr-box.fr-basic .fr-wrapper {
          background-color: transparent !important;
          color: inherit !important;
          border-color: var(--border, #e5e7eb) !important;
        }
        .fr-toolbar {
          border-top-left-radius: 0.75rem !important;
          border-top-right-radius: 0.75rem !important;
          border-color: var(--border, #e5e7eb) !important;
          background: #f8fafc !important;
        }
        .dark .fr-toolbar {
          background: #0f172a !important;
        }
        .fr-wrapper .fr-element {
          min-height: ${minHeight}px;
          padding: 1.25rem !important;
          font-size: 0.95rem;
          line-height: 1.6;
        }
        /* Hide licensing banner popup styling if present */
        .fr-wrapper div[style*="z-index: 9999"] {
          display: none !important;
        }
      `}</style>
      <div ref={containerRef} />
    </div>
  );
}
