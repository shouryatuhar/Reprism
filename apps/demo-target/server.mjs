import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";

const products = [
  { id: "aurora-lamp", name: "Aurora desk lamp", price: 48 },
  { id: "slate-mug", name: "Slate ceramic mug", price: 18 },
  { id: "navy-notebook", name: "Navy field notebook", price: 12 },
];

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, { "cache-control": "no-store", ...headers });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${host}:${port}`);

  if (url.pathname === "/api/products" && req.method === "GET") {
    return send(res, 200, JSON.stringify({ products }), {
      "content-type": "application/json; charset=utf-8",
    });
  }

  if (url.pathname === "/api/checkout" && req.method === "POST") {
    // Deliberate bug: checkout always fails until DEMO_CHECKOUT_FIXED=1.
    if (process.env.DEMO_CHECKOUT_FIXED === "1") {
      return send(res, 200, JSON.stringify({ ok: true, orderId: "demo-order-1" }), {
        "content-type": "application/json; charset=utf-8",
      });
    }
    return send(
      res,
      500,
      JSON.stringify({ ok: false, error: "Payment processor unavailable" }),
      { "content-type": "application/json; charset=utf-8" },
    );
  }

  let filePath = url.pathname === "/" ? "/index.html" : url.pathname;
  if (filePath === "/cart" || filePath === "/checkout") filePath = "/index.html";
  try {
    const data = await readFile(join(root, "public", filePath));
    send(res, 200, data, { "content-type": mime[extname(filePath)] || "application/octet-stream" });
  } catch {
    send(res, 404, "Not found");
  }
});

server.listen(port, host, () => {
  console.log(`Reprism demo target http://${host}:${port}`);
});
