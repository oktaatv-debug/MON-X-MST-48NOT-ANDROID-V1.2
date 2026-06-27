export async function onRequestGet({ request, env }) {
  try {
    if (!env.MIDI_BUCKET) return new Response("MIDI_BUCKET belum terhubung.", {status:500});
    const key = String(new URL(request.url).searchParams.get("key") || "");
    if (!key) return new Response("Key kosong.", {status:400});
    const obj = await env.MIDI_BUCKET.get("midi/" + key);
    if (!obj) return new Response("MIDI tidak ditemukan.", {status:404});
    return new Response(obj.body, {headers:{"Content-Type":"audio/midi", "Content-Disposition":`inline; filename="${key.replace(/"/g,"")}"`}});
  } catch(e){ return new Response(e.message, {status:500}); }
}
