export async function onRequestPost({ request, env }) {
  try {
    const b = await request.json();
    if (!env.ADMIN_PASSWORD) return json({ ok:false, message:"ADMIN_PASSWORD belum diset." }, 500);
    if (String(b.password || "") !== env.ADMIN_PASSWORD) return json({ ok:false, message:"Password admin salah." }, 401);
    return json({ ok:true, token:env.ADMIN_PASSWORD, version:"V4_ADMIN_LOGIN_OK" });
  } catch(e) { return json({ ok:false, message:e.message }, 500); }
}
function json(d, s=200){ return new Response(JSON.stringify(d), {status:s, headers:{"Content-Type":"application/json"}}); }
