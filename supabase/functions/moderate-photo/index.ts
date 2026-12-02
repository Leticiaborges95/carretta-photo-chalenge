import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Acesso não autorizado.");
    const url = Deno.env.get("SUPABASE_URL")!;
    const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) throw new Error("Sessão inválida.");

    const admin = createClient(url, service);
    const { data: adminRow } = await admin.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
    if (!adminRow) throw new Error("Você não tem permissão para moderar fotos.");

    const { photoId, action } = await req.json();
    if (!photoId || !["approve","reject"].includes(action)) throw new Error("Ação inválida.");
    const { data: photo, error: findError } = await admin.from("photos").select("*").eq("id", photoId).single();
    if (findError || !photo) throw new Error("Foto não encontrada.");

    if (action === "approve") {
      const { data: file, error: downloadError } = await admin.storage.from("pending-photos").download(photo.storage_path);
      if (downloadError || !file) throw new Error("Não foi possível abrir a foto pendente.");
      const ext = photo.storage_path.split(".").pop() ?? "jpg";
      const approvedPath = `${photo.challenge_number}/${photo.id}.${ext}`;
      const { error: copyError } = await admin.storage.from("approved-photos").upload(approvedPath, file, { contentType: file.type, upsert: true });
      if (copyError) throw copyError;
      const { data: publicData } = admin.storage.from("approved-photos").getPublicUrl(approvedPath);
      const { error: updateError } = await admin.from("photos").update({ status: "approved", public_url: publicData.publicUrl, moderated_at: new Date().toISOString() }).eq("id", photoId);
      if (updateError) throw updateError;
      await admin.storage.from("pending-photos").remove([photo.storage_path]);
    } else {
      await admin.from("photos").update({ status: "rejected", moderated_at: new Date().toISOString() }).eq("id", photoId);
      await admin.storage.from("pending-photos").remove([photo.storage_path]);
    }
    return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Falha na moderação." }), {
      status: 400, headers: { ...cors, "Content-Type": "application/json" }
    });
  }
});
