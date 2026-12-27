import { useEffect } from "react";
import { useAuth } from "../context/useAuth";

export default function AuthGate({ children }) {
  const { isAuthenticated, isLoading, openAuthPrompt } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) openAuthPrompt("login");
  }, [isLoading, isAuthenticated, openAuthPrompt]);

  if (isLoading) return <p className="p-8 text-center text-slate-400">Checking your session…</p>;
  if (!isAuthenticated) {
    return <section className="wtube-page wtube-surface mx-auto mt-12 max-w-lg rounded-[1.5rem] p-8 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-300/10 text-2xl text-teal-200 shadow-[0_0_30px_rgba(45,212,191,0.1)]">✦</div>
      <h1 className="text-xl font-bold">Sign in to continue</h1>
      <p className="mt-2 text-sm text-slate-400">This WTUBE page is available to signed-in users.</p>
      <button type="button" onClick={() => openAuthPrompt("login")} className="wtube-button mt-5 rounded-xl bg-gradient-to-r from-teal-300 to-cyan-300 px-5 py-2.5 font-bold text-slate-950">Log in</button>
    </section>;
  }
  return children;
}
