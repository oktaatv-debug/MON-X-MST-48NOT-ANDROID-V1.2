function json(d, s=200){ return new Response(JSON.stringify(d), {status:s, headers:{"Content-Type":"application/json"}}); }
export async function onRequestGet({ env }) {
  try {
    const files = [];
    if (env.MIDI_BUCKET) {
      const listed = await env.MIDI_BUCKET.list({ prefix:"midi/" });
      for (const obj of listed.objects) {
        if (!obj.key.toLowerCase().endsWith(".mid") && !obj.key.toLowerCase().endsWith(".midi")) continue;
        const meta = obj.customMetadata || {};
        const file = obj.key.replace(/^midi\//,"");
        files.push({ name:meta.title || file.replace(/\.(mid|midi)$/i,""), file, size:obj.size, uploaded:obj.uploaded, url:"/api2/midi/file?key="+encodeURIComponent(file) });
      }
    }
    files.sort((a,b)=>a.name.localeCompare(b.name));
    return json({ ok:true, files, version:"V4_MIDI_LIST_OK" });
  } catch(e){ return json({ ok:false, message:e.message }, 500); }
}
