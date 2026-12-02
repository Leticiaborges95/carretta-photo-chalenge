import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-file-name, x-content-type, x-challenge-number",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

  try {
    const contentType = req.headers.get("x-content-type") ?? "";
    const challenge = Number(req.headers.get("x-challenge-number"));
    if (![1,2,3,4,5,6,7].includes(challenge)) throw new Error("Missão inválida.");
    if (!["image/jpeg","image/png","image/webp"].includes(contentType)) throw new Error("Formato não permitido. Use JPG, PNG ou WEBP.");

    const bytes = new Uint8Array(await req.arrayBuffer());
    if (!bytes.length || bytes.length > 8 * 1024 * 1024) throw new Error("A imagem deve ter até 8 MB.");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(supabaseUrl, serviceKey);
    const id = crypto.randomUUID();
    const ext = contentType === "image/jpeg" ? "jpg" : contentType.split("/")[1];
    const path = `${challenge}/${id}.${ext}`;

    const { error: uploadError } = await admin.storage.from("pending-photos").upload(path, bytes, { contentType, upsert: false });
    if (uploadError) throw uploadError;
    const { error: insertError } = await admin.from("photos").insert({ challenge_number: challenge, storage_path: path, status: "pending" });
    if (insertError) {
      await admin.storage.from("pending-photos").remove([path]);
      throw insertError;
    }
    return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Falha no envio." }), {
      status: 400, headers: { ...cors, "Content-Type": "application/json" }
    });
  }
});
