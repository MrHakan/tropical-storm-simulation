/* The handbook in Turkish. Figures are drawn from the model where a data-figure is left for them. */

export default {
  lede: `Vardiyada bilmeniz gerekenler ve dayandığı kitaplar.`,
  sections: [
    { id: 'shift', title: `Veering ve backing`, html: `<p><b>Veering</b>, rüzgârın geldiği yönün <b>saat yönünde</b> dönmesidir: S → SW → W, yani 180° → 225° → 270°. <b>Backing</b>, <b>saat yönünün tersine</b> dönmesidir: S → SE → E. Bu tanım iki yarımkürede de aynıdır. Değişen, her birinin sizi hangi yarım daireye koyduğudur.</p>
<figure data-figure="shift"></figure>
<p>Doğru değerlendirmek için:</p>
<ul>
<li>Gemiyi durdurun (kapa edin). Seyir halindeyken gördüğünüz dönüşe geminin kendi hareketi de karışır.</li>
<li>Hep hakiki rüzgârı kullanın; zahiri (görünen) rüzgârı değil.</li>
<li>Saatte bir okuyun ve eğilime bakın. İki üç saat olağan alt sınırdır; uzak ya da yavaş bir fırtına daha uzun süre ister. Bir iki derecenin anlamı yoktur. Buradaki çözüm, en çok altı saatlik seri boyunca 5° ve üzerini gerçek dönüş sayar.</li>
<li>Kuzeyden geçerken dikkat edin: 350° → 010°, 20°'lik bir veering'dir.</li>
</ul>
<p class="note">Neden böyle olur: Buys Ballot kuralına göre merkez rüzgârdan sabit bir açıyla durur. Fırtına geçerken merkezin kerterizi geminin çevresinde döner, rüzgâr da onunla birlikte döner. Rotanın sağında saat yönünde, solunda saat yönünün tersine döner.</p>` },
    { id: 'card', title: `Fırtına kartı`, html: `<p>Henry Piddington'ın <i>Sailor's Horn-Book for the Law of Storms</i> (1848) adlı kitabı, <i>cyclone</i> (siklon) sözcüğünü de dile kazandıran kitaptır. Ceplerinde, her yarımküre için bir tane olmak üzere iki saydam boynuz kartla satılırdı. Her birinin üzerine bir fırtına kazınmıştı. Kart haritaya, rüzgârın yeri geminin yerine gelecek biçimde konur, ortası da merkezin kerterizini gösterirdi. Piddington sade denizciye şöyle der: "Bunlarla kasırga elinizin içindedir."</p>
<p>Buradaki kart da aynı biçimde kullanılır:</p>
<ul>
<li><b>Kaydırın, asla döndürmeyin.</b> Zambak işareti hep meridyen üzerinde kalır. Her ok adı belli bir rüzgârdır ve fırtınanın o rüzgârın estiği yerine çizilmiştir.</li>
<li><b>Rüzgârı eşleştirin.</b> Kartı, oku sizin rüzgârınızla çakışana kadar geminin üzerinde kaydırın. Bu, merkezin kerterizini verir.</li>
<li><b>Barometreyi eşleştirin.</b> Her halka, günün saatine göre düzeltilmiş, normalin altına düşüştür. Gemiyi barometrenize uyan halkaya getirin. Bu, mesafeyi verir.</li>
</ul>
<p>Piddington'ın kartından iki farkı vardır. Onun rüzgârları daireseldi; merkez rüzgârdan tam 8 kerte uzakta çıkardı. Buradakiler modern kitaplardaki 12, 10 ve 8 kerteye göre içeri doğru eser. Halkalar da yenidir. Merkez basıncı 960 hPa olan ortalama bir fırtınadaki barometreyi gösterirler: normalin 3 hPa altı 300 nm, 5 hPa altı 195, 10 hPa altı 95, 20 hPa altı 45 nm.</p>
<p class="note">Kerterize mesafeden daha çok güvenin. Bu uygulamada iyi yerleştirilmiş bir kart gerçek merkezi yaklaşık 15° içinde gösterir; mesafesi ise denizde bekleyebileceğinizden daha iyidir. Gerçek fırtınaların büyüklüğü buradakilerden çok daha fazla değişir, dış halkalar da onlarla birlikte kayar.</p>` },
    { id: 'rules', title: `Hızlı başvuru`, html: `<figure data-figure="ballot"></figure>
<table class="stack rules">
<thead><tr><th>Durum</th><th>Kuzey Yarımküre</th><th>Güney Yarımküre</th></tr></thead>
<tbody>
<tr><td>Dönüş yönü</td><td>Saat yönünün tersine</td><td>Saat yönünde</td></tr>
<tr><td>Buys Ballot</td><td>Yüzünüzü rüzgâra dönün: merkez sağınızdadır; barometre düşmeye başlarken yaklaşık 12 kerte (135°), 10 hPa düşünce 10 kerte (112°), 20 hPa düşünce 8 kerte (90°)</td><td>Yüzünüzü rüzgâra dönün: merkez aynı açılarla solunuzdadır</td></tr>
<tr><td>Tehlikeli yarım daire</td><td>Rotanın sağı</td><td>Rotanın solu</td></tr>
<tr><td>Tehlikeli çeyrek</td><td>Sağ ön</td><td>Sol ön</td></tr>
<tr><td>Rüzgâr veering yapıyor</td><td>Tehlikeli yarım daire</td><td>Seyredilebilir yarım daire</td></tr>
<tr><td>Rüzgâr backing yapıyor</td><td>Seyredilebilir yarım daire</td><td>Tehlikeli yarım daire</td></tr>
<tr><td>Rüzgâr sabit, barometre düşüyor</td><td>Fırtınanın yolunda, merkezin önünde</td><td>Fırtınanın yolunda, merkezin önünde</td></tr>
<tr><td>Rüzgâr sabit, barometre yükseliyor</td><td>Fırtınanın yolunda, merkezin arkasında</td><td>Fırtınanın yolunda, merkezin arkasında</td></tr>
<tr><td>Tehlikeli yarım daire: manevra</td><td>Rüzgâr sancak baş omuzlukta, nispi yaklaşık 045° (NP100: sürate göre 10°–45°); en iyi süratle uzaklaşın. Kapa ederken denizi baştan alın</td><td>Rüzgâr iskele baş omuzlukta, nispi yaklaşık 315°; en iyi süratle uzaklaşın. Kapa ederken denizi baştan alın</td></tr>
<tr><td>Seyredilebilir yarım daire: manevra</td><td>Rüzgâr sancak kıç omuzlukta, nispi yaklaşık 135°; en iyi sürat. Kapa ederken denizi kıçtan alın</td><td>Rüzgâr iskele kıç omuzlukta, nispi yaklaşık 225°; en iyi sürat. Kapa ederken denizi kıçtan alın</td></tr>
<tr><td>Yol üzerinde, önde: manevra</td><td>Rüzgâr sancak kıç omuzluktan 2 kerte, nispi yaklaşık 160°; seyredilebilir yarım daireye girin, sonra o kuralı uygulayın</td><td>Rüzgâr iskele kıç omuzluktan 2 kerte, nispi yaklaşık 200°; sonra seyredilebilir yarım daire kuralını uygulayın</td></tr>
<tr><td>Yol üzerinde, arkada: manevra</td><td>En iyi rotayla merkezden uzak durun; kuzeye ve doğuya kıvrılmayı hesaba katın</td><td>En iyi rotayla merkezden uzak durun; güneye ve doğuya kıvrılmayı hesaba katın</td></tr>
</tbody></table>
<p class="note">Rüzgâr döndükçe ne yapılacağı konusunda kitaplar ayrışır. Bowditch, fırtına rotasını koruduğu sürece rotayı sabit tutar. NP100 rüzgârı aynı nispi açıda tutmak için rota değiştirir. Bu uygulamadaki gemiler NP100'ün dediğini yapar. NP100 ayrıca, kaçacak yer yoksa seyredilebilir yarım dairede rüzgârı baş omuzluğa alarak kapa etmeye izin verir.</p>` },
    { id: 'act', title: `Ne zaman harekete geçmeli`, html: `<ul>
<li>Günlük değişim için düzeltilmiş barometre, mevsim ve yer için normalin 3 hPa veya daha fazla altındaysa TRS'den şüphelenin. 5 hPa altında şüphe kalmaz; merkez büyük olasılıkla 200 nm içindedir (NP100; <i>Admiralty Manual of Navigation</i>).</li>
<li>Barometre 5 hPa düştüğünde ya da rüzgâr 6 kuvvetine ulaşıp düşüş 3 hPa'yı bulduğunda kaçınma manevrasına başlayın (NP100).</li>
<li>Merkezden en az 50 nm, tercihen 200 nm veya daha fazla uzak durun (<i>Admiralty Manual of Navigation</i>).</li>
<li>Limandaysanız zamanında denize çıkmak, fırtınayı rıhtımda ya da demirde karşılamaktan çoğunlukla daha iyidir (NP100; NHC).</li>
</ul>
<figure data-figure="avoid"></figure>` },
    { id: 'signs', title: `Yaklaşan fırtınanın belirtileri`, html: `<ul>
<li><b>Soluğan.</b> Fırtınanın bulunduğu yönden gelen, periyodu normalin yaklaşık iki katı olan uzun ve alçak soluğan. Merkezin 1.000 nm veya daha fazla önüne ulaşabilir (Bowditch; NHC). Yaklaşık 200 nm'den uzakta, merkezin yönü için en güvenilir belirti soluğanın yönüdür (<i>Admiralty Manual of Navigation</i>).</li>
<li><b>Barometre.</b> 500–1.000 nm'de kararsızlaşıp hafifçe oynayabilir (Bowditch). Ardından üç evre gelir (<i>Admiralty Manual of Navigation</i>):
<ul><li>günlük değişimin hâlâ görüldüğü yavaş düşüş: merkez yaklaşık 500–120 nm uzakta</li>
<li>günlük değişimi örten belirgin düşüş: yaklaşık 120–60 nm</li>
<li>hızlı düşüş: yaklaşık 60–10 nm</li></ul></li>
<li><b>Bulutlar.</b> 300–600 nm önde, fırtınaya doğru birleşen sirrus ("kısrak kuyruğu"); ardından sirrostratus, altostratus ve fırtınanın koyu bulut duvarı ("bar") (Bowditch; NHC).</li>
<li><b>Rüzgâr.</b> Olağan alize ya da muson rüzgârının yönünde veya şiddetinde belirgin değişiklik (NP100).</li>
</ul>` },
    { id: 'rate', title: `Barometreden mesafe`, html: `<figure data-figure="fall"></figure>
<p>Barometrenin düşüş hızı daha kaba bir göstergedir. Piddington'ın tablosu (1848), ABD Donanması <i>Quartermaster</i> el kitabında da yer alır ve geminin fırtınanın yolunda kapa ettiğini varsayar:</p>
<table class="short"><thead><tr><th>Saatlik düşüş</th><th>Merkez</th></tr></thead><tbody>
<tr><td>0,7–2,0 hPa (0,02–0,06 inç)</td><td>250–150 nm</td></tr>
<tr><td>2,0–2,7 hPa (0,06–0,08 inç)</td><td>150–100 nm</td></tr>
<tr><td>2,7–4,1 hPa (0,08–0,12 inç)</td><td>100–80 nm</td></tr>
<tr><td>4,1–5,1 hPa (0,12–0,15 inç)</td><td>80–50 nm</td></tr>
</tbody></table>
<p class="note">Piddington bunu bir yasa değil, ampirik bir kural olarak tanımlamıştır; Bowditch'in güncel baskılarında böyle bir tablo yoktur. Fırtınalar birbirine benzemez. Bu simülatörde barometre tablonun öngördüğünden daha yavaş düşer; dolayısıyla tablo merkezi olduğundan daha uzakta gösterir. Tek bir kurala güvenmeyin.</p>` },
    { id: 'area', title: `Tahmini tehlike alanı`, html: `<p>Denizcinin 1-2-3 kuralı, 24, 48 ve 72 saatlik tahmin mevkilerindeki 34 kt rüzgâr yarıçapına 100, 200 ve 300 nm ekler. Gemiyi bu alanın dışında tutun. Çizmek için açık haritada <b>Tehlike alanı</b>'nı açın.</p>
<p class="note">NHC, tahmin rota hataları çok küçüldüğü için 2016'da bu kuralın yerine 34 kt rüzgâr olasılıklarına dayanan bir tehlike grafiği getirdi. Amaç aynıdır: 34 kt rüzgâr olasılığı bulunan alanın dışında kalmak. Batı Kuzey Pasifik'te JTWC uyarı grafiğindeki tehlike alanını kullanın.</p>` },
    { id: 'why', title: `Tehlikeli taraf neden tehlikeli`, html: `<ul>
<li>Dönen rüzgâr ile fırtınanın ilerleme hareketi bu tarafta toplanır; en kuvvetli rüzgâr ve en yüksek deniz buradadır.</li>
<li>Rüzgâr ve deniz gemiyi fırtınanın önüne, yoluna doğru iter.</li>
<li>Fırtınalar çoğunlukla kutba ve doğuya, yani bu tarafa doğru kıvrılır; merkez gemiye yaklaşabilir. Dönerken yavaşlar, sonra çoğu kez 20–25 kt'a hızlanırlar.</li>
</ul>` },
    { id: 'using', title: `Fırtına Kartı'nın kullanımı`, html: `<ul>
<li><b>Vardiya tut.</b> Fırtına gizlidir. Her saat bir gözlem kaydedin, merkezi bulmak için kartı yerleştirin, hangi tarafta olduğunuzu söyleyin ve emri verin. Sonunda fırtına görünür; iziniz, kitabın iziyle ve kapa etmiş bir gemiyle yan yana konur.</li>
<li><b>Numaralı vardiyalar.</b> Aynı numara her zaman aynı fırtınayı ve aynı gözlemleri verir. Eğitmen bütün sınıfa tek numara verebilir.</li>
<li><b>Açık harita.</b> Fırtına ortadadır. Fırtınayı ya da gemiyi sürükleyin; basıncını, büyüklüğünü ve rotasını değiştirin, çözümün nasıl değiştiğini izleyin.</li>
<li>Haritayı kaydırmak için kartın dışından sürükleyin. Yakınlaştırmak için tekerleği ya da iki parmağınızı kullanın. Yan kenarlardaki bir dakika bir deniz milidir.</li>
<li>Vardiyada: <kbd>Boşluk</kbd> bir saat ilerletir, ok tuşları kartı geminin çevresinde döndürür, yaklaştırır ya da uzaklaştırır, <kbd>M</kbd> merkezi işaretler. Fırtına göründükten sonra <kbd>←</kbd> ve <kbd>→</kbd> vardiyayı yeniden oynatır.</li>
<li>Açık haritada: <kbd>Boşluk</kbd> başlatır ya da duraklatır, <kbd>O</kbd> gözlem alır, <kbd>→</kbd> bir saat ilerletir.</li>
<li class="onefile"><b>Tek dosya.</b> Hiç internete bağlanmayan bir bilgisayar için <a href="storm-card.html" download>Fırtına Kartı'nı tek sayfa olarak indirin</a>. Diskten ya da USB bellekten her tarayıcıda açılır.</li>
</ul>` },
    { id: 'sources', title: `Kaynaklar`, html: `<ul class="refs">
<li>Bowditch, <i>The American Practical Navigator</i> (NGA Pub. 9), 2019, cilt I, bölüm 39 "Tropical Cyclones". <a href="https://msi.nga.mil/Publications/APN">msi.nga.mil</a></li>
<li>UKHO, <i>The Mariner's Handbook</i> (NP100), tropikal fırtınalar bölümü.</li>
<li>Met Office, <i>Meteorology for Mariners</i>.</li>
<li>Cornish ve Ives, <i>Reeds Maritime Meteorology</i>, 3. baskı, 2006, bölüm 16–17.</li>
<li><i>Admiralty Manual of Navigation</i>, cilt 2, 1973, bölüm 19.</li>
<li>Flynn, <i>Mariner's Tropical Cyclone Guide</i>, NHC Tropical Analysis and Forecast Branch, 2023. <a href="https://www.nhc.noaa.gov/marinersguide.pdf">nhc.noaa.gov</a></li>
<li>NWS Service Change Notice 16-23: tropikal siklon tehlike grafiği, 2016. <a href="https://www.weather.gov/media/notification/pdfs/scn16-23tafb_tc_danger_graphic.pdf">weather.gov</a></li>
<li>Piddington, <i>The Sailor's Horn-Book for the Law of Storms</i>, 1848. <a href="https://archive.org/details/sailorshornbook01piddgoog">archive.org</a></li>
<li>Holland (1980), rüzgâr ve basınç profili. <a href="https://doi.org/10.1175/1520-0493(1980)108%3C1212:AAMOTW%3E2.0.CO;2"><i>Monthly Weather Review</i> 108</a></li>
<li>Atkinson ve Holliday (1977), Batı Kuzey Pasifik basınç–rüzgâr bağıntısı. <a href="https://doi.org/10.1175/1520-0493(1977)105%3C0421:TCMSLP%3E2.0.CO;2"><i>Monthly Weather Review</i> 105</a></li>
<li>Zhang ve Uhlhorn (2012), yüzey içeri akış açısı. <a href="https://doi.org/10.1175/MWR-D-11-00339.1"><i>Monthly Weather Review</i> 140</a></li>
<li>Harper, Kepert ve Ginger, WMO/TD-1555, rüzgâr ortalama sürelerinin dönüştürülmesi, 2010. <a href="https://library.wmo.int/records/item/48652">library.wmo.int</a></li>
<li>Sınıflandırmalar: <a href="https://www.hko.gov.hk/en/informtc/class.htm">Hong Kong Rasathanesi</a>, <a href="https://www.bom.gov.au/resources/learn-and-explore/tropical-cyclone-knowledge-centre/tropical-cyclone-categories">Avustralya BoM</a>.</li>
</ul>
<p class="note">Bu bir eğitim aracıdır, seyir için kullanılmaz. Denizde resmî uyarıları, NAVTEX ve SafetyNET yayınlarını izleyin.</p>` }
  ]
};
