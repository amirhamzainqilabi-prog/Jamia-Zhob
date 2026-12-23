const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safe = u => /^(https:\/\/|[\w\-./]+$)/.test(u || "") ? esc(u) : "#";
const digits = s => String(s).replace(/[۰-۹٠-٩]/g, d => d.charCodeAt(0) & 15).trim().toLowerCase();

function parseCSV(text) {
  const rows = []; let row = [], cell = "", q = false;
  text = text.replace(/^\uFEFF/, "").replace(/\r/g, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i+1] === '"') { cell += c; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const head = (rows.shift() || []).map(h => h.trim());
  return rows.filter(r => r.some(v => v.trim())).map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] || "").trim()])));
}

const cache = {};
async function load(name) {
  if (!cache[name]) {
    const res = await fetch(CONFIG.sheets[name] || `data/${name}.csv`, {cache: "no-store"});
    if (!res.ok) throw new Error(res.status);
    cache[name] = parseCSV(await res.text());
  }
  return cache[name];
}

const skyline = `<svg class="skyline" viewBox="0 0 1100 180" preserveAspectRatio="none" aria-hidden="true"><path d="M0 180V130H90V90h20V40l10-20 10 20v50h20v40h170V95h150V80C450 40 500 30 545 10l5-10 5 10c45 20 95 30 95 70v15h150v35h170V90h20V40l10-20 10 20v50h20v40h90v50z"/></svg>`;
const slides = [
  ["علم حاصل کرنا ہر مسلمان پر فرض ہے", "قرآن و سنت کی تعلیم اور کردار سازی کا ادارہ"],
  ["تعلیم کے ساتھ تربیت", "حفظ، ناظرہ، تجوید اور درسِ نظامی"]
];
let slide = 0;

const articleCard = (a, i) => `<article class="card"><h3>${esc(a.title)}</h3><small>${esc(a.author)}، ${esc(a.date)}</small><p>${esc(a.body.slice(0, 110))}…</p><a class="btn line" href="#article/${i}">مکمل پڑھیں</a></article>`;
const bookCard = b => `<div class="card"><h3>${esc(b.title)}</h3><small>${esc(b.author)}، ${esc(b.category)}</small><a class="btn" href="${safe(b.url)}" target="_blank" rel="noopener">کتاب کھولیں</a></div>`;
const videoCard = v => {
  const id = (v.url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/) || [])[1];
  return `<div class="card">${id ? `<iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${esc(v.title)}" loading="lazy" allowfullscreen></iframe>` : ""}<h3>${esc(v.title)}</h3><small>${esc(v.category)}</small></div>`;
};

async function listPage(name, title, card) {
  const data = await load(name);
  const cats = [...new Set(data.map(d => d.category).filter(Boolean))];
  return {
    html: `<section><h2>${title}</h2>${cats.length ? `<p><select id="cat"><option value="">تمام زمرے</option>${cats.map(c => `<option>${esc(c)}</option>`).join("")}</select></p>` : ""}<div class="grid" id="list">${data.map(card).join("") || "ابھی کوئی مواد شامل نہیں۔"}</div></section>`,
    after: () => $("#cat") && ($("#cat").onchange = e => $("#list").innerHTML = data.filter(d => !e.target.value || d.category === e.target.value).map(card).join(""))
  };
}

const search = `<form id="find"><input id="roll" placeholder="رول نمبر لکھیں" aria-label="رول نمبر" required><button class="btn">نتیجہ دیکھیں</button></form><div id="out" aria-live="polite"></div>`;
function bindSearch() {
  $("#find").onsubmit = async e => {
    e.preventDefault();
    const out = $("#out");
    out.textContent = "تلاش جاری ہے…";
    try {
      const found = (await load("results")).filter(r => digits(r.roll) === digits($("#roll").value));
      const names = {roll: "رول نمبر", name: "نام", father: "ولدیت", class: "درجہ", exam: "امتحان"};
      out.innerHTML = found.map(r => `<div class="table"><table>${Object.entries(r).map(([k, v]) => `<tr><th>${esc(names[k] || k)}</th><td>${esc(v)}</td></tr>`).join("")}</table></div>`).join("") + (found.length ? `<button class="btn noprint" onclick="print()">پرنٹ کریں</button>` : "اس رول نمبر کا نتیجہ نہیں ملا۔");
    } catch { out.textContent = "نتائج لوڈ نہیں ہو سکے۔ دوبارہ کوشش کریں۔"; }
  };
}

