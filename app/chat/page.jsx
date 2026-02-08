"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { getChats, getChat, askQuestion, createChat } from "@/lib/api";
import ChatSidebar from "@/components/chat-sidebar";
import MessageList from "@/components/message-list";
import ChatInput from "@/components/chat-input";
import WelcomeScreen from "@/components/welcome-screen";
import UploadModal from "@/components/upload-modal";

export default function ChatPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isAsking, setIsAsking] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  // Load all chats
  const loadChats = useCallback(async () => {
    try {
      const res = await getChats();
      setChats(res.data || []);
    } catch (err) {
      console.error("Failed to load chats:", err);
    }
  }, []);

  useEffect(() => {
    if (user) loadChats();
  }, [user, loadChats]);

  // Load a specific chat's messages
  async function handleSelectChat(chatId) {
    setActiveChatId(chatId);
    setLoadingChat(true);
    try {
      const res = await getChat(chatId);
      setMessages(res.data?.messages || []);
    } catch (err) {
      console.error("Failed to load chat:", err);
      setMessages([]);
    } finally {
      setLoadingChat(false);
    }
  }

  // Handle new chat creation
  function handleNewChat(chat) {
    setChats((prev) => [chat, ...prev]);
    setActiveChatId(chat._id);
    setMessages([]);
  }

  // Handle chat deletion
  function handleDeleteChat(chatId) {
    setChats((prev) => prev.filter((c) => c._id !== chatId));
    if (activeChatId === chatId) {
      setActiveChatId(null);
      setMessages([]);
    }
  }

  // Handle creating chat from welcome screen
  async function handleStartChat(mode) {
    if (mode === "custom") {
      // For custom mode, we need a subjectId - let the sidebar handle it
      setSidebarOpen(true);
      return;
    }
    try {
      const res = await createChat(mode);
      handleNewChat(res.data);
    } catch (err) {
      console.error("Failed to create chat:", err);
    }
  }

  // Send a question
  async function handleSendMessage(question) {
    if (!activeChatId || isAsking) return;

    const tempMessage = {
      tempId: Date.now().toString(),
      question,
      answer: "",
    };

    setMessages((prev) => [...prev, tempMessage]);
    setIsAsking(true);

    try {
      const res = await askQuestion(activeChatId, question);
      setMessages((prev) =>
        prev.map((m) => (m.tempId === tempMessage.tempId ? res.data : m))
      );
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.tempId === tempMessage.tempId
            ? { ...m, answer: `Error: ${err.message || "Failed to get response"}` }
            : m
        )
      );
    } finally {
      setIsAsking(false);
    }
  }

  const activeChat = chats.find((c) => c._id === activeChatId);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex h-screen bg-background">
      <ChatSidebar
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        isMobileOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
      />

      {/* Main Chat Area */}
      <main className="flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="flex h-14 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-muted-foreground hover:text-foreground md:hidden"
              aria-label="Open sidebar"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            {activeChat ? (
              <div>
                <h2 className="text-sm font-semibold text-foreground">{activeChat.title || "New Chat"}</h2>
                <p className="text-xs text-muted-foreground capitalize">
                  {activeChat.mode} mode
                  {activeChat.subjectId ? ` - ${activeChat.subjectId}` : ""}
                </p>
              </div>
            ) : (
              <h2 className="text-sm font-semibold text-foreground">RAG Knowledge Platform</h2>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeChatId && (
              <button
                onClick={() => setUploadOpen(true)}
                className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-muted"
                title="Upload a document"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                Upload
              </button>
            )}
          </div>
        </header>

        {/* Chat Content */}
        {activeChatId ? (
          <>
            {loadingChat ? (
              <div className="flex flex-1 items-center justify-center">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              </div>
            ) : messages.length === 0 && !isAsking ? (
              <div className="flex flex-1 flex-col items-center justify-center px-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 mb-4">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-foreground">Start a conversation</h3>
                <p className="mt-1 text-sm text-muted-foreground text-center max-w-sm">
                  Ask a question about your uploaded documents or any topic. The AI will use your knowledge base to provide accurate answers.
                </p>
              </div>
            ) : (
              <MessageList messages={messages} isLoading={isAsking} />
            )}
            <ChatInput
              onSend={handleSendMessage}
              disabled={isAsking}
              placeholder={
                activeChat?.mode === "resume"
                  ? "Ask about your resume..."
                  : activeChat?.mode === "custom"
                  ? `Ask about ${activeChat?.subjectId || "this topic"}...`
                  : "Ask a question..."
              }
            />
          </>
        ) : (
          <WelcomeScreen userName={user?.name} onStartChat={handleStartChat} />
        )}
      </main>

      <UploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        chatMode={activeChat?.mode}
        chatSubjectId={activeChat?.subjectId}
      />
    </div>
  );
}
