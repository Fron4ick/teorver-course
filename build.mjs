import { readFileSync, writeFileSync, existsSync } from "node:fs";
const read = (file) => readFileSync("src/" + file, "utf8");
const html = read("shell.html").replace(/@@([a-z0-9.-]+)@@/g, (_, file) =>
  read(file),
);
const books = JSON.parse(read("books.json"));
const pad = (n) => String(n).padStart(2, "0");
let count = 0;
books.forEach((book, i) =>
  book.slides.forEach((_, j) => {
    const file = "public/pics/" + pad(i + 1) + pad(j + 1) + ".webp";
    if (!existsSync(file)) throw Error("Missing slide " + file);
    count++;
  }),
);
if (books.length !== 16 || count !== 467) throw Error("Incomplete library");
const preact = readFileSync("node_modules/preact/dist/preact.umd.js", "utf8");
const license = readFileSync("node_modules/preact/LICENSE", "utf8");
const search =
  "<!--" +
  license +
  "--><script>" +
  preact +
  "\n" +
  read("lookup.js") +
  "\n</script>";
import { createHash } from "node:crypto";
const output = html
  .replace("</head>", () => "<style>" + read("tutor.css") + "</style></head>")
  .replace(
    "</head>",
    '<link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon-192.png"><meta name="theme-color" content="#101121"></head>',
  )
  .replace(
    "</body>",
    () =>
      search +
      "<script>" +
      read("pwa.js") +
      "\n;" +
      read("tutor.js") +
      "</script></body>",
  );
const worker = read("worker.js");
const revision = createHash("sha256")
  .update(output)
  .update(worker)
  .update(readFileSync("public/manifest.webmanifest"))
  .digest("hex")
  .slice(0, 16);
writeFileSync("public/index.html", output);
writeFileSync("public/sw.js", worker.replace("REVISION", revision));
console.log("Built course with " + count + " slides");
