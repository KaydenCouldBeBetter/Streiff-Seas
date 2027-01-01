// A fake SMTP server on 127.0.0.1, so the harness can read the sign-in code PocketBase mails.
// Plain SMTP only, any AUTH accepted. Same idea as test/harness/smtp.ts (which imports vitest).

import { createServer } from "node:net";

function address(line) {
  return /<([^>]*)>/.exec(line)?.[1] ?? "";
}

function serve(socket, mails) {
  let from = "";
  let to = [];
  let data;
  let buffered = "";
  const reply = (line) => socket.write(`${line}\r\n`);

  reply("220 fake-smtp ready");
  socket.setEncoding("utf8");
  socket.on("data", (chunk) => {
    buffered += chunk;
    let end;
    while ((end = buffered.indexOf("\r\n")) !== -1) {
      const line = buffered.slice(0, end);
      buffered = buffered.slice(end + 2);
      if (data !== undefined) {
        if (line === ".") {
          mails.push({ from, to, raw: data.join("\r\n"), at: Date.now() });
          data = undefined;
          from = "";
          to = [];
          reply("250 queued");
        } else {
          data.push(line.startsWith("..") ? line.slice(1) : line);
        }
        continue;
      }
      const verb = line.slice(0, 4).toUpperCase();
      if (verb === "EHLO") {
        reply("250-fake-smtp");
        reply("250 AUTH PLAIN LOGIN");
      } else if (verb === "HELO") reply("250 fake-smtp");
      else if (verb === "AUTH") reply("235 accepted");
      else if (verb === "MAIL") {
        from = address(line);
        reply("250 ok");
      } else if (verb === "RCPT") {
        to.push(address(line));
        reply("250 ok");
      } else if (verb === "DATA") {
        data = [];
        reply("354 go ahead");
      } else if (verb === "QUIT") {
        reply("221 bye");
        socket.end();
      } else reply("250 ok");
    }
  });
  socket.on("error", () => socket.destroy());
}

export async function startFakeSmtp() {
  const mails = [];
  const sockets = new Set();
  const server = createServer((socket) => {
    sockets.add(socket);
    socket.on("close", () => sockets.delete(socket));
    serve(socket, mails);
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const { port } = server.address();
  return {
    host: "127.0.0.1",
    port,
    mails,
    stop: () =>
      new Promise((resolve) => {
        for (const socket of sockets) socket.destroy();
        server.close(() => resolve());
      }),
  };
}

/** The message body with quoted-printable escapes undone, for searching. */
export function decodedText(mail) {
  const body = mail.raw.slice(mail.raw.indexOf("\r\n\r\n") + 4);
  const quotedPrintable = body
    .replace(/=\r\n/g, "")
    .replace(/=([0-9A-F]{2})/g, (_m, hex) => String.fromCharCode(parseInt(hex, 16)));
  const base64 = body
    .split("\r\n")
    .filter((line) => /^[A-Za-z0-9+/]{16,}={0,2}$/.test(line))
    .map((line) => Buffer.from(line, "base64").toString("utf8"))
    .join("\n");
  return `${quotedPrintable}\n${base64}`;
}
