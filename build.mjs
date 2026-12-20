import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const read = file => readFileSync('src/' + file, 'utf8');
const html = read('shell.html').replace(/@@([a-z0-9.-]+)@@/g, (_, file) => read(file));
const books = JSON.parse(read('books.json'));
const pad = n => String(n).padStart(2, '0');
let count = 0;
books.forEach((book, i) => book.slides.forEach((_, j) => {
  const file = 'public/pics/' + pad(i + 1) + pad(j + 1) + '.webp';
  if (!existsSync(file)) throw Error('Missing slide ' + file);
  count++;
}));
if (books.length !== 16 || count !== 467) throw Error('Incomplete library');
writeFileSync('public/index.html', html);
console.log('Built course with ' + count + ' slides');
