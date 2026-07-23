"use client";

import AIChatWidget from "@/components/ai-chat-widget";

export default function EmbedChatPage() {
  return (
    <div className="w-full h-full min-h-screen bg-[#0b0c10] overflow-hidden flex flex-col">
      <AIChatWidget initialOpen={true} isEmbedded={true} />
    </div>
  );
}
