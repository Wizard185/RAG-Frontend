"use client";

const MODES = [
  {
    key: "resume",
    title: "Resume Analysis",
    description: "Upload your resume and get AI-powered feedback, insights, and interview prep",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
  },
  {
    key: "custom",
    title: "Custom Study",
    description: "Upload study material on any subject and learn through interactive Q&A",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  },
  {
    key: "qa",
    title: "General Q&A",
    description: "Ask anything and get answers powered by your uploaded knowledge base",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
  },
];

export default function WelcomeScreen({ userName, onStartChat }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="mx-auto max-w-2xl text-center">
        {/* Logo */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-foreground sm:text-3xl text-balance">
          {userName ? `Welcome back, ${userName}` : "Welcome to RAG Knowledge Platform"}
        </h1>
        <p className="mt-3 text-muted-foreground text-pretty max-w-lg mx-auto">
          Upload documents, ask questions, and get AI-powered answers using retrieval-augmented generation.
          Choose a mode to get started.
        </p>

        {/* Mode Cards */}
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {MODES.map((mode) => (
            <button
              key={mode.key}
              onClick={() => onStartChat(mode.key)}
              className="group flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-6 text-center transition-all hover:border-primary/40 hover:bg-card/80 hover:shadow-lg hover:shadow-primary/5"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                {mode.icon}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">{mode.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{mode.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
