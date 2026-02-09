"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { getChats, getChat, askQuestion, createChat } from "@/lib/api"; // Standard API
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

  // Auth Guard
  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  // Load Chats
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

  // Select Chat
  async function handleSelectChat(chatId) {
    setActiveChatId(chatId);
    setLoadingChat(true);
    try {
      const res = await getChat(chatId);
      setMessages(res.data?.messages || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingChat(false);
    }
  }

  // Create Chat
  function handleNewChat(chat) {
    setChats((prev) => [chat, ...prev]);
    setActiveChatId(chat._id);
    setMessages([]);
  }

  // Delete Chat
  function handleDeleteChat(chatId) {
    setChats((prev) => prev.filter((c) => c._id !== chatId));
    if (activeChatId === chatId) {
      setActiveChatId(null);
      setMessages([]);
    }
  }

  async function handleStartChat(mode) {
    if (mode === "custom") {
      setSidebarOpen(true);
      return;
    }
    try {
      const res = await createChat(mode);
      handleNewChat(res.data);
    } catch (err) {
      console.error(err);
    }
  }

  // --- SEND MESSAGE LOGIC (Standard, No Stream) ---
  async function handleSendMessage(question) {
    if (!activeChatId || isAsking) return;

    // 1. Optimistic UI: Add user question immediately
    const tempId = Date.now().toString();
    const tempMessage = { tempId, question, answer: "" }; 
    // We don't add the temp message to 'messages' yet to avoid showing an empty bubble
    // Instead, we let the 'isAsking' state show the loading bubble in MessageList
    
    setMessages(prev => [...prev, { ...tempMessage, answer: "" }]); // Add empty answer just to scroll
    setIsAsking(true);

    try {
      // 2. Wait for full response
      const res = await askQuestion(activeChatId, question);
      
      // 3. Update with real answer
      setMessages((prev) => 
        prev.map(m => m.tempId === tempId ? res.data : m)
      );
    } catch (err) {
      // Handle Error
      setMessages((prev) => 
        prev.map(m => m.tempId === tempId ? { ...m, answer: "Error: Failed to get response." } : m)
      );
    } finally {
      setIsAsking(false);
    }
  }

  const activeChat = chats.find((c) => c._id === activeChatId);

  if (loading || !user) return null;

  return (
    <div className="flex h-screen bg-background text-foreground">
      <ChatSidebar
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        isMobileOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
      />

      <main className="flex flex-1 flex-col min-w-0 bg-background/50">
        {/* Header */}
        <header className="flex h-14 items-center justify-between border-b px-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
            <h2 className="text-sm font-semibold">{activeChat ? activeChat.title : "RAG Platform"}</h2>
          </div>
          {activeChatId && (
            <button onClick={() => setUploadOpen(true)} className="text-xs border rounded px-3 py-1 hover:bg-muted transition">
              + Upload Doc
            </button>
          )}
        </header>

        {/* Content */}
        {activeChatId ? (
          <>
            {loadingChat ? (
              <div className="flex-1 flex items-center justify-center"><div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"/></div>
            ) : messages.length === 0 && !isAsking ? (
              <div className="flex-1 flex items-center justify-center p-4">
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-medium">No messages yet</h3>
                  <p className="text-sm text-muted-foreground">Start chatting or upload a document.</p>
                </div>
              </div>
            ) : (
              // Note: We filter out the temp message if it has no answer yet, 
              // because the 'LoadingBubble' inside MessageList handles the visual
              <MessageList 
                messages={messages.filter(m => m.answer !== "")} 
                isLoading={isAsking} 
              />
            )}
            <ChatInput onSend={handleSendMessage} disabled={isAsking} />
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