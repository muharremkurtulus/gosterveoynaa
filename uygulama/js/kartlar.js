/*
  Kart kaydı ve kart resimleri
  ----------------------------
  data/kartlar.js dosyasındaki listeyi okur (sayfada bu dosyadan önce yüklenmeli). Oyunlar kartın ne olduğunu buradan öğrenir:
    Kartlar.bul(3)  →  { id: 3, tur: "rakam", deger: 3, ad: "Üç" }

  Kart ön yüzü (öğrencinin gördüğü) şimdilik program tarafından çiziliyor:
  büyük rakam + altında o kadar nokta (somut → yarı somut → soyut).
  Muharrem öğretmenin görselleri gelince burası değişecek.
*/
const Kartlar = {
  liste: {},

  async yukle() {
    for (const [id, kart] of Object.entries(KART_VERISI)) {
      this.liste[id] = { id: Number(id), ...kart };
    }
    return this.liste;
  },

  bul(id) {
    return this.liste[id] || null;
  },

  hepsi() {
    return Object.values(this.liste).sort((a, b) => a.id - b.id);
  },
};

/** Noktaları 5'erli sıralar hâlinde dizer (onluk çerçeve gibi). */
function noktaKonumlari(sayi, genislik, ustY, cap) {
  const konumlar = [];
  const aralik = cap * 1.35;
  for (let i = 0; i < sayi; i++) {
    const sira = Math.floor(i / 5), sutun = i % 5;
    const buSiradaki = Math.min(5, sayi - sira * 5);
    const baslaX = genislik / 2 - ((buSiradaki - 1) * aralik) / 2;
    konumlar.push({ x: baslaX + sutun * aralik, y: ustY + sira * aralik });
  }
  return konumlar;
}

/*
  Kart ölçüleri (mm). A4'e 2x2 dizilince yazıcı kenar boşluğuna da yer kalsın diye
  kart 100 x 140 mm (A6'dan biraz küçük).
*/
const KART = {
  W: 100,
  H: 140,
  onKodMm: 40,   // ön yüzdeki küçük kod (siyah karenin kenarı)
  arkaKodMm: 80, // arka yüzdeki büyük kod
};

/** Kodu kartın içine yerleştirir. (x, y) = siyah karenin sol üst köşesi, mm. */
function kodYerlestir(id, x, y, siyahMm, renk = '#000') {
  // Beyaz kutucuklar tek bir şekil (path) olarak çizilir: ayrı ayrı kareler
  // çizilince PDF'te aralarında ince çizgiler oluşuyor.
  const kod = new AR.Dictionary(SOZLUK_ADI).codeList[id]; // 16 karakter, '1' = beyaz
  const h = siyahMm / 6; // bir kutucuk
  let yol = '';
  for (let i = 0; i < 16; i++) {
    if (kod[i] === '1') yol += `M${x + (1 + (i % 4)) * h} ${y + (1 + Math.floor(i / 4)) * h}h${h}v${h}h${-h}z`;
  }
  return `<rect x="${x - h}" y="${y - h}" width="${8 * h}" height="${8 * h}" fill="#fff"/>
    <rect x="${x}" y="${y}" width="${siyahMm}" height="${siyahMm}" fill="${renk}"/>
    <path d="${yol}" fill="#fff"/>`;
}

/**
 * Kartın ön yüzü (öğrencinin gördüğü yüz). SVG, birim = mm.
 * Rakamın altında küçük bir kod var: kart resim yüzü kameraya dönük tutulsa da okunur.
 * (Köşede ve çerçeve şeklinde kod da denendi; sade olduğu için bu tasarım seçildi.)
 */
function kartOnYuzSVG(kart, ayar = {}) {
  const { W, H, onKodMm } = KART;
  const kenar = ayar.kenar !== false;
  let ic = '';
  // Küçük kod önce çizilir; noktalar beyaz kenar boşluğunun üstüne gelebilir.
  // ayar.kodsuz: oyun içinde gösterilen model kart (kamera okumayacak, kod gerekmez)
  if (!ayar.kodsuz) ic += kodYerlestir(kart.id, (W - onKodMm) / 2, H - 6 - onKodMm, onKodMm);
  const yazi = (t) => `<text x="${W / 2}" y="86" text-anchor="middle" font-size="12" font-weight="700"
             font-family="system-ui, -apple-system, 'Segoe UI', Arial, sans-serif" fill="#2b2b33">${t}</text>`;
  if (kart.tur === 'sekil') ic += sekilCiz(kart.deger, W / 2, 42, 58) + yazi(kart.ad.toLocaleLowerCase('tr-TR'));
  if (kart.tur === 'parca') ic += parcaCiz(kart.deger, W / 2 - 32, 10, 64, `k${kart.id}${ayar.kodsuz ? 'm' : ''}`) + yazi(kart.etiket);
  if (kart.tur === 'rakam') {
    ic += `<text x="${W / 2}" y="58" text-anchor="middle" font-size="60" font-weight="700"
             font-family="system-ui, -apple-system, 'Segoe UI', Arial, sans-serif" fill="#2b2b33">${kart.deger}</text>`;
    for (const n of noktaKonumlari(kart.deger, W, 70, 9.5)) {
      ic += `<circle cx="${n.x}" cy="${n.y}" r="4.75" fill="#3b7dd8"/>`;
    }
  }
  const cerceve = kenar ? `<rect x="0.25" y="0.25" width="${W - 0.5}" height="${H - 0.5}" fill="none" stroke="#d8d2c4" stroke-width="0.5"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm">
    <rect width="${W}" height="${H}" fill="#fff"/>${ic}${cerceve}</svg>`;
}

