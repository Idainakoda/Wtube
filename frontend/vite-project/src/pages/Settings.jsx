import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { changeAvatar, changeCoverImage, changePassword, updateAccount } from "../api/userApi";
import { useAuth } from "../context/useAuth";
import { isUploadFileWithinLimit, UPLOAD_SIZE_LIMIT_MESSAGE } from "../utils/uploadValidation";

export default function Settings() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [oldpassword, setOld] = useState("");
  const [newpassword, setNew] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [fullName, setFullName] = useState(user.fullName || "");
  const [email, setEmail] = useState(user.email || "");
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try { await changePassword(oldpassword, newpassword); setOld(""); setNew(""); setNotice("Password changed."); }
    catch (err) { setError(err.message || "Unable to change password"); }
    finally { setBusy(false); }
  };
  const handleLogout = async () => { setBusy(true); setError(""); try { await logout(); navigate("/", { replace: true }); } catch (err) { setError(err.message || "Logout failed"); } finally { setBusy(false); } };
  const saveAccount = async (event) => { event.preventDefault(); setBusy(true); setError(""); setNotice(""); try { updateUser(await updateAccount({ fullName: fullName.trim(), email: email.trim() })); setNotice("Account details updated."); } catch (err) { setError(err.message || "Unable to update account"); } finally { setBusy(false); } };
  const uploadImage = async (kind, file, input) => { if (!file) return; if (!isUploadFileWithinLimit(file)) { if (input) input.value = ""; setError(UPLOAD_SIZE_LIMIT_MESSAGE); setNotice(""); return; } setBusy(true); setError(""); setNotice(""); try { updateUser(await (kind === "avatar" ? changeAvatar(file) : changeCoverImage(file))); setNotice(`${kind === "avatar" ? "Avatar" : "Cover image"} updated.`); } catch (err) { setError(err.message || "Unable to update image"); } finally { setBusy(false); } };
  return <section className="mx-auto max-w-2xl space-y-6"><div><h1 className="text-2xl font-bold">Settings</h1><p className="mt-1 text-slate-400">Manage your WTUBE account.</p></div>{error && <p role="alert" className="text-red-400">{error}</p>}{notice && <p role="status" className="text-emerald-400">{notice}</p>}<form onSubmit={saveAccount} className="space-y-3 rounded-2xl border border-white/10 bg-slate-900 p-5"><h2 className="font-semibold">Account information</h2><label className="block text-sm">Full name<input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="auth-input mt-1"/></label><label className="block text-sm">Email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="auth-input mt-1"/></label><p className="text-sm text-slate-400">Username: @{user.username}</p><button disabled={busy} className="rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50">Save account</button></form><div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900 p-5"><h2 className="font-semibold">Profile images</h2><p className="text-sm text-slate-400">Image files must be 10 MB or smaller.</p><label className="block text-sm">Avatar<input type="file" accept="image/*" disabled={busy} onChange={(e) => uploadImage("avatar", e.target.files?.[0], e.target)} className="mt-2 block w-full"/></label><label className="block text-sm">Cover image<input type="file" accept="image/*" disabled={busy} onChange={(e) => uploadImage("cover", e.target.files?.[0], e.target)} className="mt-2 block w-full"/></label></div><form onSubmit={submit} className="space-y-3 rounded-2xl border border-white/10 bg-slate-900 p-5"><h2 className="font-semibold">Change password</h2><label className="block text-sm">Current password<input required type="password" autoComplete="current-password" value={oldpassword} onChange={(e) => setOld(e.target.value)} className="auth-input mt-1"/></label><label className="block text-sm">New password<input required minLength={8} type="password" autoComplete="new-password" value={newpassword} onChange={(e) => setNew(e.target.value)} className="auth-input mt-1"/></label><button disabled={busy} className="rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50">Change password</button></form><button disabled={busy} onClick={handleLogout} className="rounded-lg bg-rose-950 px-4 py-2 text-rose-300 disabled:opacity-50">Log out</button></section>;
}
