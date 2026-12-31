(() => {
  const name = (k) => location.pathname + k;
  const get = (k) => { try { return localStorage.getItem(name(k)); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(name(k), v); } catch {} };
  const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const load = async () => {
    const k = location.hash.slice(1).split(".")[0] || get("k");
    if (!k) throw new Error("–");
    const res = await fetch(`d?${Date.now()}`, { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const { iv, data } = await res.json();
    let out;
    try {
      const key = await crypto.subtle.importKey("raw", bytes(k), "AES-GCM", false, ["decrypt"]);
      out = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(iv) }, key, bytes(data));
    } catch {
      throw new Error("–");
    }
    set("k", k);
    return JSON.parse(new TextDecoder().decode(out));
  };
  const start = async () => {
    try {
      const first = await load();
      removeEventListener("hashchange", start);
      window.app = { first, load, get, set };
      const s = document.createElement("script");
      s.src = URL.createObjectURL(new Blob([first.js], { type: "text/javascript" }));
      document.body.replaceChildren(s);
    } catch (e) {
      document.body.textContent = e.message;
    }
  };
  addEventListener("hashchange", start);
  start();
})();