const pages = {
  async home() {
    const arts = await load("articles").catch(() => []);
    const s = slides[slide];
    return {
      html: `<div class="hero">${skyline}<button class="arrow prev" aria-label="پچھلا">›</button><button class="arrow next" aria-label="اگلا">‹</button><h1 id="h">${s[0]}</h1><p id="sub">${s[1]}</p><a class="btn" href="#articles">مزید دیکھیں</a></div>
<section class="about"><div><h2>ہمارا تعارف</h2><p>جامعہ حبیبیہ اسلامک ایجوکیشنل انسٹی ٹیوٹ ژوب ایک دینی تعلیمی ادارہ ہے، جہاں طلبہ کو قرآن، حدیث، فقہ اور عربی کی تعلیم کے ساتھ اخلاقی تربیت دی جاتی ہے۔</p><a class="btn line" href="#videos">بیانات سنیں</a></div><div class="pic">${skyline.replace('class="skyline"', "")}</div></section>
<section><h2>تازہ کالم اور مضامین</h2><div class="grid">${arts.map(articleCard).slice(-3).reverse().join("")}</div></section>
<section><h2>فوری روابط</h2><a class="btn" href="#books">کتب خانہ</a> <a class="btn" href="#videos">ویڈیو بیانات</a> <a class="btn" href="#results">نتائج</a> <a class="btn" href="#portal">لاگ اِن</a></section>`,
      after() {
        if (CONFIG.heroImage) { $(".hero").style.backgroundImage = `url("${CONFIG.heroImage}")`; $(".hero .skyline").remove(); }
        const move = n => { slide = (slide + n + slides.length) % slides.length; $("#h").textContent = slides[slide][0]; $("#sub").textContent = slides[slide][1]; };
        $(".prev").onclick = () => move(-1); $(".next").onclick = () => move(1);
      }
    };
  },
  async articles() {
    const data = await load("articles");
    return {html: `<section><h2>روزانہ کالم اور مضامین</h2><div class="grid">${data.map(articleCard).reverse().join("")}</div></section>`};
  },
  async article(i) {
    const a = (await load("articles"))[i];
    return {html: a ? `<section><h2>${esc(a.title)}</h2><p>${esc(a.author)}، ${esc(a.date)}</p><div class="text">${esc(a.body)}</div><a class="btn line" href="#articles">واپس</a></section>` : `<section>مضمون نہیں ملا۔</section>`};
  },
  books: () => listPage("books", "کتب خانہ", bookCard),
  videos: () => listPage("videos", "ویڈیو بیانات", videoCard),
  results: async () => ({html: `<section><h2>نتائج</h2>${search}</section>`, after: bindSearch}),
  async portal(role) {
    const tabs = `<p><a class="btn" href="#portal/admin">ناظم</a> <a class="btn" href="#portal/teacher">استاد</a> <a class="btn" href="#portal/student">طالب علم</a></p>`;
    const staff = (title, url, note) => `<h3>${title}</h3><p>${note}</p>${url ? `<a class="btn" href="${safe(url)}" target="_blank" rel="noopener">Google اکاؤنٹ سے کھولیں</a>` : "<p>لنک ابھی config.js میں شامل نہیں کیا گیا۔</p>"}`;
    const views = {
      admin: staff("ناظم ڈیش بورڈ", CONFIG.adminSheetUrl, "نتائج، مضامین، کتب اور ویڈیوز شیٹ میں شامل یا تبدیل کریں۔"),
      teacher: staff("استاد ڈیش بورڈ", CONFIG.teacherSheetUrl, "نمبرات اور حاضری درج کریں۔"),
      student: `<h3>طالب علم ڈیش بورڈ</h3>${search}<p><a class="btn line" href="#books">کتابیں</a></p>`
    };
    return {html: `<section><h2>لاگ اِن پورٹل</h2>${tabs}${views[role] || "<p>اپنا کردار منتخب کریں۔</p>"}</section>`, after: () => role === "student" && bindSearch()};
  }
};

let turn = 0;
async function route() {
  const [name, arg] = (location.hash.slice(1) || "home").split("/");
  const mine = ++turn;
  $("nav").classList.remove("open");
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("on", a.hash === "#" + name));
  $("#app").innerHTML = "<section>لوڈ ہو رہا ہے…</section>";
  try {
    const page = await (Object.hasOwn(pages, name) ? pages[name] : pages.home)(arg);
    if (mine !== turn) return;
    $("#app").innerHTML = page.html;
    page.after && page.after();
  } catch {
    if (mine === turn) $("#app").innerHTML = "<section>مواد لوڈ نہیں ہو سکا۔ انٹرنیٹ اور شیٹ کا لنک چیک کریں۔</section>";
  }
  scrollTo(0, 0);
}

$("#menu").onclick = e => e.currentTarget.setAttribute("aria-expanded", $("nav").classList.toggle("open"));
$("#contact").innerHTML = `<span dir="ltr">${esc(CONFIG.phone)}</span><a href="mailto:${esc(CONFIG.gmail)}">${esc(CONFIG.gmail)}</a>`;
$("#social").innerHTML = Object.entries({facebook: "فیس بک", youtube: "یوٹیوب", whatsapp: "واٹس ایپ"}).filter(([k]) => CONFIG.social[k]).map(([k, n]) => `<a href="${safe(CONFIG.social[k])}">${n}</a>`).join("");
$("#foot").textContent = CONFIG.address;
addEventListener("hashchange", route);
route();
