import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Check, LogIn, LogOut, RefreshCw, ShieldCheck, X } from "lucide-react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

type PendingPhoto = { id: string; storage_path: string; challenge_number: number; created_at: string; preview_url?: string };

export default function Admin() {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [user, setUser] = useState<string | null>(null); const [photos, setPhotos] = useState<PendingPhoto[]>([]);
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user?.email ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user?.email ?? null));
    return () => listener.subscription.unsubscribe();
  }, []);
  async function load() {
    if (!supabase) return;
    setBusy(true); setError("");
    const { data, error } = await supabase.from("photos").select("id,storage_path,challenge_number,created_at").eq("status", "pending").order("created_at", { ascending: true });
    if (error) setError(error.message);
    const rows = (data ?? []) as PendingPhoto[];
    const enriched = await Promise.all(rows.map(async p => {
      const { data: signed } = await supabase!.storage.from("pending-photos").createSignedUrl(p.storage_path, 1800);
      return { ...p, preview_url: signed?.signedUrl };
    }));
    setPhotos(enriched); setBusy(false);
  }
  useEffect(() => { if (user) load(); }, [user]);
  async function login(e: FormEvent) {
    e.preventDefault(); if (!supabase) return;
    setError(""); const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
  }
  async function moderate(id: string, action: "approve" | "reject") {
    if (!supabase) return;
    setBusy(true); setError("");
    const { error } = await supabase.functions.invoke("moderate-photo", { body: { photoId: id, action } });
    if (error) setError(error.message);
    await load();
  }
  if (!isSupabaseConfigured || !supabase) return <main className="admin-wrap"><div className="admin-card"><ShieldCheck/><h1>Painel administrativo</h1><p>Conecte o projeto ao Supabase para ativar a administração.</p><a className="text-link" href="../">Voltar ao site</a></div></main>;
  return <main className="admin-wrap"><div className="admin-card">
    <a className="back-link" href="../">← Voltar ao Photo Challenge</a>
    <div className="admin-title"><ShieldCheck/><div><span className="eyebrow">CARRETTA 2026</span><h1>Painel administrativo</h1></div></div>
    {!user ? <form onSubmit={login} className="admin-login"><p>Entre com o e-mail autorizado pela organização.</p><label>E-mail<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Senha<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button className="button button-gold"><LogIn size={17}/> Entrar</button>{error && <p className="feedback">{error}</p>}</form> :
    <><div className="admin-toolbar"><p>Conectado como <b>{user}</b></p><button className="button button-outline" onClick={load}><RefreshCw size={16}/> Atualizar</button><button className="button button-outline" onClick={()=>supabase!.auth.signOut()}><LogOut size={16}/> Sair</button></div>
      {error && <p className="feedback">{error}</p>}
      <h2>Fotos aguardando aprovação ({photos.length})</h2>
      {photos.length === 0 ? <p className="muted">Nenhuma foto pendente no momento.</p> : <div className="moderation-grid">{photos.map(p=><article className="moderation-card" key={p.id}>{p.preview_url && <img src={p.preview_url} alt="Foto aguardando aprovação"/>}<div><b>Missão {p.challenge_number}</b><small>{new Date(p.created_at).toLocaleString("pt-BR")}</small><div className="moderation-actions"><button className="button button-approve" onClick={()=>moderate(p.id,"approve")} disabled={busy}><Check size={16}/> Aprovar</button><button className="button button-reject" onClick={()=>moderate(p.id,"reject")} disabled={busy}><X size={16}/> Recusar</button></div></div></article>)}</div>}
    </>}
  </div></main>;
}
