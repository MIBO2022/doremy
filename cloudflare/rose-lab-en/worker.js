// Serve only the published Rose Lab English landing page.
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.hostname !== "en.rose-lab.com") return new Response("Not found", {status:404});
    if (!["GET","HEAD"].includes(request.method)) return new Response(null, {status:405,headers:{Allow:"GET, HEAD"}});
    if (url.pathname !== "/") return new Response("Not found", {status:404});
    const source = await fetch("https://rose-lab.com/en/", {redirect:"manual"});
    if (source.status !== 200 || !source.headers.get("content-type")?.includes("text/html"))
      return new Response("網站更新中，請稍後再試。", {status:503,headers:{"Retry-After":"60"}});
    const html = (await source.text()).replace('rel="canonical" href="https://rose-lab.com/en/"','rel="canonical" href="https://en.rose-lab.com/"');
    return new Response(request.method === "HEAD" ? null : html, {headers:{
      "Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=60",
      "Referrer-Policy":"strict-origin-when-cross-origin","X-Content-Type-Options":"nosniff",
      "Content-Language":"zh-Hant-TW"
    }});
  }
};

