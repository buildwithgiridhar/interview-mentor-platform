import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-bg">
      <header className="border-b border-hairline">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link to="/" className="font-display text-lg tracking-tight text-ink">
            Mentor<span className="text-amber">.</span>
          </Link>
          {user && (
            <div className="flex items-center gap-4 font-mono text-xs text-muted">
              <Link to="/new" className="transition hover:text-amber">
                New interview
              </Link>
              <Link to="/progress" className="transition hover:text-amber">
                Progress
              </Link>
              <span>{user.email}</span>
              <button
                onClick={logout}
                className="rounded border border-hairline px-2 py-1 text-muted transition hover:border-amber/50 hover:text-amber"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10">{children}</main>
    </div>
  );
}
