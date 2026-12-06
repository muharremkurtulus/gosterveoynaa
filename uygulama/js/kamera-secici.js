/*
  Test sayfalarında ortak kullanılan kamera seçme kutusu.
  Sayfada şu öğeler olmalı: <select id="kameraSec">, <video id="video">,
  <div id="kameraKutu" class="kamera-kutu">, isteğe bağlı <input type="checkbox" id="ayna">
*/
async function kamerayiHazirla(sonra) {
  const secim = document.getElementById('kameraSec');
  const video = document.getElementById('video');
  const kutu = document.getElementById('kameraKutu');
  const ayna = document.getElementById('ayna');

  // Uyarıyı kamera kutusunun üstüne yazar; video öğesi yerinde kalır (kamera sonra açılabilsin)
  function uyar(metin) {
    let u = kutu.querySelector('.kamera-uyari');
    if (!u) { u = document.createElement('div'); u.className = 'kamera-uyari'; kutu.appendChild(u); }
    u.textContent = metin;
  }
  function uyariyiKaldir() {
    const u = kutu.querySelector('.kamera-uyari');
    if (u) u.remove();
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    uyar('Kamera bu adreste açılamaz. Programı "Başlat" dosyasına çift tıklayarak açın (adres http://localhost:8000 olmalı).');
    return;
  }

  const kameralar = await Kamera.listele();
  secim.innerHTML = kameralar.map((k) => `<option value="${k.id}">${k.ad}</option>`).join('');
  const son = Kamera.sonSecilen();
  if (kameralar.some((k) => k.id === son)) secim.value = son;

  async function ac() {
    try {
      await Kamera.ac(video, secim.value);
      uyariyiKaldir();
      sonra && sonra(video);
    } catch (e) {
      const neden = {
        NotAllowedError: 'Kamera izni verilmedi. Adres çubuğundaki kamera simgesine tıklayıp "İzin ver" seçin, sonra sayfayı yenileyin.',
        NotFoundError: 'Kamera bulunamadı. Kamerayı takıp sayfayı yenileyin.',
        NotReadableError: 'Kamera başka bir programda açık (Zoom, FaceTime…). O programı kapatıp sayfayı yenileyin.',
        OverconstrainedError: 'Seçilen kamera açılamadı. Listeden başka kamera seçin.',
      }[e.name] || `Kamera açılamadı (${e.name}).`;
      uyar(neden);
    }
  }
  secim.addEventListener('change', ac);

  if (ayna) {
    ayna.checked = localStorage.getItem('gv-ayna') === '1';
    kutu.classList.toggle('ayna', ayna.checked);
    ayna.addEventListener('change', () => {
      kutu.classList.toggle('ayna', ayna.checked);
      localStorage.setItem('gv-ayna', ayna.checked ? '1' : '0');
    });
  }

  if (!kameralar.length) {
    uyar('Hiç kamera bulunamadı. Bir USB kamera takıp sayfayı yenileyin.');
    return;
  }
  await ac();
}