/* Şekil kartları: renkler ders kitabındaki boyama etkinliğinden (Matematik 11):
   daire turuncu, kare mavi, üçgen sarı, dikdörtgen yeşil. */
const SEKIL_TANIM = {
  daire: { ad: 'daire', renk: '#e39a3b' },
  kare: { ad: 'kare', renk: '#3b8fd8' },
  dikdortgen: { ad: 'dikdörtgen', renk: '#5aa469' },
  ucgen: { ad: 'üçgen', renk: '#f2c14e' },
};

/** Şekli (cx, cy) merkezli, boy × boy alana çizer (SVG öğesi). */
function sekilCiz(kod, cx, cy, boy, renk = SEKIL_TANIM[kod].renk, cizgi = '#2b2b33') {
  const s = `fill="${renk}" stroke="${cizgi}" stroke-width="${boy * 0.035}" stroke-linejoin="round"`;
  if (kod === 'daire') return `<circle cx="${cx}" cy="${cy}" r="${boy * 0.44}" ${s}/>`;
  if (kod === 'kare') { const a = boy * 0.8; return `<rect x="${cx - a / 2}" y="${cy - a / 2}" width="${a}" height="${a}" ${s}/>`; }
  if (kod === 'dikdortgen') { const w = boy * 0.98, h = boy * 0.56; return `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" ${s}/>`; }
  const h = boy * 0.8, w = boy * 0.92;
  return `<path d="M${cx} ${cy - h / 2}L${cx + w / 2} ${cy + h / 2}H${cx - w / 2}Z" ${s}/>`;
}

/*
  Bütün / yarım / çeyrek kartları (deger: 'pizza-yarim', 'portakal-ceyrek', 'elma-butun' …).
  Pizza: hep aynı bütün pizza resminden kırpılır; böylece yarım tam yarı, çeyrek tam çeyrek olur.
  Portakal ve elma: kendi parça resimleri; çeyrek, bütüne göre küçültülür (oyundaki gibi).
  (x, y) = sol üst, boy = kare kenarı.
*/
const PARCA_KIRP = {
  butun: null,
  yarim: (x, y, b) => `<rect x="${x}" y="${y}" width="${b / 2}" height="${b}"/>`,
  ceyrek: (x, y, b) => `<rect x="${x + b / 2}" y="${y}" width="${b / 2}" height="${b / 2}"/>`,
};
function parcaCiz(deger, x, y, boy, kimlik) {
  const [nesne, kod] = deger.split('-');
  if (nesne !== 'pizza') {
    const k = kod === 'ceyrek' ? 0.68 : 1, b = boy * k, d = (boy - b) / 2;
    return `<image href="gorseller/parca/${nesne}-${kod}.png" x="${x + d}" y="${y + d}" width="${b}" height="${b}"/>`;
  }
  const resim = 'gorseller/parca/pizza-butun.png';
  const kirp = PARCA_KIRP[kod];
  const img = `<image href="${resim}" x="${x}" y="${y}" width="${boy}" height="${boy}"${kirp ? ` clip-path="url(#${kimlik})"` : ''}/>`;
  return (kirp ? `<defs><clipPath id="${kimlik}">${kirp(x, y, boy)}</clipPath></defs>` : '') + img;
}

/** Kartın arka yüzü: büyük kod (kameranın asıl okuduğu yüz). */
function kartArkaYuzSVG(kart) {
  const { W, H, arkaKodMm } = KART;
  const x = (W - arkaKodMm) / 2, y = (H - arkaKodMm) / 2 - 4;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm">
    <rect width="${W}" height="${H}" fill="#fff"/>
    ${kodYerlestir(kart.id, x, y, arkaKodMm)}
    <text x="${W / 2}" y="${H - 8}" text-anchor="middle" font-size="3.5" fill="#b5b0a5"
          font-family="system-ui, sans-serif">Göster ve Öğren · ${kart.ad} · kod ${kart.id}</text></svg>`;
}
