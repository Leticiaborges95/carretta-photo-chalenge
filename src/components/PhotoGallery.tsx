import { useEffect, useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

type Photo = { id: string; public_url: string; challenge_number: number };

export default function PhotoGallery() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) return;
    supabase.from("photos").select("id,public_url,challenge_number")
      .eq("status", "approved").order("created_at", { ascending: false }).limit(60)
      .then(({ data }) => setPhotos((data ?? []) as Photo[]));
  }, []);
  return <section className="gallery-section">
    <div className="section-heading"><div><span className="eyebrow">MOMENTOS COMPARTILHADOS</span><h2>Galeria da noite</h2></div><span className="photo-count">{photos.length} fotos</span></div>
    {photos.length ? <div className="gallery-grid">{photos.map(p => <a key={p.id} href={p.public_url} target="_blank" rel="noreferrer"><img src={p.public_url} alt={`Foto da missão ${p.challenge_number}`} loading="lazy"/><span>MISSÃO {p.challenge_number}</span></a>)}</div> :
      <div className="empty-gallery"><ImageIcon size={28}/><p>As fotos aprovadas aparecerão aqui durante a noite.</p></div>}
  </section>;
}
