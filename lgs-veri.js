// LGS 2027 veri dosyası — sınav yapısı + 8. sınıf konuları (okulda işlenme sırasına göre)
// ay: okulda yaklaşık işlenmeye başladığı ay (9=Eylül ... 5=Mayıs). zorluk: 1 kolay, 2 orta, 3 zor
// Kaynak: MEB 8. sınıf öğretim programları / yıllık planlar. MEB kılavuzu çıkınca kontrol edilmeli.
(typeof window !== "undefined" ? window : globalThis).LGS = {
  sinavTarihi: "2027-06-13",
  oturumlar: {
    sozel:   { sure: 75, dersler: ["turkce", "inkilap", "din", "ingilizce"] },
    sayisal: { sure: 80, dersler: ["matematik", "fen"] }
  },
  dersler: {
    turkce: { ad: "Türkçe", soru: 20, dkSoru: 1.3, renk: "#e4572e", konular: [
      { ad: "Sözcükte Anlam", alt: ["Gerçek, mecaz ve terim anlam", "Eş, zıt ve eş sesli sözcükler", "Sözcükler arası anlam ilişkileri", "Bağlamda sözcük anlamı"], ay: 9, zorluk: 1 },
      { ad: "Deyimler ve Atasözleri", alt: ["Deyimlerin anlamı ve özellikleri", "Atasözlerinin özellikleri ve mesajı", "Deyim ve atasözü ayırt etme"], ay: 9, zorluk: 1 },
      { ad: "Cümlede Anlam", alt: ["Öznel ve nesnel yargı", "Neden-sonuç, amaç-sonuç, koşul", "Karşılaştırma ve benzetme cümleleri", "Örtülü anlam ve cümle yorumlama", "Cümle tamamlama ve oluşturma"], ay: 9, zorluk: 2 },
      { ad: "Paragrafta Anlam", ay: 9, zorluk: 3, hergun: true },
      { ad: "Fiilimsiler", alt: ["İsim-fiil ekleri ve kullanımı", "Sıfat-fiil ekleri ve özellikleri", "Zarf-fiil ekleri ve görevleri", "Fiilimsi türlerini ayırt etme"], ay: 10, zorluk: 2 },
      { ad: "Cümlenin Ögeleri", alt: ["Temel ögeler: Yüklem ve Özne", "Yardımcı ögeler: Nesne ve Tümleç", "Cümle vurgusu ve ara söz", "Cümle ögelerini bulma taktikleri"], ay: 11, zorluk: 2 },
      { ad: "Söz Sanatları", alt: ["Benzetme", "Kişileştirme ve konuşturma", "Abartma ve karşıtlık"], ay: 12, zorluk: 2 },
      { ad: "Metin Türleri", alt: ["Hikâye, roman ve masal", "Makale, deneme ve fıkra", "Biyografi, otobiyografi ve söyleşi", "Anı, günce ve haber metinleri"], ay: 12, zorluk: 1 },
      { ad: "Fiilde Çatı", alt: ["Öznesine göre: etken ve edilgen", "Nesnesine göre: geçişli ve geçişsiz", "Çatı karışık sorular"], ay: 2, zorluk: 2 },
      { ad: "Cümle Türleri", alt: ["Yüklemin türüne ve yerine göre", "Anlamına ve yapısına göre cümleler", "Basit, birleşik, sıralı ve bağlı cümle"], ay: 3, zorluk: 2 },
      { ad: "Yazım Kuralları", alt: ["Büyük harflerin ve sayıların yazımı", "De, ki ve mi'nin yazımı", "İkilemeler ve kısaltmaların yazımı", "Yazım yanlışlarını bulma pratikleri"], ay: 9, zorluk: 1 },
      { ad: "Noktalama İşaretleri", alt: ["Nokta, virgül ve iki nokta", "Noktalı virgül ve ünlem işareti", "Tırnak, yay ayraç ve kesme işareti", "Noktalama yanlışlarını giderme"], ay: 9, zorluk: 1 },
      { ad: "Anlatım Bozuklukları", alt: ["Anlama dayalı anlatım bozuklukları", "Dil bilgisine dayalı bozukluklar", "Boşluk doldurma ve düzeltme"], ay: 4, zorluk: 2 },
      { ad: "Sözel Mantık ve Görsel Okuma", alt: ["Tablo ve grafik yorumlama", "Görsel ve sembol okuma", "Sözel mantık muhakeme soruları", "Mantıksal çıkarım ve şifre çözme"], ay: 9, zorluk: 3 }
    ]},
    matematik: { ad: "Matematik", soru: 20, dkSoru: 2.2, renk: "#2e86ab", konular: [
      { ad: "Çarpanlar ve Katlar", alt: ["Çarpanlar ve asal sayılar", "EBOB ve EKOK hesaplama", "EBOB-EKOK problemleri çözme"], ay: 9, zorluk: 2 },
      { ad: "Üslü İfadeler", alt: ["Tam sayıların kuvvetleri", "Üslü ifadelerde temel kurallar", "Çok büyük ve küçük sayılar", "Üslü ifade problemleri"], ay: 10, zorluk: 2 },
      { ad: "Kareköklü İfadeler", alt: ["Kareköklü ifadeler ve tam kareler", "Kareköklü ifadelerde toplama ve çıkarma", "Kareköklü ifadelerde çarpma ve bölme", "Ondalık gösterimlerin karekökü", "Gerçek sayılar"], ay: 11, zorluk: 3 },
      { ad: "Veri Analizi", alt: ["Sütun ve çizgi grafikleri", "Daire grafikleri ve yorumlama", "Veri analizi problemleri"], ay: 12, zorluk: 1 },
      { ad: "Basit Olayların Olma Olasılığı", alt: ["Olası durumlar ve örnek uzay", "Eşit şansa sahip olaylar", "Olasılık hesaplama ve problemler"], ay: 12, zorluk: 2 },
      { ad: "Cebirsel İfadeler ve Özdeşlikler", alt: ["Cebirsel ifadelerle çarpma işlemleri", "Özdeşlik modelleri ve açılımları", "Cebirsel ifadeleri çarpanlara ayırma"], ay: 2, zorluk: 3 },
      { ad: "Doğrusal Denklemler", alt: ["Birinci dereceden bir bilinmeyenli denklemler", "Koordinat sistemi ve doğrusal ilişkiler", "Doğrunun eğimi ve grafiği", "Doğrusal denklem problemleri"], ay: 3, zorluk: 3 },
      { ad: "Eşitsizlikler", alt: ["Eşitsizlik kavramı ve özellikleri", "Eşitsizlikleri çözme ve sayı doğrusu", "Eşitsizlik problemleri"], ay: 3, zorluk: 2 },
      { ad: "Üçgenler", alt: ["Kenarortay, açıortay ve yükseklik", "Üçgen eşitsizliği", "Üçgende açı-kenar ilişkisi", "Pisagor bağıntısı", "Üçgen karışık problemler"], ay: 4, zorluk: 3 },
      { ad: "Eşlik ve Benzerlik", alt: ["Çokgenlerde eşlik ve benzerlik", "Benzerlik oranı ve uygulamaları"], ay: 4, zorluk: 2 },
      { ad: "Dönüşüm Geometrisi", alt: ["Öteleme", "Yansıma", "Ardışık öteleme ve yansıma"], ay: 5, zorluk: 2 },
      { ad: "Geometrik Cisimler", alt: ["Dik prizmalar: alan ve hacim", "Dik dairesel silindir: alan ve hacim", "Dik piramit", "Dik koni"], ay: 5, zorluk: 3 }
    ]},
    fen: { ad: "Fen Bilimleri", soru: 20, dkSoru: 1.6, renk: "#3bb273", konular: [
      { ad: "Mevsimler ve İklim", alt: ["Mevsimlerin oluşumu", "İklim ve hava olayları", "Hava hareketleri ve rüzgâr"], ay: 9, zorluk: 1 },
      { ad: "DNA ve Genetik Kod", alt: ["DNA'nın yapısı ve nükleotitler", "Kalıtım ve çaprazlama örnekleri", "Kalıtsal hastalıklar ve mutasyon", "Adaptasyon ve biyoteknoloji"], ay: 10, zorluk: 3 },
      { ad: "Basınç", alt: ["Katı basıncı", "Sıvı basıncı", "Gaz ve açık hava basıncı", "Basınç karışık sorular"], ay: 12, zorluk: 3 },
      { ad: "Madde ve Endüstri", alt: ["Periyodik sistemin özellikleri", "Fiziksel ve kimyasal değişimler", "Kimyasal tepkimeler ve denklemler", "Asitler ve bazlar", "Maddenin ısı ile etkileşimi"], ay: 1, zorluk: 3 },
      { ad: "Basit Makineler", alt: ["Kaldıraçlar ve eğik düzlem", "Makara ve palangalar", "Dişli çarklar ve çıkrık"], ay: 3, zorluk: 2 },
      { ad: "Enerji Dönüşümleri ve Çevre Bilimi", alt: ["Besin zinciri ve enerji akışı", "Fotosentez", "Solunum", "Madde döngüleri", "Çevre sorunları ve sürdürülebilirlik"], ay: 4, zorluk: 2 },
      { ad: "Elektrik Yükleri ve Elektrik Enerjisi", alt: ["Elektriklenme ve elektrik yükleri", "Elektroskop ve topraklama", "Elektrik enerjisinin dönüşümü", "Santraller ve enerji tasarrufu"], ay: 5, zorluk: 2 }
    ]},
    inkilap: { ad: "T.C. İnkılap Tarihi ve Atatürkçülük", soru: 10, dkSoru: 1.0, renk: "#c03221", konular: [
      { ad: "Bir Kahraman Doğuyor", alt: ["Avrupa'daki gelişmeler ve Osmanlı", "Mustafa Kemal'in çocukluk ve eğitimi", "Mustafa Kemal'in fikir hayatı", "Askeri hayatı ve ilk görevleri"], ay: 9, zorluk: 1 },
      { ad: "Millî Uyanış: Bağımsızlık Yolunda Atılan Adımlar", alt: ["I. Dünya Savaşı ve Osmanlı'nın durumu", "Mondros Ateşkes Antlaşması ve tepkiler", "Cemiyetler ve Kuvayımilliye hareketi", "Kongreler dönemi ve Amasya Genelgesi", "Misakımilli ve TBMM'nin açılması"], ay: 10, zorluk: 2 },
      { ad: "Millî Bir Destan: Ya İstiklal Ya Ölüm!", alt: ["Ayaklanmalar ve Sevr Antlaşması", "Doğu ve Güney cepheleri", "Batı cephesi savaşları", "Sakarya Meydan Savaşı ve Büyük Taarruz", "Mudanya'dan Lozan'a barış süreci"], ay: 12, zorluk: 2 },
      { ad: "Atatürkçülük ve Çağdaşlaşan Türkiye", alt: ["Siyasi alandaki inkılaplar", "Hukuk ve eğitim alanındaki yenilikler", "Ekonomi ve toplumsal alandaki inkılaplar", "Atatürk ilkeleri ve özellikleri"], ay: 2, zorluk: 2 },
      { ad: "Demokratikleşme Çabaları", alt: ["Çok partili hayata geçiş denemeleri", "Cumhuriyete yönelik tehditler"], ay: 4, zorluk: 1 },
      { ad: "Atatürk Dönemi Türk Dış Politikası", alt: ["Dış politikanın temel ilkeleri", "Lozan'dan kalan sorunlar", "Balkan Antantı ve Sadabat Paktı", "Montrö ve Hatay meselesi"], ay: 4, zorluk: 2 },
      { ad: "Atatürk'ün Ölümü ve Sonrası", alt: ["Atatürk'ün vefatı", "İkinci Dünya Savaşı ve Türkiye"], ay: 5, zorluk: 1 }
    ]},
    din: { ad: "Din Kültürü ve Ahlak Bilgisi", soru: 10, dkSoru: 0.9, renk: "#7768ae", konular: [
      { ad: "Kader İnancı", alt: ["Kader ve kaza", "İnsan iradesi ve sorumluluk", "Kaderle ilgili kavramlar"], ay: 9, zorluk: 2 },
      { ad: "Zekât ve Sadaka", alt: ["İslam'da yardımlaşma", "Zekât ve kimlere verilir", "Sadaka ve sadaka-i câriye"], ay: 11, zorluk: 1 },
      { ad: "Din ve Hayat", alt: ["Din, birey ve toplum", "Dinin korumayı amaçladığı değerler"], ay: 12, zorluk: 1 },
      { ad: "Hz. Muhammed'in Örnekliği", alt: ["Hz. Muhammed'in ahlaki özellikleri", "Peygamberlerin özellikleri", "Hz. Muhammed'in insanlara örnekliği"], ay: 2, zorluk: 1 },
      { ad: "Kur'an-ı Kerim ve Özellikleri", alt: ["Kur'an'ın ana konuları", "Kur'an'ın temel özellikleri", "Kur'an'ı anlama ve yorumlama"], ay: 4, zorluk: 1 }
    ]},
    ingilizce: { ad: "İngilizce", soru: 10, dkSoru: 0.9, renk: "#f4a259", konular: [
      { ad: "Friendship", alt: ["Accepting and refusing offers", "Describing personal traits", "Making invitations and requests"], ay: 9, zorluk: 1 },
      { ad: "Teen Life", alt: ["Expressing preferences and opinions", "Talking about daily routines", "Describing frequency of activities"], ay: 10, zorluk: 1 },
      { ad: "In the Kitchen", alt: ["Describing simple processes", "Stating steps of a recipe", "Kitchen tools and cooking verbs"], ay: 10, zorluk: 1 },
      { ad: "On the Phone", alt: ["Making phone calls and expressions", "Leaving and taking messages", "Booking tickets and reservations"], ay: 11, zorluk: 1 },
      { ad: "The Internet", alt: ["Internet habits and purposes", "Safety rules online", "Digital footprint and terms"], ay: 12, zorluk: 2 },
      { ad: "Adventures", alt: ["Extreme sports and preferences", "Expressing feelings and opinions", "Making comparisons about activities"], ay: 2, zorluk: 2 },
      { ad: "Tourism", alt: ["Holiday preferences and accommodation", "Asking about travel experiences", "Comparing historical places"], ay: 3, zorluk: 2 },
      { ad: "Chores", alt: ["Expressing obligations and rules", "Household chores and responsibilities", "Stating rules at home and school"], ay: 3, zorluk: 1 },
      { ad: "Science", alt: ["Talking about ongoing experiments", "Scientific achievements and tools", "Asking questions about science"], ay: 4, zorluk: 2 },
      { ad: "Natural Forces", alt: ["Natural disasters and precautions", "Expressing causes and effects", "Predicting future events"], ay: 5, zorluk: 2 }
    ]}
  }
};
if (typeof module !== "undefined") module.exports = globalThis.LGS;
