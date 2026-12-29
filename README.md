# Kalan

**100 sipariş geldi. Hangileri gerçekten kâr getirdi?**

[Filmi ve demoyu aç](https://maydalabs.github.io/kalan/) · [100 siparişin CSV dosyası](docs/100-siparis.csv)

[![Kalan · 20 saniyelik tanıtım filmi](docs/media/kapak.jpg)](https://maydalabs.github.io/kalan/)

Artelio Dijital için hazırladığım bağımsız bir e-ticaret çalışması. Coin Mining Central’da Shopify siparişlerinde hangi satış ortaklığı kodlarının kullanıldığını raporluyordum. Burada bir adım daha ileri gittim. Aynı satış hem reklam hem ortak komisyonu gerektiriyorsa, siparişin sabit giderlere katkısı ne kadar?

## Bir dakikalık tur

1. Sayfanın başındaki 20 saniyelik filmi oynatın. Ardından ilk açık fişi inceleyin. #1042 için indirim sonrası net satış 1.200 TL. Ürün, kargo ve ödeme ücretinden sonra kalan 294 TL, 354 TL reklam payını karşılamıyor.
2. Kampanyaları önce net satışa, sonra katkıya göre sıralayın. Meta, 49.280 TL net satışla ilk sırada. Katkısı −431,20 TL. E-posta 15 siparişten 7.073,15 TL katkı sağlıyor. Arama ile fark sadece 100,57 TL.
3. Meta satırını açın ve İZ12 kodunu arayın. Dört sipariş gelir. Üç teslimatın toplam katkısı 160 TL. #1097 iade edilince 566,60 TL maliyet kalır. Dört siparişin toplamı −406,60 TL. Bu ortak kodunu kullanan bir Meta siparişi için hem reklam payı hem varsa komisyon düşülür. Satış bir kez sayılır.
4. Maliyet deneyinde 294 TL seçeneğine basın. 12 siparişte katkı sıfıra iner. Meta katkısı 1.968,80 TL olur. Sıfırla düğmesi başlangıç tutarlarını geri getirir.

## Ne denenebilir?

İlk olarak Meta kaynaklı iadelerin hangi ürünlerde toplandığını ve iade gerekçelerini kontrol ederdim. Kodlu dört siparişteki tek bir iade, bu grubun sonucunu tersine çeviriyor. Dört siparişle bir iş ortaklığını sonlandırmak için çok erken.

E-posta mevcut müşterilere de ulaşabilir. Bu nedenle reklam bütçesini hemen başka bir yere taşımazdım. İzinli kitleden rastgele bir kontrol grubu ayırır, o gruba kampanyayı göndermezdim. İade süresi sonunda sipariş vermeyenler dahil her grupta kişi başına katkıyı karşılaştırırdım.

## Kapsam ve hesap

- Kurgu bir mağaza, beş ürün, dört kampanya, 100 adet tek ürünlü sipariş. Canlı Shopify bağlantısı, müşteri verisi, takip kodu veya sunucu gerekmez.
- Tutarlar KDV hariçtir. Liste tutarı − indirim − geri ödeme = net satış. Net satış − ürün maliyeti − gidiş ve paket − iade kargosu − ödeme ücreti − ortak komisyonu − kampanya payı = sipariş katkısı. Kira, ekip maliyeti ve vergi kapsam dışıdır.
- Tam iadede ürün tekrar satılabilir. Ürün maliyeti ve komisyon sıfırlanır. 90 TL gönderim ve paket gideri, 65 TL dönüş kargosu, ilk tahsilatın %3’ü ve kampanya payı gider olarak kalır.
- Tek kanal son tıklamaya göre atanır. İZ12 komisyonu net satışın %12’sidir. İndirim oranları Meta için %20, içerik üreticisi için %15, Arama için %5 ve e-posta için %10 olarak alınmıştır.
- Kampanya tutarları aynı kanaldaki tüm siparişlere eşit bölünür. Reklam payı değiştiğinde toplam bütçe de değişir. Örnek, hacim ve iadeleri sabit tutar. Gerçek bir satış tahmini veya nedensellik iddiası taşımaz.
- Başlangıçta 130.515 TL net satış, 18.542,80 TL katkı, %14,2 katkı oranı, 16 iade, 68 artıda ve 32 ekside sipariş bulunur. Hesaplar tam sayı kuruşla yapılır. Sipariş başına ortalamalar iadeleri de içerir.

## Çalıştırma

Tarayıcıda `docs/index.html` dosyasını aynı dizindeki `media` klasörüyle açın. Sayfa üstündeki CSV düğmesi mevcut senaryodaki 100 siparişi, liste penceresindeki düğme yalnızca görünen satırları indirir. CSV dosyası UTF-8 BOM, noktalı virgül ve ondalık virgül kullanır. `docs/100-siparis.csv` başlangıç senaryosudur.

Node.js 22 ile ek paket kurmadan önce `node build.mjs`, ardından `node --test test/*.test.mjs` çalıştırın. Derleme işlemi sayfayı, CSV’yi ve video dahil tüm varlıkları içeren tek dosyalık `Kalan.html` sürümünü yeniden oluşturur. `ledger.mjs` siparişleri ve hesapları, `app.js` etkileşimleri içerir. Film kaynakları ve üretim adımları `film-kaynak` klasöründedir. Manrope yazı tipinin lisansı `docs/media/Manrope-license.txt` dosyasındadır.

Mehmet Emin Mayda · MaydaLabs
