/*
  Göster ve Öğren — Kamera ve kart okuyucu
  -----------------------------------------
  Bu dosya tüm sayfaların ortak kullandığı iki parçayı içerir:

  1) Kamera   : Bilgisayardaki kameraları listeler ve seçilen kamerayı açar.
  2) KartOkuyucu : Kamera görüntüsünde ArUco kodunu arar. Aynı kod art arda
                   birkaç karede görülünce "kart okundu" der (yanlış okumayı önler).
                   Kartın hangi yöne çevrildiğini de (0°, 90°, 180°, 270°) bulur.

  Görüntü tanıma / yapay zekâ kullanılmaz. Kamera görüntüsü hiçbir yere
  kaydedilmez ya da gönderilmez; sadece o anki kare incelenir.

  Gerekli dosyalar (bu sırayla yüklenmeli):
    js/lib/cv.js, js/lib/aruco.js, js/lib/aruco_4x4_1000.js, js/kart-okuyucu.js
*/

/* ---------- Sözlük: 4x4 bitlik kodların ilk 50 tanesi ----------
   4x4 sözlük en "kaba" sözlüktür: kutucuklar büyük olduğu için uzaktan
   en kolay okunan kodlardır. Bu ilk 50 kod, OpenCV'deki DICT_4X4_50 ile aynıdır.
   maxHammingDistance: 1  →  sadece birebir eşleşen kodlar kabul edilir
   (hiç hata düzeltme yok = en güvenilir). */
AR.DICTIONARIES.GV_4X4_50 = {
  nBits: 16,
  tau: 1,
  codeList: AR.DICTIONARIES.ARUCO_4X4_1000.codeList.slice(0, 50),
};
const SOZLUK_ADI = 'GV_4X4_50';

/* ---------- Kamera ---------- */
const Kamera = {
  akis: null,

  /** Kameraları listeler: [{id, ad}] */
  async listele() {
    // Kamera adlarını görebilmek için önce bir kez izin almak gerekir.
    if (!this.akis) {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: true });
        s.getTracks().forEach((t) => t.stop());
      } catch (e) { /* izin verilmezse ad listesi boş gelir */ }
    }
    const cihazlar = await navigator.mediaDevices.enumerateDevices();
    return cihazlar
      .filter((c) => c.kind === 'videoinput')
      .map((c, i) => ({ id: c.deviceId, ad: c.label || `Kamera ${i + 1}` }));
  },

  /** Seçilen kamerayı video etiketinde açar. */
  async ac(video, kameraId) {
    this.kapat();
    const istek = {
      audio: false,
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        ...(kameraId ? { deviceId: { exact: kameraId } } : {}),
      },
    };
    this.akis = await navigator.mediaDevices.getUserMedia(istek);
    video.srcObject = this.akis;
    video.setAttribute('playsinline', '');
    video.muted = true;
    await video.play();
    localStorage.setItem('gv-kamera', kameraId || '');
    return this.akis;
  },

  kapat() {
    if (this.akis) this.akis.getTracks().forEach((t) => t.stop());
    this.akis = null;
  },

  /** En son seçilen kamera (bir dahaki açılışta hatırlamak için). */
  sonSecilen() {
    return localStorage.getItem('gv-kamera') || '';
  },
};

/* ---------- Yardımcılar ---------- */

/** Kartın dönme açısı (derece, 0–360). 0° = kod dik duruyor. */
function kartAcisi(koseler) {
  // koseler[0] = kodun sol üst köşesi, koseler[1] = sağ üst köşesi.
  // Üst kenarın görüntüdeki yönü kartın ne kadar döndüğünü verir.
  const dx = koseler[1].x - koseler[0].x;
  const dy = koseler[1].y - koseler[0].y;
  let aci = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (aci < 0) aci += 360;
  return aci;
}

/** Açıyı en yakın çeyreğe yuvarlar: 0, 90, 180, 270 */
function ceyregeYuvarla(aci) {
  return (Math.round(aci / 90) % 4) * 90;
}

