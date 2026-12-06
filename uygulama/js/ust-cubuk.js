/*
  Üst köşe düğmeleri ve pencereleri
  ---------------------------------
  Menü sayfalarında ve oyunların kurulum ekranında aynı düğmeler durur:
    ‹ Geri   ⌂ Ana sayfa   ÖÇ Öğrenme çıktıları   i Bilgi   ? Yardım
  Öğrenme çıktıları penceresi her seviyede hangi oyunun hangi çıktıyı çalıştırdığını gösterir
  (data/oyunlar.js). Yardım penceresi düğmeleri anlatır ve Nasıl oynanır kılavuzuna götürür.

  Kullanım: UstCubuk.html({ oyun: 'say', geri: 'oyunlar.html' }) → düğme grubunun HTML'i
            UstCubuk.kur()                                     → tıklamaları bağlar
*/
const UST_IKON = {
  ev: '<svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" fill="currentColor"/></svg>',
  geri: '<svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  kapat: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>',
  hedef: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="12" cy="12" r="4.4" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
};

const UstCubuk = {
  oyun: '',

  html({ oyun = '', geri = '' } = {}) {
    this.oyun = oyun;
    return `<nav class="ikon-cubuk" aria-label="Menü">
      ${geri ? `<a class="ikon-dugme" href="${geri}" title="Geri" aria-label="Geri">${UST_IKON.geri}</a>` : ''}
      <a class="ikon-dugme" href="index.html" title="Ana sayfa" aria-label="Ana sayfa">${UST_IKON.ev}</a>
      <button type="button" class="ikon-dugme" data-pencere="cikti" title="Öğrenme çıktıları" aria-label="Öğrenme çıktıları"><span class="oc">ÖÇ</span></button>
      <button type="button" class="ikon-dugme" data-pencere="bilgi" title="Bilgi" aria-label="Bilgi">i</button>
      <button type="button" class="ikon-dugme" data-pencere="yardim" title="Yardım" aria-label="Yardım">?</button>
    </nav>`;
  },

  kur() {
    document.querySelectorAll('[data-pencere]').forEach((b) => { b.onclick = () => this.ac(b.dataset.pencere); });
  },

  ac(tur) {
    const icerik = { cikti: () => this._ciktilar(), bilgi: () => this._bilgi(), yardim: () => this._yardim() }[tur]();
    document.getElementById('ustPencere')?.remove();
    document.body.insertAdjacentHTML('beforeend', `
      <div class="ust-pencere" id="ustPencere" role="dialog" aria-modal="true">
        <div class="ust-pencere-kutu">
          <button type="button" class="pencere-kapat" aria-label="Kapat">${UST_IKON.kapat}</button>
          ${icerik}
        </div>
      </div>`);
    const p = document.getElementById('ustPencere');
    p.onclick = (e) => { if (e.target === p || e.target.closest('.pencere-kapat')) p.remove(); };
  },

  _ciktilar() {
    const sutun = (i) => `
      <div class="cikti-sutun seviye-renk-${i + 1}">
        <div class="cikti-baslik">${i + 1}. Seviye</div>
        ${OYUN_KATALOGU.map((o) => `
          <div class="cikti-satir${o.kod === this.oyun ? ' bu-oyun' : ''}" style="--oyun-renk:${o.renk}">
            <strong>${o.ad}</strong>
            <span>${o.seviyeler[i].ad}</span>
            <em>${o.seviyeler[i].cikti}</em>
          </div>`).join('')}
      </div>`;
    const kodlar = Object.entries(OGRENME_CIKTILARI).map(([k, m]) => `<li><b>${k}</b> ${m}</li>`).join('');
    return `<div class="pencere-serit">Öğrenme çıktıları</div>
      <div class="cikti-izgara">${[0, 1, 2].map(sutun).join('')}</div>
      <details class="cikti-kodlar"><summary>Kodlar ne anlama geliyor?</summary>
        <ul>${kodlar}</ul>
        <p class="not">Kaynak: MEB Özel Eğitim Matematik Dersi Öğretim Programı (2025).</p></details>`;
  },

  _bilgi() {
    const satir = (ad, deger) => deger ? `<tr><th>${ad}</th><td>${deger}</td></tr>` : '';
    return `<div class="pencere-serit">Bilgi</div>
      <div class="bilgi-govde">
        <p class="bilgi-giris"><b>${PROJE.ad}</b>, özel eğitim öğrencilerinin matematik etkinliklerine
          <b>kart göstererek</b> cevap verdiği bir kamera uygulamasıdır. Öğrenci dokunmaz, yazmaz; kartı kameraya gösterir.</p>
        <table class="bilgi-tablo">
          ${satir('Proje', PROJE.program)}${satir('Hazırlayan', PROJE.ogrenci)}${satir('Danışman', PROJE.danisman)}${satir('Okul', PROJE.okul)}
          <tr><th>Oyunlar</th><td>${OYUN_KATALOGU.length} oyun, her birinde 3 seviye</td></tr>
          <tr><th>Program</th><td>MEB Özel Eğitim Matematik Dersi Öğretim Programı ve Özel Eğitim Uygulama Okulu Matematik kitapları</td></tr>
          <tr><th>Cihazlar</th><td>Bilgisayar, tablet, akıllı tahta ve telefon. Kamerası olan, Chrome ya da Edge açabilen her cihaz.</td></tr>
          <tr><th>Gizlilik</th><td>Kamera görüntüsü kaydedilmez. Öğrenci adı istenmez; sonuçlar yalnız bu cihazda tutulur.</td></tr>
        </table>
      </div>`;
  },

  _yardim() {
    const d = (ikon, metin) => `<li><span class="ikon-dugme sahte">${ikon}</span><span>${metin}</span></li>`;
    return `<div class="pencere-serit">Yardım</div>
      <ul class="yardim-liste">
        ${d(UST_IKON.geri, 'Bir önceki sayfaya döner.')}
        ${d(UST_IKON.ev, 'Ana sayfaya döner.')}
        ${d('<span class="oc">ÖÇ</span>', 'Öğrenme çıktıları: her seviyede çalışılan çıktıları gösterir.')}
        ${d('i', 'Uygulama ve proje hakkında bilgi verir.')}
        ${d('?', 'Bu yardım penceresini açar.')}
      </ul>
      <div class="yardim-kilavuz">
        <img class="rehber" src="gorseller/karakter/rehber.png" alt="" onerror="this.remove()">
        <div style="flex:1"><b>Nasıl oynanır?</b><br><span class="not">Kartların hazırlanması, kameranın yerleşimi ve altı oyunun anlatımı.</span></div>
        <a class="buyuk-bag" href="nasil-oynanir.html">Kılavuzu aç</a>
      </div>`;
  },
};
