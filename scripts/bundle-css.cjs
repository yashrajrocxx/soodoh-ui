const fs = require("fs");
const path = require("path");

const distDir = path.resolve(__dirname, "../dist");
if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
}

let styles = fs.readFileSync(path.resolve(__dirname, "../src/css/styles.css"), "utf8");
const comps = fs.readFileSync(path.resolve(__dirname, "../src/css/components.css"), "utf8");

styles = styles.replace('@import "./components.css";', `/* --- Component Styles --- */\n${comps}`);

fs.writeFileSync(path.resolve(distDir, "styles.css"), styles, "utf8");
fs.writeFileSync(path.resolve(distDir, "components.css"), comps, "utf8");
console.log("dist/styles.css and dist/components.css generated successfully.");
