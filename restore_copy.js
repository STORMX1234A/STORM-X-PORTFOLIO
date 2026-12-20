// One-off normalization: restore every data-en/fr/es string and inner HTML verbatim from the original commit (20e7b70).
const fs = require('fs');
const orig = fs.readFileSync('/tmp/true_orig.html', 'utf8');
const cur = fs.readFileSync('index.html', 'utf8');

function tagRe() {
  return /<([a-z0-9]+)\b([^>]*\bdata-en="[^"]*"[^>]*)>([\s\S]*?)<\/\1>/gi;
}
function attrOf(tag, k) {
  const m = new RegExp('\\bdata-' + k + '="([^"]*)"').exec(tag);
  return m ? m[1] : '';
}
const origEls = [];
let m;
const re1 = tagRe();
while ((m = re1.exec(orig))) {
  origEls.push({ tag: m[0], name: m[1], attrs: m[2], inner: m[3], en: attrOf(m[0], 'en'), fr: attrOf(m[0], 'fr'), es: attrOf(m[0], 'es'), raw: m[0] });
}
const byEn = new Map(origEls.map(e => [e.en, e]));

// paraphrased current EN -> original EN
const map = new Map([
  ['I build WhatsApp bots, AI tools, and web platforms — focused on solving real problems where people spend their time. A young builder with a big vision, learning fast and building every day. Perfect in effort, unstoppable in the heart.',
   'I build WhatsApp bots, AI tools, and web platforms — focused on solving real problems where people actually spend their time. A young builder with a big vision, learning fast and building every single day. Perfect in effort, unstoppable in heart.'],
  ['My real name is Febras, but I love being called STORM X. I am from Uganda. I started coding on September 28, 2026. I never studied coding and I don\'t have a degree. I am self-taught. I don\'t have a computer or expensive devices. I just had a dream — if I try and try, I will succeed. I am young, but my mind is sharp, my work is real, and my future is bright. I am becoming perfect, step by step, every day.',
   'My real name is Febras, but I love being called STORM X. I am from Uganda. I started coding on September 28th, 2026. I never studied coding and I have no degree. I taught myself. I don\'t have a computer or expensive devices. I just had a dream that if I try and try, I will succeed. I am young, but my mind is sharp, my work is real, and my future is bright. I am becoming perfect, step by step, every single day.'],
  ['I never studied coding. I don\'t have a degree. I don\'t have a computer or expensive devices. I just had a dream — if I try and try, I will succeed. A young boy with a big dream, learning fast and building every day.',
   'No computer, no degree, no formal training. Just a phone, a dream, and relentless trying. I learned JavaScript, Node.js, and Python by building real things people use on WhatsApp.'],
  ['Alok took me in the process. He showed me the way of coding, the way of thinking like a developer, and the way of never giving up. He didn\'t just teach code — he taught me how to see the future. I respect him from the bottom of my heart. If God grants me success, I will always remember him.',
   'Alok took me in the process. He walked with me, guided me, and helped me grow in this journey. He believed in STORM X and helped me become stronger. Real respect, real brotherhood. This is a new chapter — stronger, wiser, bigger dreams.'],
  ['For the guidance, the patience, and for believing in a young self-taught developer when nobody else did. Not a sponsor — a mentor. Not a boss — a brother. This is bigger than code.',
   'For the guidance, the patience, and for taking me in the process when I was still growing. Your support keeps NOVA LABS moving forward.'],
  ['An AI assistant built to learn, answer, and help — intelligent, sober, and friendly. Still early, but built with real care for real people. It is my second major project and a step toward my AI dream.',
   'An intelligent AI assistant that helps new developers grow and discover their better talents. Built by NOVA LABS — dark, smart, and powerful.'],
  ['A multi-device WhatsApp userbot designed for automation, moderation, and problem solving. Currently running on multiple servers, handling real users every day.',
   'An advanced automation bot to control and keep WhatsApp groups safe. Protects from bugs, spam, and unwanted links.'],
  ['I design and deploy fast, secure, and professional websites for businesses, creators, and personal brands. 24/7 online with SSL, clean design, and smooth performance.',
   'Deploy small websites to run 24/7 without stopping. Pairing sites or any type of website apart from bots that need a lot of RAM.'],
  ['I keep building every day. Some projects wait for the right moment — others are almost ready to launch. Keep watching this space.',
   'I am building every day. New ideas are being tested and will be released soon.'],
  ['A trained self-taught developer on many tools. Building and learning with whatever works best — and here is my current stack.',
   'JavaScript is my main language. Node.js for bots, Python for AI, HTML for the web, and modern hosting to keep everything online 24/7.']
]);

let changed = 0;
const out = cur.replace(tagRe(), (full, name, attrs, inner) => {
  const en = attrOf(full, 'en');
  const targetEn = map.get(en) || en;
  const o = byEn.get(targetEn);
  if (!o) return full; // new UI button label reusing existing words (handled separately)

  // preserve the current opening tag's non-data-* attributes (class/id) but restore verbatim data-en/fr/es and inner HTML
  let newAttrs = attrs
    .replace(/\bdata-en="[^"]*"/, 'data-en="' + o.en + '"')
    .replace(/\bdata-fr="[^"]*"/, 'data-fr="' + o.fr + '"')
    .replace(/\bdata-es="[^"]*"/, 'data-es="' + o.es + '"');
  const rebuilt = '<' + name + newAttrs + '>' + o.inner + '</' + name + '>';
  if (rebuilt !== full) changed++;
  return rebuilt;
});

fs.writeFileSync('index.html', out);
console.log('changed elements:', changed);