/** Kodun görüntüdeki ortalama kenar uzunluğu (piksel). */
function kenarUzunlugu(koseler) {
  let t = 0;
  for (let i = 0; i < 4; i++) {
    const a = koseler[i], b = koseler[(i + 1) % 4];
    t += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return t / 4;
}

/* ---------- Kart okuyucu ---------- */
class KartOkuyucu {
  /**
   * @param {HTMLVideoElement} video
   * @param {object} ayar
   *   kararlilik  : Kartın kabul edilmesi için art arda kaç karede görülmesi gerekir (varsayılan 4)
   *   kayipKare   : Kart kaç kare görülmezse "kart indirildi" sayılır (varsayılan 8)
   *   islemGenisligi : İnceleme için görüntünün küçültüleceği genişlik (piksel)
   *   kartOkundu(kart)   : Kart kabul edildiğinde bir kez çağrılır
   *   kartIndirildi()    : Kabul edilen kart kameradan çekilince çağrılır
   *   herKare(sonuc)     : Her incelenen karede çağrılır (ekrana çizim, test için)
   */
  constructor(video, ayar = {}) {
    this.video = video;
    this.kararlilik = ayar.kararlilik ?? 4;
    this.kayipKare = ayar.kayipKare ?? 8;
    this.islemGenisligi = ayar.islemGenisligi ?? 1280;
    this.kartOkundu = ayar.kartOkundu || (() => {});
    this.kartIndirildi = ayar.kartIndirildi || (() => {});
    this.herKare = ayar.herKare || (() => {});

    this.dedektor = new AR.Detector({ dictionaryName: SOZLUK_ADI, maxHammingDistance: 1 });
    this.tuval = document.createElement('canvas');
    this.ctx = this.tuval.getContext('2d', { willReadFrequently: true });

    this.calisiyor = false;
    this.aday = null;        // şu an art arda görülen kod
    this.adaySayisi = 0;     // kaç karedir görülüyor
    this.kabulEdilen = null; // kabul edilmiş ve hâlâ kamerada olan kart
    this.gorulmeyenKare = 0;
    this.fps = 0;
    this._sonZaman = 0;
  }

  baslat() {
    if (this.calisiyor) return;
    this.calisiyor = true;
    const dongu = () => {
      if (!this.calisiyor) return;
      this._kareIncele();
      requestAnimationFrame(dongu);
    };
    requestAnimationFrame(dongu);
  }

  durdur() {
    this.calisiyor = false;
  }

  /** Aynı kart kamerada dururken bile bir sonraki okumaya izin ver (örn. yeni soruda). */
  sifirla() {
    this.aday = null;
    this.adaySayisi = 0;
    this.kabulEdilen = null;
    this.gorulmeyenKare = 0;
  }

  _kareIncele() {
    const v = this.video;
    if (!v.videoWidth || v.readyState < 2) return;

    // Görüntüyü küçültmek okumayı hızlandırır ama uzaktaki kodlar okunamaz hâle gelir.
    // Test: kod görüntüde ~55 pikselden küçükse okunamıyor. 1280 genişlik varsayılan.
    const olcek = Math.min(1, this.islemGenisligi / v.videoWidth);
    const w = Math.round(v.videoWidth * olcek);
    const h = Math.round(v.videoHeight * olcek);
    if (this.tuval.width !== w) { this.tuval.width = w; this.tuval.height = h; }
    this.ctx.drawImage(v, 0, 0, w, h);
    const resim = this.ctx.getImageData(0, 0, w, h);

    const kodlar = this.dedektor.detect(resim).map((m) => {
      const koseler = m.corners.map((c) => ({ x: c.x / olcek, y: c.y / olcek })); // video boyutuna geri çevir
      const aci = kartAcisi(koseler);
      return {
        id: m.id,
        koseler,
        aci,
        ceyrek: ceyregeYuvarla(aci),
        boyutPx: kenarUzunlugu(koseler),
      };
    });

    // Aynı anda tek kart: en büyük görüneni (kameraya en yakın olanı) seç.
    const enBuyuk = kodlar.reduce((a, b) => (!a || b.boyutPx > a.boyutPx ? b : a), null);
    this._kararVer(enBuyuk);

    // FPS ölçümü
    const simdi = performance.now();
    if (this._sonZaman) this.fps = this.fps * 0.9 + (1000 / (simdi - this._sonZaman)) * 0.1;
    this._sonZaman = simdi;

    this.herKare({
      kodlar,
      secilen: enBuyuk,
      adaySayisi: this.adaySayisi,
      kararlilik: this.kararlilik,
      kabulEdilen: this.kabulEdilen,
      fps: this.fps,
    });
  }

  _kararVer(kod) {
    // Kart + yön birlikte bir "anahtar"dır: ok kartı çevrilince yeni okuma sayılır.
    const anahtar = kod ? `${kod.id}@${kod.ceyrek}` : null;

    if (!kod) {
      this.aday = null;
      this.adaySayisi = 0;
      if (this.kabulEdilen) {
        this.gorulmeyenKare++;
        if (this.gorulmeyenKare >= this.kayipKare) {
          this.kabulEdilen = null;
          this.gorulmeyenKare = 0;
          this.kartIndirildi();
        }
      }
      return;
    }

    this.gorulmeyenKare = 0;

    if (anahtar === this.aday) this.adaySayisi++;
    else { this.aday = anahtar; this.adaySayisi = 1; }

    const zatenKabul = this.kabulEdilen && this.kabulEdilen.anahtar === anahtar;
    if (this.adaySayisi >= this.kararlilik && !zatenKabul) {
      this.kabulEdilen = { anahtar, id: kod.id, ceyrek: kod.ceyrek, aci: kod.aci, zaman: Date.now() };
      this.kartOkundu({ ...this.kabulEdilen });
    }
  }
}

/**
 * Baskı için kod resmi (SVG) üretir.
 * @param {number} id     Kod numarası (0–49)
 * @param {number} cm     Siyah karenin bir kenarı (cm). Etrafına 1 kutucuk beyaz boşluk eklenir.
 */
function kodSVG(id, cm) {
  const svg = new AR.Dictionary(SOZLUK_ADI).generateSVG(id);
  // 4x4 kod: 4 veri + 2 siyah çerçeve = 6 kutucuk siyah alan, +2 beyaz kenar = 8 kutucuk
  const toplam = (cm * 8) / 6;
  return svg.replace('<svg ', `<svg width="${toplam.toFixed(3)}cm" height="${toplam.toFixed(3)}cm" shape-rendering="crispEdges" `);
}

/** Bulunan kodları video üstündeki tuvale çizer (test sayfaları için). */
function kodlariCiz(tuval, video, sonuc) {
  const ctx = tuval.getContext('2d');
  if (tuval.width !== video.videoWidth) {
    tuval.width = video.videoWidth;
    tuval.height = video.videoHeight;
  }
  ctx.clearRect(0, 0, tuval.width, tuval.height);
  for (const k of sonuc.kodlar) {
    const kabul = sonuc.kabulEdilen && sonuc.kabulEdilen.id === k.id;
    ctx.lineWidth = Math.max(3, tuval.width / 250);
    ctx.strokeStyle = kabul ? '#2e9d6a' : '#e0a030';
    ctx.beginPath();
    k.koseler.forEach((c, i) => (i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y)));
    ctx.closePath();
    ctx.stroke();
    // sol üst köşeyi işaretle (yönü görmek için)
    ctx.fillStyle = '#d0453a';
    ctx.beginPath();
    ctx.arc(k.koseler[0].x, k.koseler[0].y, ctx.lineWidth * 2, 0, Math.PI * 2);
    ctx.fill();
  }
}
