import { useRef, useState } from "react";
import { Camera, CheckCircle2, ImagePlus, LoaderCircle } from "lucide-react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

export default function PhotoUpload({ challengeNumber, disabled }: { challengeNumber: number; disabled: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function submit(file?: File) {
    setMessage(""); setSuccess(false);
    if (!file) return;
    if (!file.type.startsWith("image/")) { setMessage("Escolha um arquivo de imagem."); return; }
    if (file.size > 8 * 1024 * 1024) { setMessage("A imagem deve ter no máximo 8 MB."); return; }
    if (!isSupabaseConfigured || !supabase) { setMessage("O envio será ativado quando o site for conectado ao Supabase."); return; }
    setBusy(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const { data, error } = await supabase.functions.invoke("upload-photo", {
        body: await file.arrayBuffer(),
        headers: {
          "x-file-name": encodeURIComponent(file.name),
          "x-content-type": file.type,
          "x-challenge-number": String(challengeNumber)
        }
      });
      if (error) throw error;
      setSuccess(true);
      setMessage("Foto enviada! Ela aparecerá na galeria depois da aprovação.");
      if (input.current) input.current.value = "";
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Não foi possível enviar. Tente novamente.");
    } finally { setBusy(false); }
  }

  return <section className="upload-panel">
    <div className="upload-icon"><Camera size={25} /></div>
    <div className="upload-copy"><h3>Participe do desafio</h3><p>Escolha uma foto da galeria do seu celular. Não pedimos nome nem cadastro.</p></div>
    <input ref={input} type="file" accept="image/*" capture="environment" hidden onChange={e => submit(e.target.files?.[0])} />
    <button className="button button-gold upload-button" disabled={disabled || busy} onClick={() => input.current?.click()}>
      {busy ? <LoaderCircle className="spin" size={18}/> : <ImagePlus size={18}/>}
      {busy ? "Enviando..." : "Escolher foto"}
    </button>
    {message && <p className={success ? "feedback success" : "feedback"}>{success && <CheckCircle2 size={16}/>} {message}</p>}
    <small>JPG, PNG ou WEBP · até 8 MB · fotos publicadas após moderação</small>
  </section>;
}
