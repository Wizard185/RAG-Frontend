"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { createChat, deleteChat, updateChatTitle } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"; // ✅ Import Alert Dialog

const MODE_LABELS = {
  resume: "Resume",
  custom: "Study",
  qa: "Q&A",
};

const AVAILABLE_SUBJECTS = [
  { id: "machine_learning_1", label: "Machine Learning" },
  { id: "operating_systems_1", label: "Operating Systems" },
  { id: "database_management_systems_1", label: "DBMS" },
  { id: "computer_networks_1", label: "Computer Networks" },
  { id: "system_design_1", label: "System Design" },
];

const MODE_ICONS = {
  resume: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  ),
  custom: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  ),
  qa: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
};

export default function ChatSidebar({
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onUpdateChat,
  isMobileOpen,
  onCloseMobile,
}) {
  const { user, logoutUser } = useAuth();
  const router = useRouter();
  
  // --- STATE ---
  const [editingChatId, setEditingChatId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const editInputRef = useRef(null);
  
  const [newChatMode, setNewChatMode] = useState(null);
  const [subjectId, setSubjectId] = useState("");
  const [creatingChat, setCreatingChat] = useState(false);

  // ✅ NEW: Track which chat is pending deletion
  const [chatToDelete, setChatToDelete] = useState(null);

  // --- EDIT FUNCTIONS ---
  function startEditing(e, chat) {
    e.stopPropagation();
    setEditingChatId(chat._id);
    setEditTitle(chat.title);
  }

  async function saveTitle(chatId) {
    if (!editTitle.trim()) {
      cancelEditing();
      return;
    }
    const oldChat = chats.find(c => c._id === chatId);
    if (oldChat && oldChat.title === editTitle.trim()) {
      cancelEditing();
      return;
    }
    try {
      const res = await updateChatTitle(chatId, editTitle.trim());
      if (onUpdateChat) onUpdateChat(res.data);
    } catch (err) {
      console.error("Failed to rename chat:", err);
    } finally {
      setEditingChatId(null);
    }
  }

  function cancelEditing() {
    setEditingChatId(null);
    setEditTitle("");
  }

  useEffect(() => {
    if (editingChatId && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [editingChatId]);

  // --- CREATION FUNCTIONS ---
  async function handleCreateChat(mode) {
    if (mode === "custom") {
      setNewChatMode("custom");
      return;
    }
    setCreatingChat(true);
    try {
      const res = await createChat(mode);
      onNewChat(res.data);
    } catch (err) {
      console.error("Failed to create chat:", err);
    } finally {
      setCreatingChat(false);
    }
  }

  async function handleCreateCustomChat(e) {
    e.preventDefault();
    if (!subjectId.trim()) return;
    setCreatingChat(true);
    try {
      const res = await createChat("custom", subjectId.trim());
      onNewChat(res.data);
      setNewChatMode(null);
      setSubjectId("");
    } catch (err) {
      console.error("Failed to create custom chat:", err);
    } finally {
      setCreatingChat(false);
    }
  }

  // --- DELETE FUNCTIONS (UPDATED) ---
  
  // 1. User clicks the trash icon -> Open Dialog
  function requestDelete(e, chatId) {
    e.stopPropagation(); // Stop click from selecting the chat
    setChatToDelete(chatId);
  }

  // 2. User confirms in Dialog -> Perform API call
  async function confirmDelete() {
    if (!chatToDelete) return;
    try {
      await deleteChat(chatToDelete);
      onDeleteChat(chatToDelete);
    } catch (err) {
      console.error("Failed to delete chat:", err);
    } finally {
      setChatToDelete(null); // Close dialog
    }
  }

  function handleLogout() {
    logoutUser();
    router.push("/login");
  }

  const groupedChats = chats.reduce((acc, chat) => {
    const mode = chat.mode || "qa";
    if (!acc[mode]) acc[mode] = [];
    acc[mode].push(chat);
    return acc;
  }, {});

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-sidebar transition-transform duration-300 md:relative md:translate-x-0",
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary-foreground">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="font-semibold text-sidebar-foreground">RAG Platform</span>
          </div>
          <button onClick={onCloseMobile} className="text-muted-foreground hover:text-foreground md:hidden">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>

        {/* New Chat Buttons */}
        <div className="p-3 space-y-2">
          <div className="flex gap-1.5">
            {["resume", "custom", "qa"].map((mode) => (
              <Button
                key={mode}
                variant="outline"
                size="sm"
                onClick={() => handleCreateChat(mode)}
                disabled={creatingChat}
                className="flex-1 gap-1 text-xs bg-transparent border-border text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              >
                {MODE_ICONS[mode]}
                {MODE_LABELS[mode]}
              </Button>
            ))}
          </div>

          {newChatMode === "custom" && (
            <form onSubmit={handleCreateCustomChat} className="flex gap-1.5 animate-in fade-in slide-in-from-top-1">
              <div className="relative flex-1">
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full appearance-none rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  autoFocus
                >
                  <option value="" disabled>Select Subject...</option>
                  {AVAILABLE_SUBJECTS.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.label}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><path d="m6 9 6 6 6-6"/></svg>
                </div>
              </div>
              <Button type="submit" size="sm" disabled={creatingChat || !subjectId} className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs px-3">Go</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => { setNewChatMode(null); setSubjectId(""); }} className="text-xs px-2 text-muted-foreground hover:text-foreground">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </Button>
            </form>
          )}
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto scrollbar-thin px-2 pb-2">
          {Object.entries(groupedChats).map(([mode, modeChats]) => (
            <div key={mode} className="mb-3">
              <p className="px-2 py-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {MODE_LABELS[mode] || mode}
              </p>
              <div className="space-y-0.5">
                {modeChats.map((chat) => (
                  <div
                    key={chat._id}
                    onClick={() => { onSelectChat(chat._id); onCloseMobile(); }}
                    role="button"
                    tabIndex={0}
                    className={cn(
                      "group flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors cursor-pointer min-h-[40px]",
                      activeChatId === chat._id
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                    )}
                  >
                    <span className="flex-shrink-0 text-muted-foreground">{MODE_ICONS[chat.mode]}</span>

                    {editingChatId === chat._id ? (
                      <input
                        ref={editInputRef}
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onBlur={() => saveTitle(chat._id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveTitle(chat._id);
                          if (e.key === "Escape") cancelEditing();
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className="flex-1 bg-background text-foreground px-1 py-0.5 rounded border border-primary/50 text-sm focus:outline-none min-w-0"
                      />
                    ) : (
                      <span className="flex-1 truncate">
                        {chat.mode === 'custom' 
                            ? AVAILABLE_SUBJECTS.find(s => s.id === chat.subjectId)?.label || chat.title 
                            : chat.title || "New Chat"}
                      </span>
                    )}
                    
                    <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                      {chat.mode !== 'custom' && !editingChatId && (
                        <button onClick={(e) => startEditing(e, chat)} className="p-1 text-muted-foreground hover:text-primary rounded-md hover:bg-muted" title="Rename">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
                        </button>
                      )}
                      
                      {/* ✅ UPDATED: Trigger Delete Confirmation */}
                      {!editingChatId && (
                        <button onClick={(e) => requestDelete(e, chat._id)} className="p-1 text-muted-foreground hover:text-destructive rounded-md hover:bg-muted" title="Delete">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {chats.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/40 mb-3"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
              <p className="text-sm text-muted-foreground">No chats yet</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Create a new chat to get started</p>
            </div>
          )}
        </div>

        {/* User Section */}
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-3">
            <Link href="/profile" className="flex flex-1 items-center gap-3 hover:bg-sidebar-accent rounded-lg p-1.5 transition-colors -ml-1.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-sm font-medium text-primary">{user?.name?.[0]?.toUpperCase() || "U"}</div>
              <div className="flex-1 min-w-0 text-left">
                <p className="truncate text-sm font-medium text-sidebar-foreground">{user?.name || "User"}</p>
                <p className="truncate text-xs text-muted-foreground">{user?.email || ""}</p>
              </div>
            </Link>
            <button onClick={handleLogout} className="text-muted-foreground hover:text-foreground transition-colors p-1.5" aria-label="Log out" title="Log out">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
            </button>
          </div>
        </div>
      </aside>

      {/* ✅ CONFIRMATION DIALOG (Placed outside the loop) */}
      <AlertDialog open={!!chatToDelete} onOpenChange={(open) => !open && setChatToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your chat history for this session.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete} 
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}