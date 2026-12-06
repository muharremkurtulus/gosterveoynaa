#!/bin/bash
# Göster ve Öğren — Başlat
# Bu dosyaya çift tıklayın. Program Chrome'da http://localhost:8000 adresiyle açılır.
# Açılan Terminal penceresini programı kullandığınız sürece KAPATMAYIN.

cd "$(dirname "$0")" || exit 1
PORT=8000
ADRES="http://localhost:$PORT"

if lsof -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Program zaten çalışıyor."
  SUNUCU_BENIM=0
else
  echo "Program başlatılıyor..."
  python3 -m http.server $PORT >/dev/null 2>&1 &
  SUNUCU=$!
  SUNUCU_BENIM=1
  sleep 1
fi

if [ -d "/Applications/Google Chrome.app" ]; then
  open -a "Google Chrome" "$ADRES"
else
  open "$ADRES"
fi

IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null)
echo ""
echo "Bilgisayarda:  $ADRES"
[ -n "$IP" ] && echo "Telefon ya da tabletten (aynı Wi-Fi):  http://$IP:$PORT"
echo ""

if [ "$SUNUCU_BENIM" = "1" ]; then
  echo "Programı kapatmak için bu pencereyi kapatın ya da Ctrl+C'ye basın."
  trap 'kill $SUNUCU 2>/dev/null; exit 0' INT TERM HUP
  wait $SUNUCU
fi
