/* node couples/build.cjs [путь.html] — автономная сборка без сторонних пакетов */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const out = path.resolve(process.argv[2] || path.join(__dirname,'../dist/dvoe.html'));
const file = p => path.resolve(__dirname,p);
const read = p => fs.readFileSync(file(p),'utf8');

function embed(p) {
  const mime = {webp:'image/webp',woff2:'font/woff2',png:'image/png'}[path.extname(p).slice(1)];
  assert(mime && file(p).startsWith(file('../site')+path.sep), 'Неизвестный ресурс '+p);
  return `data:${mime};base64,${fs.readFileSync(file(p)).toString('base64')}`;
}
function sheet(p) {
  const css = read(p).replace(/url\((\.\.\/[^)]+)\)/g,(_,src)=>`url(${embed(path.join(path.dirname(p),src))})`);
  return `<style>\n${css}\n</style>`;
}
// Встраиваем один экземпляр каждого рисунка. Картинки на разных экранах используют общий словарь.
const pictures = {};
for(const folder of ['types','emotes','q']) {
  for(const name of fs.readdirSync(file('../site/img/'+folder)).sort()) {
    if(!name.endsWith('.webp'))continue;
    if(folder==='types' && !name.endsWith('-520.webp') && !['ile-1040.webp','sei-1040.webp'].includes(name))continue;
    if(folder==='q' && name.startsWith('x-'))continue;
    const id=folder+'/'+path.basename(name,'.webp');
    pictures[id]=embed('../site/img/'+id+'.webp');
  }
}
const html = read('index.html')
  .replace('<link rel="icon" type="image/png" href="../site/img/logo/mark-64.png">',()=>`<link rel="icon" href="${embed('../site/img/logo/mark-64.png')}">`)
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,p)=>sheet(p))
  .replace('</head>',()=>`<style>/* ${read('../site/fonts/OFL.txt')} */</style>\n</head>`)
  .replace('id="pictures">{}</script>',()=>`id="pictures">${JSON.stringify(pictures)}</script>`)
  .replace(/<script src="([^"]+)"><\/script>/g,(_,p)=>{
    const code = read(p);
    assert(!/<\/script\b/i.test(code));
    return '<script>\n'+code+'\n</script>';
  });
assert(!/<script src=|<link rel="stylesheet"|url\(\.\./.test(html));
assert.notEqual(out,file('index.html'));
assert(!out.startsWith(file('../site')+path.sep),'Не записывай демо в исходный сайт');
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,html);
console.log('Готово',path.basename(out),fs.statSync(out).size,'байт');
