function json(d, s=200){ return new Response(JSON.stringify(d), {status:s, headers:{"Content-Type":"application/json"}}); }
function isAdmin(c){ const token = c.request.headers.get("X-Admin-Token"); return token && c.env.ADMIN_PASSWORD && token === c.env.ADMIN_PASSWORD; }
function safeFileName(name){ return String(name || "lagu.mid").replace(/[\\/<>:"|?*]+/g,"-").trim(); }
export async function onRequest(c) {
  try {
    if (!isAdmin(c)) return json({ ok:false, message:"Unauthorized" }, 401);
    if (!c.env.MIDI_BUCKET) return json({ ok:false, message:"MIDI_BUCKET belum terhubung. Buat R2 binding dulu." }, 500);
    const method = c.request.method;
    if (method === "GET") {
      const listed = await c.env.MIDI_BUCKET.list({ prefix:"midi/" });
      const files = [];
      for (const obj of listed.objects) {
        if (!obj.key.toLowerCase().endsWith(".mid") && !obj.key.toLowerCase().endsWith(".midi")) continue;
        const meta = obj.customMetadata || {};
        const file = obj.key.replace(/^midi\//,"");
        files.push({ name:meta.title || file.replace(/\.(mid|midi)$/i,""), file, size:obj.size, uploaded:obj.uploaded });
      }
      files.sort((a,b)=>a.name.localeCompare(b.name));
      return json({ ok:true, files, version:"V4_ADMIN_MIDI_GET_OK" });
    }
    if (method === "POST") {
      const fd = await c.request.formData();
      const f = fd.get("file");
      const title = String(fd.get("title") || "").trim();
      if (!f || !f.name) return json({ ok:false, message:"File MIDI belum dipilih." });
      const filename = safeFileName(f.name);
      if (!filename.toLowerCase().endsWith(".mid") && !filename.toLowerCase().endsWith(".midi")) return json({ ok:false, message:"File harus .mid atau .midi" });
      await c.env.MIDI_BUCKET.put("midi/" + filename, f.stream(), {
        httpMetadata:{ contentType:"audio/midi" },
        customMetadata:{ title:title || filename.replace(/\.(mid|midi)$/i,"") }
      });
      return json({ ok:true, file:{ name:title || filename, file:filename, size:f.size }, version:"V4_ADMIN_MIDI_POST_OK" });
    }
    if (method === "DELETE") {
      const key = String(new URL(c.request.url).searchParams.get("key") || "");
      if (!key) return json({ ok:false, message:"Key kosong." });
      await c.env.MIDI_BUCKET.delete("midi/" + key);
      return json({ ok:true, version:"V4_ADMIN_MIDI_DELETE_OK" });
    }
    return json({ ok:false, message:"Method tidak didukung." }, 405);
  } catch(e){ return json({ ok:false, message:e.message }, 500); }
}
