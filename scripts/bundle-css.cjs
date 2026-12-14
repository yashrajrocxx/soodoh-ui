const fs = require('fs');
const path = require('path');
const { compile } = require('tailwindcss');

function collectSourceFiles(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectSourceFiles(fullPath, results);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

function extractCandidates(files) {
  const candidates = new Set();
  const tokenRegex = /[A-Za-z0-9_!@.\-\/[\]():#%]+/g;
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    let match;
    while ((match = tokenRegex.exec(text)) !== null) {
      candidates.add(match[0]);
    }
  }
  return Array.from(candidates);
}

async function main() {
  const rootDir = path.resolve(__dirname, '..');
  const distDir = path.join(rootDir, 'dist');
  const rawStylesPath = path.join(rootDir, 'src/css/styles.css');
  const rawStyles = fs.readFileSync(rawStylesPath, 'utf8');

  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }

  // Export uncompiled token/utility stylesheet for consumer apps running their own Tailwind pipeline.
  fs.writeFileSync(path.join(distDir, 'tokens.css'), rawStyles, 'utf8');

  // Compile standalone stylesheet containing all Soodoh tokens + Tailwind utilities used in src/lib.
  const files = collectSourceFiles(path.join(rootDir, 'src/lib'));
  const candidates = extractCandidates(files);

  const { build } = await compile(rawStyles, {
    loadStylesheet: async (id, base) => {
      const resolved =
        id === 'tailwindcss'
          ? require.resolve('tailwindcss/index.css')
          : require.resolve(id, { paths: [base || rootDir] });
      return {
        content: fs.readFileSync(resolved, 'utf8'),
        base: path.dirname(resolved),
      };
    },
  });

  const compiledCss = build(candidates);
  fs.writeFileSync(path.join(distDir, 'styles.css'), compiledCss, 'utf8');
  console.log(
    `dist/styles.css (${(Buffer.byteLength(compiledCss) / 1024).toFixed(1)} kB) and dist/tokens.css ready.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
