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

  // Handle Chat Rename updates from Sidebar
  function handleUpdateChat(updatedChat) {
    setChats((prev) => 
      prev.map((c) => (c._id === updatedChat._id ? updatedChat : c))
    );
  }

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

  // --- SEND MESSAGE LOGIC ---
  async function handleSendMessage(question) {
    if (!activeChatId || isAsking) return;

    // 1. Optimistic UI
    const tempId = Date.now().toString();
    const tempMessage = { tempId, question, answer: "" }; 
    
    setMessages(prev => [...prev, { ...tempMessage, answer: "" }]); 
    setIsAsking(true);

    try {
      // 2. Wait for full response
      const res = await askQuestion(activeChatId, question);
      
      // 3. Update with real answer
      setMessages((prev) => 
        prev.map(m => m.tempId === tempId ? res.data : m)
      );
    } catch (err) {
      setMessages((prev) => 
        prev.map(m => m.tempId === tempId ? { ...m, answer: "Error: Failed to get response." } : m)
      );
    } finally {
      setIsAsking(false);
    }
  }

  const activeChat = chats.find((c) => c._id === activeChatId);
  
  // ✅ LOGIC: Show Header ONLY if it's Resume Mode (or Welcome Screen)
  // For QA and Study (Textbooks), the header is hidden.
  const isResumeMode = activeChat?.mode === "resume";
  const shouldShowHeader = !activeChat || isResumeMode;

  if (loading || !user) return null;

  return (
    <div className="flex h-screen bg-background text-foreground">
      <ChatSidebar
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        onUpdateChat={handleUpdateChat}
        isMobileOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
      />

      <main className="flex flex-1 flex-col min-w-0 bg-background/50 relative">
        {/* HEADER SECTION 
            - Visible: Resume Mode & Welcome Screen
            - Hidden: QA & Study Mode (Textbooks)
        */}
        {shouldShowHeader ? (
          <header className="flex h-14 items-center justify-between border-b px-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(true)} className="md:hidden">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
              </button>
              <h2 className="text-sm font-semibold">{activeChat ? activeChat.title : "RAG Platform"}</h2>
            </div>
            
            {/* Upload Button (Only exists in Resume Mode header) */}
            {isResumeMode && (
              <button onClick={() => setUploadOpen(true)} className="text-xs border rounded px-3 py-1 hover:bg-muted transition">
                + Upload Doc
              </button>
            )}
          </header>
        ) : (
          /* Mobile Toggle for No-Header Modes (Floating) */
          <div className="absolute top-3 left-3 z-10 md:hidden">
            <button 
              onClick={() => setSidebarOpen(true)} 
              className="p-2 bg-background/80 backdrop-blur rounded-md border shadow-sm text-muted-foreground hover:text-foreground"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
          </div>
        )}

        {/* Content */}
        {activeChatId ? (
          <>
            {loadingChat ? (
              <div className="flex-1 flex items-center justify-center"><div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"/></div>
            ) : messages.length === 0 && !isAsking ? (
              <div className="flex-1 flex items-center justify-center p-4">
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-medium">No messages yet</h3>
                  <p className="text-sm text-muted-foreground">Start chatting...</p>
                </div>
              </div>
            ) : (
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
        chatId={activeChatId}
      />
    </div>
  );
}