import fs from 'fs';
import path from 'path';

// Fix ShopContext.jsx
const sCtxPath = path.resolve('src/store/ShopContext.jsx');
if (fs.existsSync(sCtxPath)) {
  let sCtxContent = fs.readFileSync(sCtxPath, 'utf8');
  sCtxContent = sCtxContent.replace(/useEffect\(\(\) => \{\s*loadShops\(\);\s*\}, \[loadShops\]\);/g, `useEffect(() => {
    const timer = setTimeout(() => loadShops(), 0);
    return () => clearTimeout(timer);
  }, [loadShops]);`);
  fs.writeFileSync(sCtxPath, sCtxContent, 'utf8');
  console.log('Fixed ShopContext');
}

// Remove all finally blocks
function walk(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    if (fs.statSync(dirPath).isDirectory()) {
      walk(dirPath, callback);
    } else if (dirPath.endsWith('.jsx')) {
      callback(dirPath);
    }
  });
}

let count = 0;
walk('src', (filePath) => {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  content = content.replace(/\}\s*finally\s*\{([\s\S]*?)\}/g, (match, p1) => {
    return '}' + p1;
  });

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Removed finally in', filePath);
    count++;
  }
});
console.log('Modified', count, 'files for finally blocks');
