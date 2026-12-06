/*
  Toplama Oyunu
  -------------
  Ekranda "2 + 1 = ?" gibi bir işlem ve her sayının altında o kadar nokta çıkar.
  Öğrenci sonucun rakam kartını kameraya gösterir.

  Doğruysa : yumuşak ses + "Aferin!" + yeni soru.
  Yanlışsa : ceza yok. Noktalar tek tek sayılır (ipucu), öğrenci yeniden dener.
  Okunamayan / rakam olmayan kart: "Kartı tekrar göster" (yanlış sayılmaz).

  Her cevap kaydedilir: öğrenci kodu, tarih, düzey, soru, verilen kart,
  doğru/yanlış, süre, ipucu sayısı. Öğrenci adı ve görüntü kaydedilmez.
*/
const $ = (id) => document.getElementById(id);

const DUZEYLER = {
  1: { enFazla: 3 },
  2: { enFazla: 5 },
  3: { enFazla: 10 },
};

const oyun = {
  durum: 'kurulum', // kurulum | soruluyor | bekliyor | ipucu | kutlama | bitti
  ogrenci: '',
  asama: 'uygulama',
  oturumId: '',
  kayitHatasi: false,
  duzey: 1,
  soruSayisi: 10,
  soruNo: 0,
  soru: null,       // { a, b, sonuc }
  oncekiSoru: '',
  soruZamani: 0,
  ipucuSayisi: 0,   // bu soruda verilen ipucu
  ipucuNo: 0,       // devam eden ipucu animasyonunu durdurmak için
  kayitlar: [],
};

