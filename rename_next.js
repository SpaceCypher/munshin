const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const outDir = path.join(__dirname, 'out');
const oldNextDir = path.join(outDir, '_next');
const newNextDir = path.join(outDir, 'next');

if (fs.existsSync(oldNextDir)) {
  fs.renameSync(oldNextDir, newNextDir);
}

function extractInlineScripts(htmlPath, content) {
  const basePath = path.dirname(htmlPath);
  
  // Find all <script>...</script> tags without a src attribute
  const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  
  const newContent = content.replace(scriptRegex, (match, attributes, scriptContent) => {
    // If it has a src attribute, leave it alone
    if (attributes.toLowerCase().includes('src=')) {
      return match;
    }
    
    // If there's no actual content, ignore
    if (scriptContent.trim() === '') {
      return match;
    }
    
    // Extract inline script to a separate file
    const hash = crypto.createHash('md5').update(scriptContent).digest('hex').substring(0, 8);
    const scriptName = `inline-${path.basename(htmlPath, '.html')}-${hash}.js`;
    const scriptPath = path.join(basePath, scriptName);
    
    fs.writeFileSync(scriptPath, scriptContent, 'utf8');
    
    // Retain original attributes (like id) but add src
    return `<script${attributes} src="./${scriptName}"></script>`;
  });
  
  return newContent;
}

function replaceInFiles(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      replaceInFiles(fullPath);
    } else if (fullPath.endsWith('.html') || fullPath.endsWith('.js') || fullPath.endsWith('.css')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let changed = false;
      
      // Replace /_next/ with /next/
      if (content.includes('/_next/')) {
        content = content.replace(/\/_next\//g, '/next/');
        changed = true;
      }
      // Replace "_next" with "next" where it might be a relative path or asset prefix
      if (content.includes('"_next"')) {
        content = content.replace(/"_next"/g, '"next"');
        changed = true;
      }
      // Also handle escaped version in JS strings
      if (content.includes('\\/_next\\/')) {
        content = content.replace(/\\\/_next\\\//g, '\\/next\\/');
        changed = true;
      }

      if (fullPath.endsWith('.html')) {
        const afterExtraction = extractInlineScripts(fullPath, content);
        if (afterExtraction !== content) {
          content = afterExtraction;
          changed = true;
        }
      }

      if (changed) {
        fs.writeFileSync(fullPath, content, 'utf8');
      }
    }
  }
}

if (fs.existsSync(outDir)) {
  replaceInFiles(outDir);
  console.log('Successfully renamed _next to next, updated references, and extracted inline scripts.');
} else {
  console.log('No /out directory found.');
}
