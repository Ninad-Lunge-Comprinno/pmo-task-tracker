const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = Number(process.env.PORT || 8000);
const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL;
const PUBLIC_DIR = __dirname;

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

const sendJson = (response, statusCode, payload) => {
  response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
};

const readBody = (request) =>
  new Promise((resolve, reject) => {
    let body = "";

    request.on("data", (chunk) => {
      body += chunk;

      if (body.length > 1_000_000) {
        request.destroy();
        reject(new Error("Request body is too large"));
      }
    });

    request.on("end", () => resolve(body));
    request.on("error", reject);
  });

const sendSlackMessage = async (text) => {
  if (!SLACK_WEBHOOK_URL) {
    return {
      ok: false,
      statusCode: 500,
      error: "Missing SLACK_WEBHOOK_URL",
    };
  }

  const slackResponse = await fetch(SLACK_WEBHOOK_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });

  const slackBody = await slackResponse.text();

  if (!slackResponse.ok) {
    return {
      ok: false,
      statusCode: 502,
      error: `Slack returned ${slackResponse.status}: ${slackBody || slackResponse.statusText}`,
    };
  }

  return { ok: true };
};

const serveStaticFile = (request, response) => {
  const requestedPath = request.url === "/" ? "/index.html" : request.url;
  const safePath = path.normalize(decodeURIComponent(requestedPath)).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(PUBLIC_DIR, safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, file) => {
    if (error) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    response.writeHead(200, {
      "Content-Type": contentTypes[path.extname(filePath)] || "application/octet-stream",
    });
    response.end(file);
  });
};

const server = http.createServer(async (request, response) => {
  if (request.method === "POST" && request.url === "/api/slack") {
    try {
      const body = await readBody(request);
      const { text } = JSON.parse(body || "{}");

      if (!text || typeof text !== "string") {
        sendJson(response, 400, { error: "Missing Slack message text" });
        return;
      }

      const result = await sendSlackMessage(text);

      if (!result.ok) {
        sendJson(response, result.statusCode, { error: result.error });
        return;
      }

      sendJson(response, 200, { ok: true });
    } catch (error) {
      sendJson(response, 500, { error: error.message });
    }

    return;
  }

  if (request.method === "GET") {
    serveStaticFile(request, response);
    return;
  }

  response.writeHead(405);
  response.end("Method not allowed");
});

server.listen(PORT, () => {
  console.log(`PMO tracker running at http://localhost:${PORT}`);
  console.log(SLACK_WEBHOOK_URL ? "Slack webhook configured." : "Set SLACK_WEBHOOK_URL to enable Slack sending.");
});