/* ---------- Soru üretme ---------- */
function rastgele(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function soruUret() {
  const enFazla = DUZEYLER[oyun.duzey].enFazla;
  let a, b;
  do {
    a = rastgele(1, enFazla - 1);
    b = rastgele(1, enFazla - a);
  } while (`${a}+${b}` === oyun.oncekiSoru); // aynı soru art arda gelmesin
  oyun.oncekiSoru = `${a}+${b}`;
  return { a, b, sonuc: a + b };
}

/* ---------- Ekrana çizme ---------- */
function noktalarHTML(adet, sinif, baslangic) {
  let h = '';
  for (let i = 0; i < adet; i++) h += `<div class="nokta ${sinif}" data-sira="${baslangic + i}"></div>`;
  return `<div class="noktalar" style="--sutun:${Math.max(1, Math.min(5, adet))}">${h}</div>`;
}

function soruyuCiz() {
  const { a, b } = oyun.soru;
  $('islem').innerHTML = `
    <div class="terim"><div class="sayi">${a}</div>${noktalarHTML(a, 'a', 1)}</div>
    <div class="isaret">+</div>
    <div class="terim"><div class="sayi">${b}</div>${noktalarHTML(b, 'b', a + 1)}</div>
    <div class="isaret">=</div>
    <div class="terim cevap" id="cevap"><div class="sayi">?</div><div class="noktalar"></div></div>`;
}

const IKON_KART = `<svg class="ikon" viewBox="0 0 48 48"><rect x="12" y="6" width="24" height="34" rx="4" fill="#fff" stroke="#3b7dd8" stroke-width="3"/><path d="M20 44 l4 -6 l4 6" fill="none" stroke="#3b7dd8" stroke-width="3" stroke-linecap="round"/></svg>`;
const IKON_YILDIZ = `<svg class="ikon" viewBox="0 0 48 48"><path d="M24 5l5.6 12 13 1.4-9.7 8.8 2.7 12.8L24 33.5 12.4 40l2.7-12.8L5.4 18.4l13-1.4z" fill="#f2c14e"/></svg>`;
const IKON_GOZ = `<svg class="ikon" viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#fff" stroke="#e39a3b" stroke-width="3"/><circle cx="24" cy="24" r="6" fill="#e39a3b"/></svg>`;

function mesaj(metin, ikon = '') {
  $('mesaj').innerHTML = `${ikon}<span>${metin}</span>`;
}

function ilerlemeyiCiz() {
  let h = '';
  for (let i = 1; i <= oyun.soruSayisi; i++) {
    const s = i < oyun.soruNo ? 'tamam' : i === oyun.soruNo ? 'simdi' : '';
    h += `<span class="${s}"></span>`;
  }
  $('noktalar').innerHTML = h;
  $('ustBilgi').textContent = `${ogrenciEtiketi(oyun.ogrenci)} oynuyor · Düzey ${oyun.duzey}` + (oyun.asama === 'deneme' ? ' · Deneme' : '');
}

/* ---------- Oyun akışı ---------- */
async function yeniSoru() {
  oyun.soruNo++;
  if (oyun.soruNo > oyun.soruSayisi) return bitir();
  oyun.soru = soruUret();
  oyun.ipucuSayisi = 0;
  ilerlemeyiCiz();
  soruyuCiz();
  mesaj('Cevap kartını göster', IKON_KART);
  oyun.durum = 'bekliyor';
  oyun.soruZamani = Date.now();
  const { a, b } = oyun.soru;
  await konus(`${sayiAdi(a)} artı ${sayiAdi(b)} kaç eder? Cevap kartını göster.`);
}

function kaydet(verilen, dogru) {
  const kayit = {
    oturumId: oyun.oturumId,
    asama: oyun.asama,
    ogrenci: oyun.ogrenci,
    tarih: new Date().toISOString(),
    oyun: 'toplama',
    duzey: oyun.duzey,
    soruNo: oyun.soruNo,
    soru: `${oyun.soru.a}+${oyun.soru.b}`,
    dogruCevap: oyun.soru.sonuc,
    verilenCevap: verilen,
    dogru: dogru ? 1 : 0,
    sureSn: ((Date.now() - oyun.soruZamani) / 1000).toFixed(1),
    ipucuSayisi: oyun.ipucuSayisi,
  };
  oyun.kayitlar.push(kayit);
  // Kalıcı kayıt (IndexedDB). Hata olursa oturum sonunda uyarı gösterilir.
  Veri.ekle('cevaplar', kayit).catch((e) => {
    console.error('Kayıt hatası', e);
    oyun.kayitHatasi = true;
  });
}

/** Kamera bir kart okuduğunda (ya da klavyeden cevap gelince) çağrılır. */
async function cevapGeldi(kart) {
  if (oyun.durum !== 'bekliyor' && oyun.durum !== 'ipucu') return;

  if (!kart || kart.tur !== 'rakam') {
    // Bu oyunun kartı değil: yanlış sayma, sadece tekrar iste
    mesaj('Kartı tekrar göster', IKON_KART);
    konusmayiKes();
    konus('Kartı tekrar göster.');
    return;
  }

  oyun.ipucuNo++; // devam eden ipucu varsa durdur
  konusmayiKes();
  const { a, b, sonuc } = oyun.soru;

  if (kart.deger === sonuc) {
    kaydet(kart.deger, true);
    oyun.durum = 'kutlama';
    const cevap = $('cevap');
    cevap.classList.add('dogru');
    cevap.querySelector('.sayi').textContent = sonuc;
    // Sonucun altında iki grubun noktaları bir arada (mavi + turuncu)
    cevap.querySelector('.noktalar').style.setProperty('--sutun', Math.min(5, sonuc));
    cevap.querySelector('.noktalar').innerHTML =
      '<div class="nokta a"></div>'.repeat(a) + '<div class="nokta b"></div>'.repeat(b);
    mesaj('Aferin!', IKON_YILDIZ);
    basariSesi();
    await konus(`Aferin! ${sayiAdi(a)} artı ${sayiAdi(b)}, ${sayiAdi(sonuc)} eder.`);
    await bekle(700);
    if (oyun.durum === 'kutlama') yeniSoru();
  } else {
    kaydet(kart.deger, false);
    oyun.ipucuSayisi++;
    ipucuVer();
  }
}

/** Nazik ipucu: noktaları tek tek sayar. */
async function ipucuVer() {
  oyun.durum = 'ipucu';
  const buIpucu = ++oyun.ipucuNo;
  mesaj('Birlikte sayalım', IKON_GOZ);
  await konus('Bir daha bakalım. Birlikte sayalım.');

  const noktalar = [...$('islem').querySelectorAll('.nokta')];
  noktalar.forEach((n) => (n.textContent = ''));
  for (let i = 0; i < noktalar.length; i++) {
    if (buIpucu !== oyun.ipucuNo) return; // öğrenci bu arada kart gösterdi
    noktalar.forEach((n) => n.classList.remove('sayiliyor'));
    noktalar[i].classList.add('sayiliyor');
    noktalar[i].textContent = i + 1;
    await konus(sayiAdi(i + 1));
    await bekle(250);
  }
  if (buIpucu !== oyun.ipucuNo) return;
  noktalar.forEach((n) => n.classList.remove('sayiliyor'));
  mesaj('Şimdi kartını göster', IKON_KART);
  oyun.durum = 'bekliyor';
  await konus('Şimdi cevap kartını göster.');
}

function bitir() {
  oyun.durum = 'bitti';
  oyun.ipucuNo++;
  konusmayiKes();
  const sorular = {};
  for (const k of oyun.kayitlar) (sorular[k.soruNo] ||= []).push(k);
  const liste = Object.values(sorular);
  const ilkDenemede = liste.filter((d) => d[0].dogru === 1).length;
  const cozulen = liste.filter((d) => d.some((k) => k.dogru === 1)).length;
  const ipucu = liste.reduce((t, d) => t + d[d.length - 1].ipucuSayisi, 0);
  const dogrular = oyun.kayitlar.filter((k) => k.dogru === 1);
  const ortSure = dogrular.length ? (dogrular.reduce((t, k) => t + Number(k.sureSn), 0) / dogrular.length).toFixed(1) : '—';

  $('ozet').innerHTML = `
    <div><div class="ozet-sayi">${ilkDenemede} / ${liste.length}</div>İlk denemede doğru</div>
    <div><div class="ozet-sayi">${cozulen} / ${liste.length}</div>Sonunda doğru</div>
    <div><div class="ozet-sayi">${ipucu}</div>Verilen ipucu</div>
    <div><div class="ozet-sayi">${ortSure} sn</div>Ortalama cevap süresi</div>`;
  $('kayitDurum').textContent = oyun.kayitHatasi
    ? 'DİKKAT: Bazı cevaplar bu bilgisayara kaydedilemedi. Lütfen bu oturumu CSV olarak indirin.'
    : 'Tüm cevaplar bu bilgisayara kaydedildi. Öğretmen panelinden görebilirsiniz.';
  $('kayitDurum').style.color = oyun.kayitHatasi ? '#b5462f' : '';
  $('tekrarBtn').textContent = `${ogrenciEtiketi(oyun.ogrenci)} ile yeniden oyna`;
  $('sonEkran').hidden = false;
  if (cozulen) konus('Harika çalıştın!');
}

function baslat() {
  if (!oyun.ogrenci) return;
  oyun.asama = $('asama').value;
  oyun.oturumId = Veri.yeniKimlik();
  oyun.kayitHatasi = false;
  localStorage.setItem('gv-son-asama', oyun.asama);
  oyun.duzey = Number($('duzey').value);
  oyun.soruSayisi = Number($('soruSayisi').value);
  oyun.soruNo = 0;
  oyun.kayitlar = [];
  Ses.acik = $('sesAcik').checked;
  $('kurulum').hidden = true;
  $('sonEkran').hidden = true;
  yeniSoru();
}

/* ---------- Kamera ---------- */
let okuyucu;
function okuyucuyuKur(video) {
  if (okuyucu) okuyucu.durdur();
  const kutu = $('kameraKutu');
  okuyucu = new KartOkuyucu(video, {
    kartOkundu: (k) => cevapGeldi(Kartlar.bul(k.id)),
    herKare(s) {
      kodlariCiz($('cizim'), video, s);
      kutu.classList.toggle('okundu', !!s.kabulEdilen);
      kutu.classList.toggle('goruyor', !s.kabulEdilen && !!s.secilen);
    },
  });
  okuyucu.baslat();
}

/* ---------- Klavye (kart olmadan deneme) ---------- */
let tusTamponu = '', tusZamani;
document.addEventListener('keydown', (e) => {
  if (!/^[0-9]$/.test(e.key) || oyun.durum === 'kurulum' || oyun.durum === 'bitti') return;
  tusTamponu += e.key;
  clearTimeout(tusZamani);
  tusZamani = setTimeout(() => {
    const deger = Number(tusTamponu);
    tusTamponu = '';
    cevapGeldi(Kartlar.hepsi().find((k) => k.tur === 'rakam' && k.deger === deger) || null);
  }, 500);
});

/* ---------- Başlangıç ---------- */
// Öğrenci her oturumda yeniden seçilir (önceki öğrenci yanlışlıkla seçili kalmasın).
$('ogrenciSecim').innerHTML = OGRENCILER.map((o) =>
  `<button type="button" data-ogrenci="${o}"><span class="simge">${OGRENCI_SIMGELERI[o]}</span>${o}</button>`).join('');
$('ogrenciSecim').addEventListener('click', (e) => {
  const b = e.target.closest('[data-ogrenci]');
  if (!b) return;
  oyun.ogrenci = b.dataset.ogrenci;
  $('ogrenciSecim').querySelectorAll('button').forEach((x) => x.classList.toggle('secili', x === b));
  $('baslaBtn').disabled = false;
  $('baslaBtn').textContent = `${ogrenciEtiketi(oyun.ogrenci)} ile başla`;
});
$('asama').value = localStorage.getItem('gv-son-asama') || 'uygulama';

Kartlar.yukle();
kamerayiHazirla(okuyucuyuKur); // kamera, diğer her şeyden bağımsız açılır
setTimeout(() => {
  if (!Ses.turkceVarMi()) $('sesUyari').textContent = 'Uyarı: Bu bilgisayarda Türkçe ses bulunamadı; yönergeler başka bir sesle okunabilir.';
}, 1000);

$('baslaBtn').onclick = baslat;
$('tekrarBtn').onclick = baslat;
$('baskaBtn').onclick = () => {
  oyun.ogrenci = '';
  oyun.durum = 'kurulum';
  $('ogrenciSecim').querySelectorAll('button').forEach((x) => x.classList.remove('secili'));
  $('baslaBtn').disabled = true;
  $('baslaBtn').textContent = 'Önce öğrenciyi seçin';
  $('sonEkran').hidden = true;
  $('kurulum').hidden = false;
};
$('durdurBtn').onclick = () => { if (oyun.durum !== 'kurulum' && oyun.durum !== 'bitti') bitir(); };
$('csvBtn').onclick = () => {
  const alanlar = ['oturumId', 'asama', 'ogrenci', 'tarih', 'oyun', 'duzey', 'soruNo', 'soru', 'dogruCevap', 'verilenCevap', 'dogru', 'sureSn', 'ipucuSayisi'];
  csvIndir(`toplama-${oyun.ogrenci}-${new Date().toISOString().slice(0, 10)}.csv`, alanlar, oyun.kayitlar.map((k) => alanlar.map((a) => k[a])));
};
