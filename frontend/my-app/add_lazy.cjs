const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else if (file.endsWith('.jsx')) {
            results.push(file);
        }
    });
    return results;
}

walk('src').forEach(f => {
    let c = fs.readFileSync(f, 'utf8');
    // regex matches <img NOT followed by loading="lazy" somewhere before the closing >
    // Because JSX can have <img ... />, we handle it carefully.
    let newC = c.replace(/<img(?!([^>]*?)loading=(?:'|")lazy(?:'|"))([^>]*)>/gi, '<img loading="lazy"$2>');
    if (c !== newC) {
        fs.writeFileSync(f, newC);
        console.log('Updated ' + f);
    }
});
