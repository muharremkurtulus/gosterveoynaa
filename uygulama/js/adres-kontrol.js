/*
  Sayfa yanlış açıldıysa (dosyaya çift tıklanarak, file://) üstte uyarı gösterir.
  Böyle açılınca kamera izni her seferinde sorulur ve kayıtlar ayrı bir yerde
  tutulur; bu yüzden program hep "Başlat" dosyasıyla açılmalı.
*/
(function () {
  if (location.protocol !== 'file:') return;
  const serit = document.createElement('div');
  serit.className = 'adres-uyari';
  serit.innerHTML = '<b>Bu sayfa doğru açılmadı.</b> Proje klasöründeki <b>Başlat</b> dosyasına çift tıklayın; ' +
    'program Chrome\'da <b>http://localhost:8000</b> adresiyle açılacak. Aksi hâlde kamera ve kayıtlar düzgün çalışmayabilir.';
  document.addEventListener('DOMContentLoaded', () => document.body.prepend(serit));
})();
