# Kalan · 100 sipariş geldi. Hangileri gerçekten kâr getirdi?

20 saniyelik sessiz film · 1920 × 1080 · 30 kare/sn · H.264 · MaydaLabs

## Hikâye

| Süre | Görüntü |
| --- | --- |
| 0–2,6 sn | Ödendi damgası, satış fişi ve açılış sorusu |
| 2,6–9,27 sn | #1042 için indirim sonrası ve KDV hariç 1.200 TL satıştan ürün, kargo ve paket, ödeme ücreti ve reklam payı düşülür. |
| 9,27–12 sn | 1.200 − 780 − 90 − 36 − 354 = −60 TL sipariş katkısı. Sabit giderler hesap dışındadır. |
| 12–16,8 sn | 100 kurgusal sipariş katkı işaretine göre sıralanır. 68 artı ve 32 eksi simgesi renk ayrımını destekler. |
| 16,8–20 sn | Bir sipariş seç. |

## Yeniden üretim

Film.swift, macOS üzerinde Core Graphics ve Core Text kullanarak kareleri çizer. Kurulu Swift derleyicisi ile H.264 destekli FFmpeg gerekir. Kaynakları boş bir çalışma klasörüne kopyalayıp orada çalıştırın. Harici medya kullanılmaz.

- `bash render.sh preview` bir kontrol sayfası üretir.
- `bash render.sh` ile kareler diske yazılmadan FFmpeg’e iletilir. Çıktılar film.mp4, kapak.jpg ve contact.jpg dosyalarıdır. Var olan MP4 ve kontrol sayfası üzerine yazılmaz.
- film.vtt Türkçe metin karşılığıdır. Filmdeki metinler görüntünün parçasıdır.
- Kapak filmdeki 1,3 saniye anından seçilmiştir. Oynat düğmesine sağ altta yer bırakılmıştır.

Tüm siparişler bu bağımsız çalışma için üretilmiştir. Gerçek müşteri verisi veya ticari sonuç içermez.
