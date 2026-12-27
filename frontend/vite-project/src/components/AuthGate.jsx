import { useEffect } from "react";
import { useAuth } from "../context/useAuth";

export default function AuthGate({ children }) {
  const { isAuthenticated, isLoading, openAuthPrompt } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) openAuthPrompt("login");
  }, [isLoading, isAuthenticated, openAuthPrompt]);

  if (isLoading) return <p className="p-8 text-center text-slate-400">Checking your session…</p>;
  if (!isAuthenticated) {
    return <section className="mx-auto mt-12 max-w-lg rounded-2xl border border-white/10 bg-slate-900 p-8 text-center">
      <h1 className="text-xl font-bold">Sign in to continue</h1>
      <p className="mt-2 text-sm text-slate-400">This WTUBE page is available to signed-in users.</p>
      <button type="button" onClick={() => openAuthPrompt("login")} className="mt-5 rounded-lg bg-cyan-400 px-5 py-2 font-semibold text-slate-950">Log in</button>
    </section>;
  }
  return children;
}
