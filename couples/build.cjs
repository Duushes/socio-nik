/* node couples/build.cjs [путь.html] — автономная сборка без сторонних пакетов */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const out = path.resolve(process.argv[2] || path.join(__dirname,'../dist/dvoe.html'));
const file = p => path.resolve(__dirname,p);
const read = p => fs.readFileSync(file(p),'utf8');
const css = read('styles.css').replace(/url\(((?:assets|fonts)\/[^)]+)\)/g,(_,p)=>{
  assert.match(p,/^(assets|fonts)\/[\w.-]+\.(woff2|webp)$/);
  const mime = p.endsWith('.webp')?'image/webp':'font/woff2';
  return `url(data:${mime};base64,${fs.readFileSync(file(p)).toString('base64')})`;
});
const ofl = ['onest','playfair','bad-script'].map(f=>read('fonts/OFL-'+f+'.txt')).join('\n');
const html = read('index.html')
  .replace('<link rel="stylesheet" href="styles.css">',()=>`<style>${css}\n/* ${ofl} */</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g,(_,p)=>{
    const code = read(p);
    assert(!/<\/script\b/i.test(code));
    return '<script>\n'+code+'\n</script>';
  });
assert(!html.includes('<script src='));
assert(!html.includes('href="styles.css"'));
assert(!html.includes('url(assets/'));
assert.notEqual(out,file('index.html'));
assert(!out.startsWith(file('../site')+path.sep),'Не записывай демо в исходный сайт');
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,html);
console.log('Готово',path.basename(out),fs.statSync(out).size,'байт');
