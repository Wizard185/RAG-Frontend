"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

function formatMessage(text) {
  if (!text) return "";
  
  // Handle code blocks
  let formatted = text.replace(/```(\w*)\n?([\s\S]*?)```/g, (match, lang, code) => {
    return `<pre class="my-3 overflow-x-auto rounded-lg bg-[hsl(0,0%,8%)] p-4 text-sm"><code class="text-[hsl(0,0%,80%)]">${code.trim().replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre>`;
  });

  // Handle inline code
  formatted = formatted.replace(/`([^`]+)`/g, '<code class="rounded bg-[hsl(0,0%,15%)] px-1.5 py-0.5 text-sm text-primary">$1</code>');

  // Handle bold
  formatted = formatted.replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-foreground">$1</strong>');

  // Handle italic
  formatted = formatted.replace(/\*(.+?)\*/g, "<em>$1</em>");

  // Handle bullet points
  formatted = formatted.replace(/^[-*] (.+)/gm, '<li class="ml-4 list-disc text-foreground/90">$1</li>');

  // Handle numbered lists  
  formatted = formatted.replace(/^\d+\.\s(.+)/gm, '<li class="ml-4 list-decimal text-foreground/90">$1</li>');

  // Wrap consecutive list items
  formatted = formatted.replace(/((?:<li[^>]*>.*?<\/li>\s*)+)/g, '<ul class="my-2 space-y-1">$1</ul>');

  // Handle line breaks
  formatted = formatted.replace(/\n/g, "<br />");

  return formatted;
}

function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 py-3">
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/20">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      </div>
      <div className="rounded-2xl rounded-tl-sm bg-card px-4 py-3 border border-border">
        <div className="flex items-center gap-1.5">
          <div className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40" style={{ animationDelay: "0ms" }} />
          <div className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40" style={{ animationDelay: "150ms" }} />
          <div className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40" style={{ animationDelay: "300ms" }} />
        </div>
      </div>
    </div>
  );
}

export default function MessageList({ messages, isLoading }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  if (messages.length === 0 && !isLoading) {
    return null;
  }

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-6">
      <div className="mx-auto max-w-3xl space-y-6">
        {messages.map((msg) => (
          <div key={msg._id || msg.tempId} className="space-y-4">
            {/* User message */}
            <div className="flex justify-end">
              <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-primary-foreground">
                <p className="text-sm leading-relaxed">{msg.question}</p>
              </div>
            </div>

            {/* AI message */}
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/20">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-card px-4 py-3 border border-border">
                <div
                  className="prose-sm text-sm leading-relaxed text-foreground/90"
                  dangerouslySetInnerHTML={{ __html: formatMessage(msg.answer) }}
                />
              </div>
            </div>
          </div>
        ))}

        {isLoading && <TypingIndicator />}
        <div ref={endRef} />
      </div>
    </div>
  );
}
