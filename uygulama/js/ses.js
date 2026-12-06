/*
  Ses ve ortak yardımcılar
  ------------------------
  konus("metin")  : Tarayıcının Türkçe sesiyle okur. Bitince devam eden bir Promise döner.
  sayiAdi(7)      : "yedi"
  basariSesi()    : Kısa, yumuşak iki notalı "tebrik" sesi (dosya gerekmez).
  csvIndir(...)   : Tabloyu Excel'in açabileceği CSV dosyası olarak indirir.
*/
const SAYI_ADLARI = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on',
  'on bir', 'on iki', 'on üç', 'on dört', 'on beş', 'on altı', 'on yedi', 'on sekiz', 'on dokuz', 'yirmi'];

function sayiAdi(n) {
  return SAYI_ADLARI[n] ?? String(n);
}

const Ses = {
  acik: true,
  _ses: null,

  /** Türkçe sesi bulur. Chrome sesleri geç yüklediği için birkaç kez denenir. */
  turkceSes() {
    if (this._ses) return this._ses;
    const sesler = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    this._ses = sesler.find((s) => s.lang === 'tr-TR') || sesler.find((s) => s.lang.startsWith('tr')) || null;
    return this._ses;
  },

  turkceVarMi() {
    return !!this.turkceSes();
  },
};
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { Ses._ses = null; Ses.turkceSes(); };

function konus(metin) {
  return new Promise((bitti) => {
    if (!Ses.acik || !window.speechSynthesis) return bitti();
    const s = new SpeechSynthesisUtterance(metin);
    s.lang = 'tr-TR';
    const tr = Ses.turkceSes();
    if (tr) s.voice = tr;
    s.rate = 0.9; // biraz yavaş: anlaşılır olsun
    s.onend = s.onerror = () => bitti();
    speechSynthesis.speak(s);
    // Güvenlik: bazı tarayıcılarda onend gelmeyebilir
    setTimeout(bitti, 1500 + metin.length * 120);
  });
}

function konusmayiKes() {
  if (window.speechSynthesis) speechSynthesis.cancel();
}

let _sesBaglami;
function basariSesi() {
  if (!Ses.acik) return;   // ses kapalıysa kutlama sesi de çalmaz
  try {
    _sesBaglami = _sesBaglami || new AudioContext();
    const ctx = _sesBaglami;
    [523.25, 783.99].forEach((frekans, i) => { // Do ve Sol notaları
      const osc = ctx.createOscillator();
      const kazanc = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = frekans;
      const t = ctx.currentTime + i * 0.15;
      kazanc.gain.setValueAtTime(0, t);
      kazanc.gain.linearRampToValueAtTime(0.18, t + 0.02);
      kazanc.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      osc.connect(kazanc).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  } catch (e) { /* ses kartı yoksa sessiz geç */ }
}

function csvIndir(dosyaAdi, basliklar, satirlar) {
  const kacis = (d) => `"${String(d ?? '').replace(/"/g, '""')}"`;
  // Türkçe Excel ; ayırıcı bekler; BOM Türkçe harflerin doğru görünmesi için
  const csv = '﻿' + [basliklar, ...satirlar].map((s) => s.map(kacis).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = dosyaAdi;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
