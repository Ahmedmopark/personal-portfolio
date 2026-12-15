const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DIST_DIR = path.join(__dirname, 'dist');
const PUBLIC_DIR = path.join(__dirname, 'public');

function cleanDirSync(dirPath) {
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
  }
}

function copyDirSync(src, dest, excludeFiles = []) {
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (excludeFiles.includes(entry.name)) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath, excludeFiles);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function minifyCSS(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{\}:;,])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

// Safe JS minifier: strips block/line comments outside strings & trims blank lines without collapsing ASI-sensitive newlines
function minifyJS(js) {
  let out = '';
  let i = 0;
  const n = js.length;
  while (i < n) {
    const ch = js[i];
    const next = js[i + 1];
    // Strings and template literals
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      out += ch;
      i++;
      while (i < n) {
        if (js[i] === '\\') {
          out += js[i] + (js[i + 1] || '');
          i += 2;
          continue;
        }
        out += js[i];
        if (js[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    // Line comment
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < n && js[i] !== '\n') i++;
      continue;
    }
    // Block comment
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < n && !(js[i] === '*' && js[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    out += ch;
    i++;
  }
  return out
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .join('\n');
}

function minifyHTML(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function parseAttributes(attrStr) {
  const attrs = {};
  const regex = /([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
  let match;
  while ((match = regex.exec(attrStr)) !== null) {
    attrs[match[1]] = match[2] ?? match[3] ?? match[4] ?? '';
  }
  return attrs;
}

function inlineIconsInHtml(htmlContent, fileName) {
  const iconRegex = /<i\s+([^>]*?data-lucide=["']([^"']+)["']?[^>]*?)(?:\/>|><\/i>)/gi;
  let matchCount = 0;

  const inlined = htmlContent.replace(iconRegex, (match, fullAttrStr, iconName) => {
    const attributes = parseAttributes(fullAttrStr);
    const cleanIconName = iconName.trim();
    const svgPath = path.join(__dirname, 'node_modules', 'lucide-static', 'icons', `${cleanIconName}.svg`);

    if (!fs.existsSync(svgPath)) {
      console.warn(`  [Warning] Icon "${cleanIconName}" not found at ${svgPath} in ${fileName}`);
      return match;
    }

    const svgContent = fs.readFileSync(svgPath, 'utf8');
    const svgStartRegex = /<svg([^>]*?)>/i;
    const svgStartMatch = svgContent.match(svgStartRegex);
    if (!svgStartMatch) return match;

    const svgAttributes = parseAttributes(svgStartMatch[1]);
    const mergedClass = `${svgAttributes.class || ''} ${attributes.class || ''}`.replace(/\s+/g, ' ').trim();
    const mergedAttributes = { ...svgAttributes, ...attributes, class: mergedClass };
    mergedAttributes['aria-hidden'] = 'true';

    const attrString = Object.entries(mergedAttributes)
      .map(([key, val]) => `${key}="${val}"`)
      .join(' ');

    matchCount++;
    return svgContent.replace(svgStartRegex, `<svg ${attrString}>`);
  });

  return { content: inlined, count: matchCount };
}

function build() {
  console.log('=== Starting Optimized Build Process ===');

  console.log('1. Compiling and minifying Tailwind CSS...');
  execSync('npm run build:tailwind', { stdio: 'inherit' });

  console.log('2. Minifying custom style.css & script.js...');
  const styleCss = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'style.min.css'), minifyCSS(styleCss), 'utf8');

  const scriptJs = fs.readFileSync(path.join(__dirname, 'script.js'), 'utf8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'script.min.js'), minifyJS(scriptJs), 'utf8');

  console.log('3. Preparing dist/ directory...');
  cleanDirSync(DIST_DIR);
  fs.mkdirSync(DIST_DIR, { recursive: true });

  console.log('4. Copying assets to dist/public/...');
  copyDirSync(PUBLIC_DIR, path.join(DIST_DIR, 'public'), ['lucide.min.js']);

  console.log('5. Copying root config and favicon files to dist/...');
  const filesToCopy = ['favicon.ico', 'favicon-16x16.png', 'favicon-32x32.png', 'favicon.png', '_headers', '_redirects'];
  for (const file of filesToCopy) {
    const srcPath = path.join(__dirname, file);
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, path.join(DIST_DIR, file));
    }
  }

  console.log('6. Processing HTML files (inlining Lucide SVGs & minifying)...');
  const htmlFiles = fs.readdirSync(__dirname).filter(file => file.endsWith('.html'));
  let totalInlinedIcons = 0;

  for (const htmlFile of htmlFiles) {
    const filePath = path.join(__dirname, htmlFile);
    let content = fs.readFileSync(filePath, 'utf8');
    const inlineResult = inlineIconsInHtml(content, htmlFile);
    content = minifyHTML(inlineResult.content);
    totalInlinedIcons += inlineResult.count;
    fs.writeFileSync(path.join(DIST_DIR, htmlFile), content, 'utf8');
    console.log(`  Processed ${htmlFile}: inlined ${inlineResult.count} icons.`);
  }

  console.log(`\n=== Build Completed! (${htmlFiles.length} pages, ${totalInlinedIcons} icons inlined) ===`);
}

build();
