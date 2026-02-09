"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

// Helper to format Markdown text
function formatMessage(text) {
  if (!text) return "";
  
  // 1. Code Blocks
  let formatted = text.replace(/```(\w*)\n?([\s\S]*?)```/g, (match, lang, code) => {
    return `<pre class="my-4 overflow-x-auto rounded-lg bg-zinc-950 p-4 text-sm text-zinc-50 border border-zinc-800"><code class="font-mono">${code.trim().replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre>`;
  });

  // 2. Inline Code
  formatted = formatted.replace(/`([^`]+)`/g, '<code class="rounded bg-muted px-1.5 py-0.5 text-sm font-mono text-primary">$1</code>');

  // 3. Bold (**text**)
  formatted = formatted.replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-foreground">$1</strong>');

  // 4. Italic (*text*)
  formatted = formatted.replace(/\*(.+?)\*/g, "<em class='italic'>$1</em>");

  // 5. Lists
  formatted = formatted.replace(/^[-*] (.+)/gm, '<li class="ml-4 list-disc marker:text-muted-foreground">$1</li>');
  formatted = formatted.replace(/^\d+\.\s(.+)/gm, '<li class="ml-4 list-decimal marker:text-muted-foreground">$1</li>');
  
  // Wrap lists
  formatted = formatted.replace(/((?:<li[^>]*>.*?<\/li>\s*)+)/g, '<ul class="my-3 space-y-1">$1</ul>');

  // 6. Line breaks
  formatted = formatted.replace(/\n/g, "<br />");

  return formatted;
}

// "Thinking..." Bubble
function LoadingBubble() {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 mt-1">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
      <div className="rounded-2xl rounded-tl-sm bg-muted/50 px-5 py-4">
        <div className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-foreground/40 animate-bounce [animation-delay:-0.3s]"></span>
          <span className="h-1.5 w-1.5 rounded-full bg-foreground/40 animate-bounce [animation-delay:-0.15s]"></span>
          <span className="h-1.5 w-1.5 rounded-full bg-foreground/40 animate-bounce"></span>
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

  if (messages.length === 0 && !isLoading) return null;

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-6">
      <div className="mx-auto max-w-3xl space-y-8">
        {messages.map((msg) => (
          <div key={msg._id || msg.tempId} className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
            
            {/* User Message */}
            <div className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-5 py-3 text-primary-foreground shadow-sm">
                <p className="text-sm leading-relaxed">{msg.question}</p>
              </div>
            </div>

            {/* AI Response */}
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 mt-1">
                {/* AI Icon */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                  <path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" />
                  <path d="M12 22v-8" />
                  <path d="M5 12a7 7 0 0 1 14 0" />
                </svg>
              </div>
              
              <div className="flex-1 space-y-2 min-w-0">
                <div className="rounded-2xl rounded-tl-sm bg-card border border-border px-6 py-5 shadow-sm">
                  <div 
                    className="prose-sm text-sm leading-7 text-foreground/90 max-w-none"
                    dangerouslySetInnerHTML={{ __html: formatMessage(msg.answer) }} 
                  />
                </div>
              </div>
            </div>
          </div>
        ))}

        {isLoading && <LoadingBubble />}
        
        <div ref={endRef} className="h-px w-full" />
      </div>
    </div>
  );
}