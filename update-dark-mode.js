const fs = require('node:fs');
const path = require('node:path');

const dirs = [
  'frontend/my-app/src/pages/public',
  'frontend/my-app/src/components/public',
  'frontend/my-app/src/layouts/components',
  'frontend/my-app/src/layouts'
];

const mappings = {
  'bg-white': 'dark:bg-surface-900',
  'bg-gray-50': 'dark:bg-surface-800',
  'bg-gray-100': 'dark:bg-surface-700',
  'text-gray-900': 'dark:text-white',
  'text-[#0D1117]': 'dark:text-white',
  'text-gray-800': 'dark:text-surface-100',
  'text-gray-700': 'dark:text-surface-200',
  'text-gray-600': 'dark:text-surface-300',
  'text-gray-500': 'dark:text-surface-400',
  'border-gray-100': 'dark:border-surface-800',
  'border-gray-200': 'dark:border-surface-700',
  'border-gray-300': 'dark:border-surface-600',
  'hover:bg-gray-50': 'dark:hover:bg-surface-800',
  'hover:bg-gray-100': 'dark:hover:bg-surface-700',
  'hover:text-gray-900': 'dark:hover:text-white',
  'hover:text-[#0D1117]': 'dark:hover:text-white',
  'placeholder:text-gray-400': 'dark:placeholder:text-surface-500'
};

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;
  
  for (const [light, dark] of Object.entries(mappings)) {
    // Regex logic:
    // Match the `light` class only if it has a word boundary (or a quote/space boundary).
    // Do not match if the `dark` class is already there.
    // Replace it with `light dark`.
    const escapedLight = light.replaceAll('[', String.raw`\[`).replaceAll(']', String.raw`\]`);
    const regexStr = String.raw`(?<!dark:)(?:^|\s|["'\x60])(${escapedLight})(?=\s|["'\x60]|$)`;
    const regex = new RegExp(regexStr, 'g');
    
    content = content.replace(regex, (match, p1) => {
      // Check if it's already followed by the dark class
      const index = content.indexOf(match);
      const surrounding = content.substr(index, 50);
      if (surrounding.includes(dark)) return match;
      
      return match.replace(p1, `${p1} ${dark}`);
    });
  }
  
  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${filePath}`);
  }
}

function walkDir(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walkDir(fullPath);
    } else if (fullPath.endsWith('.jsx')) {
      processFile(fullPath);
    }
  }
}

dirs.forEach(walkDir);
console.log('Done mapping dark classes.');
