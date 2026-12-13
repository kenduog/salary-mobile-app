/**
 * Deploy bản web (dist/) lên Appwrite Sites "thu-chi" → https://thuchi-kd.appwrite.network
 * Cần Appwrite CLI đã đăng nhập (appwrite login). Chạy: npm run web:deploy
 */
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const configSrc = path.join(root, "..", "server", "appwrite.config.json");
const configTmp = path.join(root, "appwrite.config.json");

fs.copyFileSync(configSrc, configTmp);
try {
  execSync("appwrite sites create-deployment --site-id thu-chi --code dist --output-directory ./ --activate true", {
    cwd: root,
    stdio: "inherit"
  });
  console.log("\nĐã tải lên. Sau khoảng 1 phút mở: https://thuchi-kd.appwrite.network");
} finally {
  fs.rmSync(configTmp, { force: true });
}
