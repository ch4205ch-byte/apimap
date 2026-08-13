const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { handler: search } = require("./netlify/functions/search.js");

const root = __dirname;
const port = Number(process.env.PORT) || 8888;
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8" };

http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  if (url.pathname === "/.netlify/functions/search") {
    const result = await search({ queryStringParameters: Object.fromEntries(url.searchParams) });
    response.writeHead(result.statusCode, result.headers);
    response.end(result.body);
    return;
  }

  const requested = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  const file = path.resolve(root, requested);
  if (!file.startsWith(root) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    response.writeHead(404).end("Not found");
    return;
  }
  response.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(response);
}).listen(port, () => console.log(`Local test server: http://localhost:${port}`));
