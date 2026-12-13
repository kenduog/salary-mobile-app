/**
 * Sau `expo export --platform web`, font icon nằm trong dist/assets/node_modules/...
 * Nhiều công cụ deploy (Appwrite CLI, một số host) bỏ qua thư mục tên "node_modules",
 * khiến icon hiện thành ô vuông. Script đổi tên thành dist/assets/vendor và sửa đường dẫn trong bundle.
 */
const fs = require("fs");
const path = require("path");

const dist = path.join(__dirname, "..", "dist");
const from = path.join(dist, "assets", "node_modules");
const to = path.join(dist, "assets", "vendor");

if (!fs.existsSync(from)) {
  console.log("fix-web-assets: không có assets/node_modules, bỏ qua");
  process.exit(0);
}

fs.rmSync(to, { recursive: true, force: true });
fs.renameSync(from, to);

let patched = 0;
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (/\.(js|html|json|css)$/.test(entry.name)) {
      const text = fs.readFileSync(full, "utf8");
      if (text.includes("/assets/node_modules/")) {
        fs.writeFileSync(full, text.split("/assets/node_modules/").join("/assets/vendor/"));
        patched += 1;
      }
    }
  }
}
walk(dist);
console.log(`fix-web-assets: đã đổi assets/node_modules -> assets/vendor (${patched} file được sửa)`);
