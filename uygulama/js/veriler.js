/*
  Veriler ve Grafikler: oturum listesi, gelişim grafiği, elle sonuç girişi, CSV ve yedek.
*/
const $ = (id) => document.getElementById(id);
const tarihYaz = (iso) => new Date(iso).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const kisaTarih = (iso) => new Date(iso).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' });

let cevaplar = [], elle = [], oturumlar = [];

/* ---------- Seçim kutuları ---------- */
$('adres').textContent = location.origin;
const ogrenciSecenekleri = (secili) => OGRENCILER.map((o) => `<option value="${o}"${o === secili ? ' selected' : ''}>${ogrenciEtiketi(o)}</option>`).join('');
$('fOgrenci').innerHTML = '<option value="">Hepsi</option>' + ogrenciSecenekleri();
$('eOgrenci').innerHTML = ogrenciSecenekleri();
const oyunSecenekleri = Object.entries(OYUN_ADLARI).map(([k, ad]) => `<option value="${k}">${ad}</option>`).join('');
$('fOyun').innerHTML = oyunSecenekleri;
$('eOyun').innerHTML = oyunSecenekleri;
$('eTarih').value = new Date().toISOString().slice(0, 10);
['fOgrenci', 'fOyun', 'fDeneme'].forEach((id) => $(id).addEventListener('change', ciz));

/* ---------- Veriyi yükle ve çiz ---------- */
async function yenile() {
  cevaplar = await Veri.hepsi('cevaplar');
  elle = await Veri.hepsi('elle');
  oturumlar = oturumlariHesapla(cevaplar, elle);
  ciz();
}

function ciz() {
  const ogr = $('fOgrenci').value;
  const oyunSec = $('fOyun').value;
  const denemeGoster = $('fDeneme').checked;

  // Tablo
  const tabloOturumlari = oturumlar
    .filter((o) => (!ogr || o.ogrenci === ogr) && o.oyun === oyunSec && (denemeGoster || o.asama !== 'deneme'))
    .slice().reverse(); // en yeni üstte
  $('tablo').innerHTML = tabloOturumlari.map((o) => `<tr>
      <td>${tarihYaz(o.tarih)}</td>
      <td><select data-degistir="${o.oturumId}" data-kaynak="${o.kaynak}" data-eski="${o.ogrenci}" title="Yanlış öğrenciye kaydedildiyse buradan düzeltin"><option value=""${o.ogrenci ? '' : ' selected'}>— atanmadı —</option>${ogrenciSecenekleri(o.ogrenci)}</select></td><td>${OYUN_ADLARI[o.oyun] || o.oyun}</td>
      <td>${ASAMALAR[o.asama] || o.asama}</td><td>${o.duzey}</td><td>${o.soruSayisi}</td>
      <td><b>${o.ilkDenemedeDogru}</b> (%${o.yuzde})</td><td>${o.sonundaDogru}</td>
      <td>${o.ipucu ?? '—'}</td><td>${o.ortSureSn != null ? o.ortSureSn + ' sn' : '—'}</td>
      <td>${o.kaynak === 'elle' ? 'Elle' + (o.not ? ': ' + o.not : '') : 'Oyun'}</td>
      <td><button class="ikincil" data-sil="${o.oturumId}" data-kaynak="${o.kaynak}">Sil</button></td></tr>`).join('')
    || '<tr><td colspan="12" class="bos">Henüz oturum yok.</td></tr>';

  // Grafikler: her öğrenci için bir tane
  const ogrenciler = ogr ? [ogr] : OGRENCILER;
  const html = ogrenciler.map((o) => {
    const liste = oturumlar.filter((x) => x.ogrenci === o && x.oyun === oyunSec && x.asama !== 'deneme');
    if (!liste.length) return ogr ? `<div class="grafik"><h3>${ogrenciEtiketi(o)}</h3><div class="bos">Bu öğrenci için henüz oturum yok.</div></div>` : '';
    return grafikHTML(o, liste);
  }).join('');
  $('grafikler').innerHTML = html || '<div class="bos">Henüz grafiğe girecek oturum yok. Deneme dışındaki oturumlar burada görünür.</div>';
  grafikEtkilesimi();
}

/* ---------- Grafik (tek denekli araştırma grafiği) ---------- */
const G = { w: 640, h: 260, sol: 40, sag: 16, ust: 28, alt: 34 };

