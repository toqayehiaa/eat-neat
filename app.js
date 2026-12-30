// Eat Neat phone app: install support, offline, and optional accounts with Supabase.
(function(){
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));

  const C = window.EN_CONFIG || {};
  const hasCloud = !!(C.supabaseUrl && C.supabaseAnonKey);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let sb = null, user = null;

  window.ENAccount = () => {
    if (!hasCloud) return `<div class="card stall"><h3 style="font-size:22px">Account</h3><p class="small mute" style="margin:4px 0 0">Everything saves on this phone. Logins and syncing between devices turn on once Supabase is set up (step 4 in the guide).</p></div>`;
    if (user) return `<div class="card stall"><h3 style="font-size:22px">Account</h3><p style="margin:4px 0 10px">Logged in as <b>${esc((user.email||"").split("@")[0])}</b>. Your data syncs to your account.</p><button data-act="logout">Log out</button></div>`;
    return `<div class="card stall"><h3 style="font-size:22px">Account</h3><p class="small mute" style="margin:4px 0 10px">You're using the app on this phone only. Log in to keep your data safe and use it on other devices.</p><button class="main" data-act="showauth">Log in or make an account</button></div>`;
  };

  function loadScript(src){ return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }

  function authScreen(msg){
    let el = document.getElementById("auth");
    if (!el){ el = document.createElement("div"); el.id = "auth"; document.body.appendChild(el); }
    el.style.cssText = "position:fixed;inset:0;z-index:20;background:var(--beet);color:var(--cream);overflow:auto;padding:calc(40px + env(safe-area-inset-top)) 20px 40px";
    el.innerHTML = `<div style="max-width:420px;margin:0 auto">
      <img src="icons/icon-192.png" alt="" width="84" height="84" style="border-radius:22px;display:block">
      <h1 style="font-size:46px;margin-top:16px;color:var(--cream)">Eat Neat</h1>
      <p style="opacity:.9;margin:4px 0 22px">Your week of meals, groceries and calories, made for Egypt.</p>
      <label style="display:block;margin:10px 0"><span style="font-weight:700">Username</span><input id="au" autocomplete="username" autocapitalize="none" spellcheck="false" style="margin-top:4px"></label>
      <label style="display:block;margin:10px 0"><span style="font-weight:700">Password (6+ characters)</span><input id="ap" type="password" autocomplete="current-password" style="margin-top:4px"></label>
      <p id="amsg" style="min-height:22px;font-weight:700;color:var(--lemon)">${esc(msg||"")}</p>
      <div style="display:grid;gap:10px"><button data-act="alogin" style="background:var(--cream);color:var(--deep)">Log in</button>
      <button data-act="asignup" style="background:var(--teal);color:var(--cream)">New account</button>
      <button data-act="alocal" style="background:transparent;color:var(--cream);border:2px solid rgba(255,246,232,.5)">Use on this phone only</button></div>
      <p style="font-size:13px;opacity:.8;margin-top:16px">There's no password reset, so keep your password somewhere safe.</p></div>`;
  }
  const hideAuth = () => { const el = document.getElementById("auth"); if (el) el.remove(); };

  async function signedIn(u){
    user = u; hideAuth();
    const { data, error } = await sb.from("eatneat_state").select("data").eq("user_id", u.id).maybeSingle();
    if (error){ console.warn("load failed", error); EN.render(); return; }
    if (data && data.data && data.data.v === 1) EN.setS(data.data);
    EN.setDb({ set: async d => { const { error } = await sb.from("eatneat_state").upsert({ user_id: u.id, data: d, updated_at: new Date().toISOString() }); if (error) throw error; } });
    if (!data) EN.save();   // first login: keep what's already on this phone
    EN.render();
  }

  async function start(){
    if (!hasCloud) return;
    try { await loadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js"); }
    catch(e){ console.warn("offline, using this phone only"); return; }
    sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true } });
    const { data } = await sb.auth.getSession();
    if (data.session) await signedIn(data.session.user);
    else { let local = false; try { local = localStorage.getItem("en_local") === "1"; } catch(e){} if (!local) authScreen(""); }
  }

  const cred = () => {
    const u = (document.getElementById("au").value || "").trim().toLowerCase(), p = document.getElementById("ap").value || "";
    if (!/^[a-z0-9._-]{3,30}$/.test(u)) { document.getElementById("amsg").textContent = "Username: 3–30 letters, numbers, dots or dashes."; return null; }
    if (p.length < 6) { document.getElementById("amsg").textContent = "Password needs at least 6 characters."; return null; }
    return { email: u + "@eatneat.app", password: p };
  };

  document.addEventListener("click", async e => {
    const b = e.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act;
    if (a === "showauth") authScreen("");
    else if (a === "alocal"){ try { localStorage.setItem("en_local", "1"); } catch(e){} hideAuth(); }
    else if (a === "alogin" || a === "asignup"){
      const c = cred(); if (!c || !sb) return; const m = document.getElementById("amsg"); m.textContent = a === "alogin" ? "Logging in…" : "Making your account…"; b.disabled = true;
      const r = a === "alogin" ? await sb.auth.signInWithPassword(c) : await sb.auth.signUp(c);
      b.disabled = false;
      if (r.error){ m.textContent = /already/i.test(r.error.message) ? "That username is taken. Log in instead?" : /invalid/i.test(r.error.message) ? "Wrong username or password." : r.error.message; return; }
      if (r.data && r.data.session){ try { localStorage.removeItem("en_local"); } catch(e){} await signedIn(r.data.session.user); }
      else m.textContent = "Account made, but email confirmation is still on in Supabase. Turn it off (guide, step 4) and log in.";
    }
    else if (a === "logout" && sb){ await sb.auth.signOut(); user = null; location.reload(); }
  });

  start();
})();
