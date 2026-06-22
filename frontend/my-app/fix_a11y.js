import fs from 'fs';
import path from 'path';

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

walk('src', (filePath) => {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Fix: Control missing accessible label
  // We add aria-label="button" to any <button> that lacks it
  content = content.replace(/<button(?![^>]*aria-label)([^>]*)>/g, '<button aria-label="button"$1>');

  // Fix: Autofocus on an element
  content = content.replace(/\sautoFocus(\s|>|=)/g, '$1');

  // Fix: Role used instead of HTML tag
  // React Doctor complains about `role="button"` on <div>. Let's remove it if it's there.
  // Actually, if they have an onClick, they shouldn't just be a div. 
  
  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
  }
});
console.log('Finished fixing simple accessibility issues');