function grafikHTML(ogrenci, liste) {
  const n = liste.length;
  const icW = G.w - G.sol - G.sag, icH = G.h - G.ust - G.alt;
  const x = (i) => G.sol + (n === 1 ? icW / 2 : (i * icW) / (n - 1));
  const y = (yuzde) => G.ust + icH - (yuzde / 100) * icH;

  let svg = '';
  // Yatay ızgara çizgileri
  for (const v of [0, 25, 50, 75, 100]) {
    svg += `<line x1="${G.sol}" x2="${G.w - G.sag}" y1="${y(v)}" y2="${y(v)}" stroke="#ece7dc" stroke-width="1"/>`;
    svg += `<text class="eksen" x="${G.sol - 6}" y="${y(v) + 4}" text-anchor="end">%${v}</text>`;
  }

  // Aşamalara böl: art arda aynı aşamadaki oturumlar bir parça
  const parcalar = [];
  liste.forEach((o, i) => {
    const son = parcalar[parcalar.length - 1];
    if (son && son.asama === o.asama) son.son = i;
    else parcalar.push({ asama: o.asama, bas: i, son: i });
  });

  parcalar.forEach((p, pi) => {
    // Aşama ayırıcı kesikli çizgi
    if (pi > 0) {
      const ax = (x(p.bas - 1) + x(p.bas)) / 2;
      svg += `<line x1="${ax}" x2="${ax}" y1="${G.ust - 18}" y2="${G.ust + icH}" stroke="#9a9aa4" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    }
    const ortaX = (x(p.bas) + x(p.son)) / 2;
    svg += `<text class="asama-ad" x="${ortaX}" y="${G.ust - 10}" text-anchor="middle">${ASAMALAR[p.asama] || p.asama}</text>`;
    // Çizgi sadece aşama içinde birleşir (aşamalar arası bağlanmaz)
    const noktalar = [];
    for (let i = p.bas; i <= p.son; i++) noktalar.push(`${x(i)},${y(liste[i].yuzde)}`);
    if (noktalar.length > 1) svg += `<polyline points="${noktalar.join(' ')}" fill="none" stroke="#3b7dd8" stroke-width="2" stroke-linejoin="round"/>`;
  });

  // Noktalar ve x ekseni etiketleri
  liste.forEach((o, i) => {
    const elleMi = o.kaynak === 'elle';
    svg += `<circle cx="${x(i)}" cy="${y(o.yuzde)}" r="5" fill="${elleMi ? '#fff' : '#3b7dd8'}" stroke="#3b7dd8" stroke-width="2"/>`;
    const bilgi = `${i + 1}. oturum · ${kisaTarih(o.tarih)} · ${ASAMALAR[o.asama]} · ${o.ilkDenemedeDogru}/${o.soruSayisi} doğru (%${o.yuzde})${elleMi ? ' · elle' : ''}`;
    svg += `<circle cx="${x(i)}" cy="${y(o.yuzde)}" r="14" fill="transparent" data-bilgi="${bilgi}" style="cursor:pointer"/>`;
    if (n <= 16 || i % Math.ceil(n / 16) === 0) {
      svg += `<text class="eksen" x="${x(i)}" y="${G.h - G.alt + 16}" text-anchor="middle">${i + 1}</text>`;
    }
  });
  svg += `<text class="eksen" x="${G.sol + icW / 2}" y="${G.h - 4}" text-anchor="middle">Oturum</text>`;

  return `<div class="grafik"><h3>${ogrenciEtiketi(ogrenci)}</h3>
    <svg viewBox="0 0 ${G.w} ${G.h}" role="img" aria-label="${ogrenci} gelişim grafiği">${svg}</svg>
    <div class="ipucu-kutu"></div></div>`;
}

function grafikEtkilesimi() {
  document.querySelectorAll('.grafik').forEach((kutu) => {
    const ipucu = kutu.querySelector('.ipucu-kutu');
    if (!ipucu) return;
    kutu.querySelectorAll('[data-bilgi]').forEach((n) => {
      n.addEventListener('mouseenter', () => {
        const kr = kutu.getBoundingClientRect(), nr = n.getBoundingClientRect();
        ipucu.textContent = n.dataset.bilgi;
        ipucu.style.left = `${nr.left + nr.width / 2 - kr.left}px`;
        ipucu.style.top = `${nr.top + nr.height / 2 - kr.top}px`;
        ipucu.style.display = 'block';
      });
      n.addEventListener('mouseleave', () => (ipucu.style.display = 'none'));
    });
  });
}

/* ---------- Silme ---------- */
$('tablo').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-sil]');
  if (!b) return;
  if (!confirm('Bu oturum kalıcı olarak silinsin mi? Bu işlem geri alınamaz.')) return;
  if (b.dataset.kaynak === 'elle') await Veri.sil('elle', b.dataset.sil);
  else await Veri.oturumuSil(b.dataset.sil);
  yenile();
});

/* ---------- Öğrenciyi düzeltme ---------- */
$('tablo').addEventListener('change', async (e) => {
  const s = e.target.closest('[data-degistir]');
  if (!s) return;
  const eski = s.dataset.eski, yeni = s.value;
  if (!confirm(`Bu oturum ${ogrenciEtiketi(eski)} yerine ${ogrenciEtiketi(yeni)} öğrencisine taşınsın mı?`)) { s.value = eski; return; }
  await Veri.oturumOgrencisiniDegistir(s.dataset.degistir, s.dataset.kaynak, yeni);
  yenile();
});

/* ---------- Elle giriş ---------- */
$('elleForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const soru = Number($('eSoru').value), dogru = Number($('eDogru').value);
  if (dogru > soru) { $('elleDurum').textContent = 'Doğru sayısı soru sayısından büyük olamaz.'; return; }
  // Seçilen günün öğlen saati: aynı gün oyun oturumlarıyla sıralama tutarlı olsun
  const tarih = new Date(`${$('eTarih').value}T12:00:00`).toISOString();
  await Veri.ekle('elle', {
    ogrenci: $('eOgrenci').value, oyun: $('eOyun').value, asama: $('eAsama').value,
    tarih, soruSayisi: soru, dogru, not: $('eNot').value.trim(),
  });
  $('elleDurum').textContent = `Kaydedildi: ${$('eOgrenci').value}, ${dogru}/${soru} doğru.`;
  $('eNot').value = '';
  yenile();
});

/* ---------- Dışa aktarma ---------- */
const bugun = () => new Date().toISOString().slice(0, 10);

$('csvCevap').onclick = () => {
  const alanlar = ['oturumId', 'asama', 'ogrenci', 'tarih', 'oyun', 'duzey', 'soruNo', 'soru', 'dogruCevap', 'verilenCevap', 'dogru', 'sureSn', 'ipucuSayisi'];
  const sirali = cevaplar.slice().sort((a, b) => a.tarih.localeCompare(b.tarih));
  csvIndir(`tum-cevaplar-${bugun()}.csv`, alanlar, sirali.map((k) => alanlar.map((a) => k[a])));
};

$('csvOturum').onclick = () => {
  const alanlar = ['ogrenci', 'oyun', 'asama', 'tarih', 'duzey', 'soruSayisi', 'ilkDenemedeDogru', 'sonundaDogru', 'yuzde', 'ipucu', 'ortSureSn', 'kaynak', 'not'];
  csvIndir(`oturum-ozeti-${bugun()}.csv`, alanlar, oturumlar.map((o) => alanlar.map((a) => o[a])));
};

$('yedekAl').onclick = async () => {
  const veri = await Veri.yedek();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(veri, null, 1)], { type: 'application/json' }));
  a.download = `goster-ve-ogren-yedek-${bugun()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $('yedekDurum').textContent = `Yedek indirildi: ${veri.cevaplar.length} cevap, ${veri.elle.length} elle girilmiş oturum.`;
};

$('yedekYukle').onchange = async (e) => {
  const dosya = e.target.files[0];
  if (!dosya) return;
  try {
    const sonuc = await Veri.yedektenYukle(JSON.parse(await dosya.text()));
    $('yedekDurum').textContent = `Yedek yüklendi: ${sonuc.cevap} cevap, ${sonuc.elle} elle girilmiş oturum. (Aynı kayıtlar kopyalanmaz.)`;
    yenile();
  } catch (hata) {
    $('yedekDurum').textContent = 'Yedek yüklenemedi: ' + hata.message;
  }
  e.target.value = '';
};

yenile();
