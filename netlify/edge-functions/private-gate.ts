// Protege las propuestas privadas (/cbg, /osonaevents, /capturai) con un código de acceso cada una.
// Los códigos viven en variables de entorno de Netlify (no en el repositorio).
// Si el visitante envía el código correcto, se guarda una cookie durante 30 días.
// Para añadir una propuesta nueva: una entrada en GATES y su ruta en config.path.
import type { Config, Context } from "@netlify/edge-functions";

type Gate = { key: string; env: string; lang: "es" | "ca" };
const GATES: Record<string, Gate> = {
  cbg: { key: "cbg", env: "CBG_ACCESS_CODE", lang: "es" },
  osonaevents: { key: "osonaevents", env: "OSONA_ACCESS_CODE", lang: "ca" },
  capturai: { key: "capturai", env: "CAPTURAI_ACCESS_CODE", lang: "es" },
};

const T = {
  es: {
    title: "Propuesta privada",
    intro: "Esta solución se ha preparado para un cliente concreto. Introduce el código de acceso que te hemos facilitado.",
    label: "Código de acceso",
    err: "El código no es correcto. Revísalo e inténtalo de nuevo.",
    btn: "Entrar",
    back: "← Volver a RUBIOCLOTET AI Solutions",
    page: "Acceso privado",
  },
  ca: {
    title: "Proposta privada",
    intro: "Aquesta solució s’ha preparat per a un client concret. Introdueix el codi d’accés que t’hem facilitat.",
    label: "Codi d’accés",
    err: "El codi no és correcte. Revisa’l i torna-ho a provar.",
    btn: "Entrar",
    back: "← Tornar a RUBIOCLOTET AI Solutions",
    page: "Accés privat",
  },
};

async function tokenFor(key: string, code: string): Promise<string> {
  const data = new TextEncoder().encode("rubioclotet-aisolutions:" + key + ":" + code);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function loginPage(g: Gate, error: boolean): Response {
  const t = T[g.lang];
  const html = `<!DOCTYPE html>
<html lang="${g.lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${t.page} · RUBIOCLOTET AI Solutions</title>
<link href="https://fonts.googleapis.com/css2?family=Lato:wght@400;700;900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f2f2f2;color:#0b0b0b;font:17px/1.5 Lato,'Helvetica Neue',Arial,sans-serif;padding:24px 16px}
.box{width:min(100%,440px);background:#fff;border:1px solid #d9d9d9;border-radius:10px;padding:32px 28px}
img{width:220px;max-width:100%;height:auto;display:block;margin-bottom:28px}
h1{font-size:28px;font-weight:900;letter-spacing:-.02em;line-height:1.1;margin:0 0 10px}
p{margin:0 0 22px;color:#55585a;font-size:16px}
label{display:block;font-weight:700;font-size:15px;margin-bottom:8px}
input{width:100%;font:inherit;font-size:17px;padding:13px 14px;border:2px solid #0b0b0b;border-radius:8px}
button{margin-top:16px;width:100%;font:inherit;font-weight:900;font-size:16px;padding:14px;border:0;border-radius:999px;background:#c5f442;color:#04130a;cursor:pointer}
.err{margin:12px 0 0;color:#b3261e;font-weight:700;font-size:15px}
a{color:#55585a;font-size:15px;display:inline-block;margin-top:20px}
</style></head><body>
<form class="box" method="post" action="/${g.key}/">
<img src="/img/rc_black.png" alt="RUBIOCLOTET AI Solutions">
<h1>${t.title}</h1>
<p>${t.intro}</p>
<label for="code">${t.label}</label>
<input id="code" name="code" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" required autofocus>
${error ? `<p class="err" role="alert">${t.err}</p>` : ""}
<button type="submit">${t.btn}</button>
<a href="/">${t.back}</a>
</form></body></html>`;
  return new Response(html, {
    status: error ? 401 : 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const g = GATES[url.pathname.split("/")[1]];
  if (!g) return context.next();
  const COOKIE = "rc_" + g.key + "_access";
  const code = Netlify.env.get(g.env);
  if (!code) {
    return new Response("Acceso no configurado.", { status: 503, headers: { "cache-control": "no-store" } });
  }
  const expected = await tokenFor(g.key, code.trim().toLowerCase());

  if (req.method === "POST") {
    const form = await req.formData();
    const given = String(form.get("code") ?? "").trim().toLowerCase();
    if (given && (await tokenFor(g.key, given)) === expected) {
      const secure = url.protocol === "https:" ? "; Secure" : "";
      return new Response(null, {
        status: 303,
        headers: {
          location: `/${g.key}/`,
          "set-cookie": `${COOKIE}=${expected}; Path=/${g.key}; Max-Age=2592000; HttpOnly; SameSite=Lax${secure}`,
          "cache-control": "no-store",
        },
      });
    }
    return loginPage(g, true);
  }

  if (context.cookies.get(COOKIE) !== expected) {
    return loginPage(g, false);
  }

  if (url.pathname === "/" + g.key) {
    return Response.redirect(new URL(`/${g.key}/`, url), 301);
  }

  const res = await context.next();
  const out = new Response(res.body, res);
  out.headers.set("cache-control", "private, no-store");
  return out;
};

export const config: Config = {
  path: ["/cbg", "/cbg/*", "/osonaevents", "/osonaevents/*", "/capturai", "/capturai/*"],
};
