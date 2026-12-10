/* LGS Programım — arayüz mantığı */
(function () {
  "use strict";
  var L = window.LGS, M = window.PlanMotoru;
  var ANAHTAR = "lgsProgram_v1";
  var DERSLER = Object.keys(L.dersler);
  var GUN_AD = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  var GUN_KISA = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
  var AY_AD = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var KISA = { turkce: "Tür", matematik: "Mat", fen: "Fen", inkilap: "İnk", din: "Din", ingilizce: "İng" };
  var TUR_AD = { konu: "Konu", tekrar: "Tekrar", paragraf: "Paragraf", deneme: "Deneme", analiz: "Analiz", brans: "Branş", sinav: "Sınav" };
  var MOTIVASYON = [
    "Küçük adımlar, büyük fark.", "Bugün yaptığın, haziranda karşına çıkacak.", "Mükemmel olmak zorunda değilsin, devam etmek yeter.",
    "Bir soru daha. Sonra bir tane daha.", "Zor konular, en çok puan getirenlerdir.", "Dün yapamadıysan, bugün yeni bir gün.",
    "Odaklan, bitir, işaretle. Bu kadar.", "Her paragraf sorusu okuma hızını artırır.", "Yanlışların en iyi öğretmenin.",
    "Disiplin, motivasyonun bittiği yerde başlar.", "Telefonu uzağa koy, 25 dakika sadece sen ve sorular.", "Tekrar eden kazanır.",
    "Bugün kendinle yarış, başkasıyla değil.", "Az ama her gün, çok ama bazen'den iyidir.", "Hedefini hatırla ve başla.",
    "Bir konu bitti mi? Kendini tebrik et.", "Mola vermek de programın parçası.", "Sınav günü, bugünkü emeğinin karşılığını alacaksın.",
    "Anlamadığın yeri işaretle, yarın tekrar bak.", "Sakin ol, programa güven."
  ];

  /* ---------- durum ---------- */
  var S = yukle();
  function yukle() {
    try { var s = JSON.parse(localStorage.getItem(ANAHTAR)); if (s && s.ayar) return s; } catch (e) {}
    return { ayar: null, ilerleme: {}, adet: {}, denemeler: [] };
  }
  function kaydet() { localStorage.setItem(ANAHTAR, JSON.stringify(S)); }
  function seviye() { var l = S.lisans; return l && l.bitis >= iso(new Date()) ? l.seviye : 0; }
  function pro() { return seviye() >= 1; }
  function promax() { return seviye() >= 2; }
  function kilit(baslik, aciklama, ust) {
    var k = el("div", "kilit-karti");
    k.innerHTML = '<div class="kilit-ikon">' + (ust ? "👑" : "⭐") + "</div><div><strong>" + baslik + "</strong><p>" + aciklama + '</p></div><button type="button" class="btn btn-birincil btn-kucuk">' + (ust ? "Pro Max'a geç" : "Pro'ya geç") + "</button>";
    k.querySelector("button").onclick = function () { git("planlar"); };
    return k;
  }

  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function tarih(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function bugunIso() { return iso(new Date()); }
  function gunFark(a, b) { return Math.round((tarih(b) - tarih(a)) / 864e5); }
  function guzelTarih(s, gunlu) { var d = tarih(s); return d.getDate() + " " + AY_AD[d.getMonth()] + (gunlu ? " " + GUN_AD[d.getDay()] : ""); }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function kacis(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function dersAd(d) { return d === "genel" ? "Genel Deneme" : L.dersler[d].ad; }
  function dersRenk(d) { return d === "genel" ? "var(--vurgu)" : L.dersler[d].renk; }
  function bildir(m) { var b = $("bildirim"); b.textContent = m; b.classList.add("goster"); clearTimeout(bildir.t); bildir.t = setTimeout(function () { b.classList.remove("goster"); }, 2200); }

  /* ---------- plan ---------- */
  var PLAN = null, GUNLER = {};
  function planHesapla() {
    var a = Object.assign({}, S.ayar, { bugun: S.ayar.baslangic });
    PLAN = M.olustur(a, L, S.ilerleme);
    GUNLER = {};
    PLAN.gunler.forEach(function (g) { GUNLER[g.tarih] = g; });
    // alt konuları sırayla dağıt
    var gruplar = {};
    PLAN.gunler.forEach(function (g) { g.gorevler.forEach(function (x) { if (x.tur === "konu") (gruplar[x.ders + "|" + x.konu] = gruplar[x.ders + "|" + x.konu] || []).push(x); }); });
    Object.keys(gruplar).forEach(function (a) {
      var p = a.split("|"), k = (L.dersler[p[0]].konular.filter(function (z) { return z.ad === p[1]; })[0] || {}), alt = k.alt || [], liste = gruplar[a];
      liste.forEach(function (x, i) { var j = alt.length ? Math.min(alt.length - 1, Math.floor(i * alt.length / liste.length)) : -1; x.alt = j > -1 ? alt[j] : ""; x.ilkAlt = j > -1 && (i === 0 || liste[i - 1].alt !== x.alt); });
    });
    PLAN.gunler.forEach(function (g) {
      var d = tarih(g.tarih).getDay(), bas = (d === 0 || d === 6 ? S.ayar.saatHs : S.ayar.saatHi) || "";
      if (!bas) return;
      var m = +bas.split(":")[0] * 60 + +bas.split(":")[1], blok = 0;
      g.gorevler.forEach(function (x) {
        x.bas = m; m += x.dk; x.bit = m; blok += x.dk;
        if (blok >= 40) { m += 10; blok = 0; x.mola = true; }
      });
    });
  }
  function saat(m) { return ("0" + Math.floor(m / 60) % 24).slice(-2) + ":" + ("0" + m % 60).slice(-2); }
  function adimlar(g) {
    var n = soruSayisi(g), a = [];
    if (g.tur === "konu") {
      if (g.ilkAlt) a.push("Konu özetini oku ya da MEBİ'de konu anlatım videosunu izle (10-15 dk).");
      a.push("Önce " + Math.round(n * 0.4 / 5) * 5 + " kolay-orta soru çöz, takıldığın yerde özete dön.");
      a.push("Sonra " + (n - Math.round(n * 0.4 / 5) * 5) + " LGS tarzı yeni nesil soru çöz.");
      a.push("Yanlış ve boşlarının çözümüne bak, en öğreticisini yanlış defterine yaz.");
    } else if (g.tur === "tekrar") {
      a.push("Önce bu konudaki yanlış defteri notlarına 5 dk göz at.");
      a.push(n + " karışık soru çöz, süre tut.");
      a.push("Yine yanlış yaptığın soru tipini not al; bir sonraki tekrarda ona odaklan.");
    } else if (g.tur === "paragraf") {
      a.push("Soru başına ortalama 1 dakika hedefle, süre tut.");
      a.push("Önce soru kökünü, sonra paragrafı oku. Ana fikri bir cümleyle söyle.");
      a.push("Yanlışlarda paragrafa geri dön: cevabın kanıtı hangi cümlede?");
    } else if (g.tur === "deneme") {
      a.push("Gerçek sınav gibi: sözel 75 dk, 15 dk mola, sayısal 80 dk.");
      a.push("Telefonu başka odaya koy, optik form kullan.");
      a.push("Bitince netlerini Deneme ekranına gir ve yanlış yaptığın konuları işaretle.");
    } else if (g.tur === "analiz") {
      a.push("Son denemedeki tüm yanlış ve boşları tek tek çöz.");
      a.push("Her yanlışın sebebini yaz: bilgi eksiği mi, dikkat mi, süre mi?");
      a.push("Bilgi eksiği olan konuları Deneme ekranında işaretle; programına tekrar eklenir.");
    } else if (g.tur === "brans") {
      a.push(n + " soruluk branş denemesini süre tutarak çöz (soru başına ~1,5 dk).");
      a.push("Yanlışlarını konu konu ayır ve işaretle.");
    }
    return a;
  }
  function soruSayisi(g) { return S.adet[g.id] != null ? S.adet[g.id] : g.soru; }
  function bittiMi(g) { return S.ilerleme[g.id] != null; }

  /* ---------- ekran geçişi ---------- */
  function git(ad) {
    document.querySelectorAll(".ekran").forEach(function (s) { s.hidden = s.dataset.ekran !== ad; });
    $("sekmeler").hidden = ad === "kurulum"; document.body.dataset.ekran = ad;
    document.querySelectorAll(".sekme").forEach(function (b) { b.classList.toggle("aktif", b.dataset.git === ad); });
    ({ bugun: cizBugun, takvim: cizTakvim, ilerleme: cizIlerleme, deneme: cizDeneme, ayarlar: cizAyarlar, planlar: cizPlanlar, kurulum: function () {} })[ad]();
    window.scrollTo(0, 0);
  }
  document.querySelectorAll(".sekme").forEach(function (b) { b.addEventListener("click", function () { git(b.dataset.git); }); });

  /* ---------- kurulum sihirbazı ---------- */
  var K = null, adim = 0;
  function kurulumBaslat() {
    var a = S.ayar || {};
    K = {
      ad: a.ad || "", gunler: a.gunler || [1, 2, 3, 4, 5, 6, 0], haftaIciDk: a.haftaIciDk || 120, haftaSonuDk: a.haftaSonuDk || 240,
      yontem: a.netler ? "net" : "seviye", seviye: Object.assign({}, a.seviye || {}), netler: Object.assign({}, a.netler || {}),
      onden: !!a.onden, bitmisKonular: (a.bitmisKonular || []).slice(), saatHi: a.saatHi || "16:30", saatHs: a.saatHs || "10:00"
    };
    $("kSaatHi").value = K.saatHi; $("kSaatHs").value = K.saatHs;
    DERSLER.forEach(function (d) { if (!K.seviye[d]) K.seviye[d] = "orta"; });
    $("kAd").value = K.ad;
    var gc = $("kGunler"); gc.className = "gun-cigi"; gc.innerHTML = "";
    [1, 2, 3, 4, 5, 6, 0].forEach(function (g) {
      var b = el("button", "cip" + (K.gunler.indexOf(g) > -1 ? " secili" : ""), GUN_KISA[g]); b.type = "button";
      b.onclick = function () { var i = K.gunler.indexOf(g); if (i > -1) K.gunler.splice(i, 1); else K.gunler.push(g); b.classList.toggle("secili"); };
      gc.appendChild(b);
    });
    [["kHaftaIci", "haftaIciDk"], ["kHaftaSonu", "haftaSonuDk"]].forEach(function (p) {
      var r = $(p[0]); r.value = K[p[1]];
      var yaz = function () { K[p[1]] = +r.value; $(p[0] + "Deger").textContent = sureYaz(+r.value); };
      r.oninput = yaz; yaz();
    });
    var sv = $("kSeviyeler"); sv.innerHTML = "";
    DERSLER.forEach(function (d) {
      var f = el("div", "form-grup"); f.appendChild(el("label", null, '<span class="ders-nokta" style="background:' + dersRenk(d) + '"></span> ' + dersAd(d)));
      var g = el("div", "segment-grubu");
      [["zayif", "Zayıf"], ["orta", "Orta"], ["iyi", "İyi"]].forEach(function (s) {
        var b = el("button", "segment" + (K.seviye[d] === s[0] ? " secili" : ""), s[1]); b.type = "button";
        b.onclick = function () { K.seviye[d] = s[0]; g.querySelectorAll(".segment").forEach(function (x) { x.classList.remove("secili"); }); b.classList.add("secili"); };
        g.appendChild(b);
      });
      f.appendChild(g); sv.appendChild(f);
    });
    var nt = $("kNetler"); nt.innerHTML = "";
    DERSLER.forEach(function (d) {
      var f = el("div", "net-alani form-grup");
      f.innerHTML = '<label for="kn_' + d + '">' + dersAd(d) + ' <small>/ ' + L.dersler[d].soru + '</small></label><input class="girdi" type="number" step="0.25" min="0" max="' + L.dersler[d].soru + '" id="kn_' + d + '" value="' + (K.netler[d] != null ? K.netler[d] : "") + '">';
      nt.appendChild(f);
    });
    segmentBagla("kYontem", "yontem", function (v) { K.yontem = v; $("kSeviyeler").hidden = v !== "seviye"; $("kNetler").hidden = v !== "net"; }, K.yontem);
    segmentBagla("kOnden", "deger", function (v) { K.onden = v === "1"; }, K.onden ? "1" : "0");
    var kl = $("kKonular"); kl.innerHTML = "";
    DERSLER.forEach(function (d) {
      kl.appendChild(el("div", "ders-etiketi", '<span class="ders-nokta" style="background:' + dersRenk(d) + '"></span>' + dersAd(d)));
      L.dersler[d].konular.forEach(function (k) {
        if (k.hergun) return;
        var anahtar = d + "|" + k.ad, lb = el("label");
        lb.innerHTML = '<input type="checkbox"' + (K.bitmisKonular.indexOf(anahtar) > -1 ? " checked" : "") + "> " + kacis(k.ad);
        lb.querySelector("input").onchange = function (e) { var i = K.bitmisKonular.indexOf(anahtar); if (e.target.checked && i < 0) K.bitmisKonular.push(anahtar); if (!e.target.checked && i > -1) K.bitmisKonular.splice(i, 1); };
        kl.appendChild(lb);
      });
    });
    adim = 0; adimGoster(); git("kurulum");
  }
  function segmentBagla(id, attr, fn, secili) {
    var g = $(id);
    g.querySelectorAll(".segment").forEach(function (b) {
      b.classList.toggle("secili", b.dataset[attr] === secili);
      b.onclick = function () { g.querySelectorAll(".segment").forEach(function (x) { x.classList.remove("secili"); }); b.classList.add("secili"); fn(b.dataset[attr]); };
    });
    fn(secili);
  }
  function adimGoster() {
    document.querySelectorAll(".adim").forEach(function (a) { a.classList.toggle("aktif", +a.dataset.adim === adim); });
    var g = $("adimGostergesi"); g.innerHTML = "";
    for (var i = 0; i < 4; i++) g.appendChild(el("span", "adim-nokta" + (i <= adim ? " aktif" : "")));
    $("kGeri").style.visibility = adim === 0 ? "hidden" : "visible";
    $("kIleri").textContent = adim === 3 ? "Programımı oluştur" : "Devam";
  }
  $("kGeri").onclick = function () { if (adim > 0) { adim--; adimGoster(); } };
  $("kIleri").onclick = function () {
    if (adim === 0) { K.ad = $("kAd").value.trim(); if (!K.ad) { bildir("Adını yazar mısın?"); return; } }
    if (adim === 1 && !K.gunler.length) { bildir("En az bir gün seçmelisin."); return; }
    if (adim === 1) { K.saatHi = $("kSaatHi").value; K.saatHs = $("kSaatHs").value; }
    if (adim === 2 && K.yontem === "net") {
      var ok = true; K.netler = {};
      DERSLER.forEach(function (d) { var v = $("kn_" + d).value; if (v === "") ok = false; else K.netler[d] = Math.max(0, Math.min(L.dersler[d].soru, +v)); });
      if (!ok) { bildir("Her ders için netini gir."); return; }
    }
    if (adim < 3) { adim++; adimGoster(); return; }
    S.ayar = {
      ad: K.ad, gunler: K.gunler, haftaIciDk: K.haftaIciDk, haftaSonuDk: K.haftaSonuDk, seviye: K.seviye,
      netler: K.yontem === "net" ? K.netler : null, onden: K.onden, bitmisKonular: K.bitmisKonular,
      denemeGunu: 0, sinavTarihi: L.sinavTarihi, saatHi: K.saatHi, saatHs: K.saatHs, zayifKonular: (S.ayar && S.ayar.zayifKonular) || [], baslangic: (S.ayar && S.ayar.baslangic) || bugunIso()
    };
    if (!S.ayar.netler) delete S.ayar.netler;
    kaydet(); planHesapla(); bildir("Programın hazır!"); git("bugun");
  };
  function sureYaz(dk) { var s = Math.floor(dk / 60), d = dk % 60; return ((s ? s + " sa " : "") + (d ? d + " dk" : "")).trim(); }

  /* ---------- bugün ---------- */
  function gorevKarti(g, tarihS, kucuk) {
    var k = el("div", (kucuk ? "takvim-gorev" : "gorev-karti") + (bittiMi(g) ? " tamam" : ""));
    k.style.setProperty("--ders-rengi", dersRenk(g.ders));
    var bitti = bittiMi(g), sayi = soruSayisi(g);
    var meta = g.tur === "deneme" ? (g.soru || 90) + " soru · " + g.dk + " dk" : g.tur === "analiz" ? g.dk + " dk" : sayi + " soru · " + g.dk + " dk";
    if (kucuk) {
      k.innerHTML = '<span class="ders-nokta" style="background:' + dersRenk(g.ders) + '"></span><span><strong>' + kacis(dersAd(g.ders)) + "</strong> · " + kacis(pro() && g.alt ? g.alt : g.konu) + '</span><span class="gorev-meta">' + meta + "</span>";
      if (tarihS < bugunIso() && !bitti) k.classList.add("gecmis-eksik");
      return k;
    }
    var onay = el("button", "onay-kutusu"); onay.type = "button"; onay.setAttribute("aria-pressed", bitti); onay.setAttribute("aria-label", "Tamamlandı olarak işaretle");
    onay.onclick = function () {
      if (bittiMi(g)) delete S.ilerleme[g.id]; else S.ilerleme[g.id] = soruSayisi(g);
      kaydet(); cizBugun(); if (window.EK) EK.rozetKontrol();
    };
    var bilgi = el("div", "gorev-bilgi");
    var ad = pro() ? adimlar(g) : [];
    bilgi.innerHTML = '<div class="ders-etiketi">' + (g.bas != null && pro() ? '<span class="saat">' + saat(g.bas) + "–" + saat(g.bit) + "</span> " : "") + kacis(dersAd(g.ders)) + ' <span class="rozet">' + (TUR_AD[g.tur] || g.tur) + '</span></div><div class="gorev-konu">' + kacis(g.konu) + '</div>' +
      (g.alt ? (pro() ? '<div class="gorev-alt">' + kacis(g.alt) + "</div>" : '<div class="gorev-alt kilitli">🔒 Alt konu ve çalışma adımları Pro\'da</div>') : "") + '<div class="gorev-meta">' + meta + (g.not && g.tur !== "konu" ? " · " + kacis(g.not) : "") + "</div>" +
      (ad.length ? '<details class="gorev-adimlar"><summary>Nasıl çalışmalıyım?</summary><ol>' + ad.map(function (x) { return "<li>" + kacis(x) + "</li>"; }).join("") + "</ol></details>" : "") +
      (g.mola && pro() ? '<div class="mola-notu">Sonra 10 dk mola ☕</div>' : "");
    k.appendChild(onay); k.appendChild(bilgi);
    if (g.soru > 0 && g.tur !== "deneme" && !bitti) {
      var is = el("div", "gorev-islem");
      var eksi = el("button", "adet-btn", "−"), arti = el("button", "adet-btn", "+");
      eksi.type = arti.type = "button"; eksi.setAttribute("aria-label", "Azalt"); arti.setAttribute("aria-label", "Artır");
      eksi.onclick = function () { S.adet[g.id] = Math.max(5, soruSayisi(g) - 5); kaydet(); cizBugun(); };
      arti.onclick = function () { S.adet[g.id] = soruSayisi(g) + 5; kaydet(); cizBugun(); };
      is.appendChild(eksi); is.appendChild(arti); k.appendChild(is);
    }
    return k;
  }
  function halka(oran) {
    var r = 26, c = 2 * Math.PI * r;
    return '<svg viewBox="0 0 64 64" width="64" height="64"><circle class="halka-arka" cx="32" cy="32" r="' + r + '"/><circle class="halka-on" cx="32" cy="32" r="' + r + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - oran)).toFixed(1) + '" transform="rotate(-90 32 32)"/></svg><span class="halka-metin">%' + Math.round(oran * 100) + "</span>";
  }
  function cizBugun() {
    var b = bugunIso(), saat = new Date().getHours();
    var selam = saat < 6 ? "İyi geceler" : saat < 12 ? "Günaydın" : saat < 18 ? "İyi günler" : "İyi akşamlar";
    $("bSelam").textContent = selam + ", " + S.ayar.ad;
    $("bTarih").textContent = guzelTarih(b, true);
    var kalan = gunFark(b, S.ayar.sinavTarihi);
    $("bKalan").textContent = kalan > 0 ? kalan + " gün" : kalan === 0 ? "Bugün sınav günü" : "Sınav tamamlandı";
    $("bSinav").textContent = "LGS · " + guzelTarih(S.ayar.sinavTarihi);
    var gun = GUNLER[b], liste = $("bGorevler"); liste.innerHTML = "";
    var gorevler = gun ? gun.gorevler : [];
    var biten = gorevler.filter(bittiMi).length;
    $("bHalka").innerHTML = halka(gorevler.length ? biten / gorevler.length : 0);
    var idx = (tarih(b) - new Date(2026, 0, 1)) / 864e5 | 0;
    if (!gun || gun.tur === "tatil") {
      $("bMotivasyon").textContent = "Bugün dinlenme günün. Yarın kaldığımız yerden devam.";
    } else if (gorevler.length && biten === gorevler.length) {
      $("bMotivasyon").textContent = "";
      liste.appendChild(el("div", "tebrik-karti", "<strong>Bugünü bitirdin 👏</strong><span>" + gorevler.reduce(function (t, g) { return t + (S.ilerleme[g.id] || 0); }, 0) + " soru çözdün. Yarın görüşürüz.</span>"));
    } else {
      $("bMotivasyon").textContent = "Bugün " + gorevler.length + " görev. " + MOTIVASYON[((idx % MOTIVASYON.length) + MOTIVASYON.length) % MOTIVASYON.length];
    }
    gorevler.forEach(function (g) { liste.appendChild(gorevKarti(g, b)); });
    if (!pro() && gorevler.length) liste.appendChild(kilit("Programını bir üst seviyeye taşı", "Alt konular, adım adım çalışma rehberi, saatli günlük plan ve sınava kadar tam takvim Pro'da."));
  }

  /* ---------- pomodoro ---------- */
  var P = { kalan: 1500, calisiyor: false, mola: false, t: null };
  function pYaz() { var m = Math.floor(P.kalan / 60), s = P.kalan % 60; $("pSure").textContent = ("0" + m).slice(-2) + ":" + ("0" + s).slice(-2); $("pDurum").textContent = P.mola ? "Mola · biraz nefes al" : "Odak zamanı · telefonu uzağa koy"; $("pBaslat").textContent = P.calisiyor ? "Duraklat" : "Başlat"; }
  $("pBaslat").onclick = function () {
    P.calisiyor = !P.calisiyor;
    if (P.calisiyor) P.t = setInterval(function () {
      if (--P.kalan <= 0) { P.mola = !P.mola; P.kalan = P.mola ? 300 : 1500; bildir(P.mola ? "Harika! 5 dakika mola." : "Mola bitti, devam!"); try { navigator.vibrate && navigator.vibrate(300); } catch (e) {} }
      pYaz();
    }, 1000); else clearInterval(P.t);
    pYaz();
  };
  $("pSifirla").onclick = function () { clearInterval(P.t); P = { kalan: 1500, calisiyor: false, mola: false, t: null }; pYaz(); };

  /* ---------- takvim ---------- */
  function cizTakvim() {
    var b = bugunIso(), kap = $("tHaftalar"); kap.innerHTML = "";
    $("tOzet").textContent = PLAN.ozet.calismaGunu + " çalışma günü · " + PLAN.ozet.toplamSoru.toLocaleString("tr-TR") + " soru · " + PLAN.ozet.denemeSayisi + " deneme";
    var hafta = null, sayac = 0, sinir = pro() ? "9999" : iso(new Date(Date.now() + 6 * 864e5));
    PLAN.gunler.forEach(function (g) {
      if (g.tarih > sinir) return;
      var d = tarih(g.tarih);
      if (!hafta || d.getDay() === 1) {
        hafta = el("div", "takvim-hafta");
        hafta.appendChild(el("div", "hafta-basligi", guzelTarih(g.tarih) + " haftası"));
        kap.appendChild(hafta); sayac++;
      }
      var gun = el("div", "takvim-gunu" + (g.tarih === b ? " bugun acik" : "") + (g.tur === "tatil" ? " tatil" : ""));
      if (hafta.children.length === 1) gun.style.gridColumnStart = ((d.getDay() + 6) % 7) + 1;
      var biten = g.gorevler.filter(bittiMi).length;
      var bas = el("button", "takvim-gunu-baslik", '<span class="gun-adi">' + GUN_AD[d.getDay()] + " · " + guzelTarih(g.tarih) + '</span><span class="gorev-meta">' +
        (g.tur === "tatil" ? "Dinlenme" : g.tur === "sinav" ? "LGS 🎯" : biten + "/" + g.gorevler.length + " · " + g.toplamDk + " dk") + "</span>");
      bas.type = "button"; bas.onclick = function () { gun.classList.toggle("acik"); };
      var lst = el("div", "takvim-gorevleri");
      g.gorevler.forEach(function (x) { lst.appendChild(gorevKarti(x, g.tarih, true)); });
      gun.appendChild(bas); gun.appendChild(lst); hafta.appendChild(gun);
    });
    if (!pro()) kap.appendChild(kilit("Sınava kadar tüm takvimin hazır", "Ücretsiz sürümde önümüzdeki 7 günü görürsün. " + PLAN.ozet.calismaGunu + " günlük programın tamamı Pro'da."));
    var bg = kap.querySelector(".bugun"); if (bg) setTimeout(function () { bg.scrollIntoView({ block: "center" }); }, 50);
  }
  $("tYenidenHesapla").onclick = function () { S.ayar.baslangic = bugunIso(); kaydet(); planHesapla(); bildir("Program bugünden itibaren yeniden hesaplandı."); cizTakvim(); };

  /* ---------- ilerleme ---------- */
  function cizIlerleme() {
    var toplam = 0, gunSet = {};
    Object.keys(S.ilerleme).forEach(function (id) { toplam += S.ilerleme[id] || 0; });
    PLAN.gunler.forEach(function (g) { if (g.gorevler.some(bittiMi)) gunSet[g.tarih] = 1; });
    var seri = 0, d = new Date(); if (!gunSet[iso(d)]) d.setDate(d.getDate() - 1);
    while (gunSet[iso(d)]) { seri++; d.setDate(d.getDate() - 1); }
    var ist = [[toplam.toLocaleString("tr-TR"), "çözülen soru"], [seri + " gün", "seri"], [S.denemeler.length, "deneme"], [Math.max(0, gunFark(bugunIso(), S.ayar.sinavTarihi)), "gün kaldı"]];
    $("iIstatistik").innerHTML = ist.map(function (x) { return '<div class="istatistik"><strong>' + x[0] + "</strong><span>" + x[1] + "</span></div>"; }).join("");
    // ders bazında konu ilerlemesi
    var plan = {}, yapilan = {};
    PLAN.gunler.forEach(function (g) { g.gorevler.forEach(function (x) {
      if (x.tur !== "konu") return; var a = x.ders + "|" + x.konu;
      plan[a] = (plan[a] || 0) + x.soru; if (bittiMi(x)) yapilan[a] = (yapilan[a] || 0) + (S.ilerleme[x.id] || x.soru);
    }); });
    var kap = $("iDersler"); kap.innerHTML = "";
    DERSLER.forEach(function (ders) {
      var kart = el("div", "kart"); var tp = 0, ty = 0, satirlar = "";
      L.dersler[ders].konular.forEach(function (k) {
        var a = ders + "|" + k.ad, p = plan[a] || 0, y = yapilan[a] || 0;
        var oran = S.ayar.bitmisKonular.indexOf(a) > -1 ? 1 : p ? Math.min(1, y / p) : 0;
        tp += 1; ty += oran;
        satirlar += '<div class="ilerleme-satiri"><div class="ilerleme-satiri-ust"><span>' + kacis(k.ad) + "</span><span>%" + Math.round(oran * 100) + '</span></div><div class="ilerleme-cubugu"><div class="ilerleme-dolu" style="width:' + (oran * 100) + "%;background:" + dersRenk(ders) + '"></div></div></div>';
      });
      kart.innerHTML = '<h2><span class="ders-nokta" style="background:' + dersRenk(ders) + '"></span> ' + dersAd(ders) + ' <small class="gorev-meta">%' + Math.round(ty / tp * 100) + "</small></h2>" + satirlar;
      kap.appendChild(kart);
    });
    var gk = $("iGrafik").parentNode, eski = gk.querySelector(".kilit-karti"); if (eski) eski.remove();
    $("iGrafik").hidden = !pro(); $("iGrafikNot").hidden = !pro();
    if (pro()) cizGrafik(); else gk.appendChild(kilit("Net gelişim grafiği", "Denemelerindeki net değişimini ders ders grafikte gör."));
    if (window.EK) EK.ilerleme();
  }
  function cizGrafik() {
    var cv = $("iGrafik"), ctx = cv.getContext("2d"), w = cv.clientWidth || 320, h = 220, dpr = window.devicePixelRatio || 1;
    cv.width = w * dpr; cv.height = h * dpr; ctx.scale(dpr, dpr); ctx.clearRect(0, 0, w, h);
    var css = getComputedStyle(document.documentElement), cizgi = css.getPropertyValue("--cizgi") || "#ececec", ikincil = css.getPropertyValue("--ikincil") || "#6b7280", vurgu = css.getPropertyValue("--vurgu") || "#0f766e";
    var ds = S.denemeler.slice().sort(function (a, b) { return a.tarih < b.tarih ? -1 : 1; });
    if (ds.length < 2) { $("iGrafikNot").textContent = ds.length ? "Grafik için bir deneme daha ekle." : "İlk denemeni ekleyince gelişimin burada görünecek."; }
    else $("iGrafikNot").textContent = "Kalın çizgi toplam net (90 üzerinden), ince çizgiler dersler.";
    var sol = 32, alt = 22, ust = 10, sag = 10, gw = w - sol - sag, gh = h - alt - ust;
    ctx.font = "11px system-ui"; ctx.fillStyle = ikincil; ctx.strokeStyle = cizgi; ctx.lineWidth = 1;
    [0, 30, 60, 90].forEach(function (v) { var y = ust + gh - v / 90 * gh; ctx.beginPath(); ctx.moveTo(sol, y); ctx.lineTo(w - sag, y); ctx.stroke(); ctx.fillText(v, 6, y + 4); });
    if (!ds.length) return;
    function x(i) { return sol + (ds.length === 1 ? gw / 2 : i / (ds.length - 1) * gw); }
    DERSLER.forEach(function (d) {
      ctx.strokeStyle = L.dersler[d].renk; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.5; ctx.beginPath();
      ds.forEach(function (o, i) { var y = ust + gh - (o.netler[d] / L.dersler[d].soru) * gh * (L.dersler[d].soru / 90) * 4.5; i ? ctx.lineTo(x(i), y) : ctx.moveTo(x(i), y); });
      ctx.stroke();
    });
    ctx.globalAlpha = 1; ctx.strokeStyle = vurgu; ctx.lineWidth = 3; ctx.beginPath();
    ds.forEach(function (o, i) { var y = ust + gh - o.toplam / 90 * gh; i ? ctx.lineTo(x(i), y) : ctx.moveTo(x(i), y); });
    ctx.stroke(); ctx.fillStyle = vurgu;
    ds.forEach(function (o, i) { var y = ust + gh - o.toplam / 90 * gh; ctx.beginPath(); ctx.arc(x(i), y, 3.5, 0, 7); ctx.fill(); });
    ctx.fillStyle = ikincil;
    ds.forEach(function (o, i) { if (ds.length < 8 || i % 2 === 0) { var t = tarih(o.tarih); ctx.fillText(t.getDate() + "/" + (t.getMonth() + 1), x(i) - 12, h - 6); } });
  }

  /* ---------- deneme ---------- */
  function cizDeneme() {
    $("dTarih").value = bugunIso();
    var kap = $("dDersler"); kap.innerHTML = "";
    DERSLER.forEach(function (d) {
      var s = el("div", "deneme-satiri");
      s.innerHTML = '<span><span class="ders-nokta" style="background:' + dersRenk(d) + '"></span> ' + dersAd(d) + ' <small class="gorev-meta">/' + L.dersler[d].soru + '</small></span>' +
        '<input class="girdi" type="number" min="0" max="' + L.dersler[d].soru + '" placeholder="D" aria-label="' + dersAd(d) + ' doğru" id="dD_' + d + '">' +
        '<input class="girdi" type="number" min="0" max="' + L.dersler[d].soru + '" placeholder="Y" aria-label="' + dersAd(d) + ' yanlış" id="dY_' + d + '">' +
        '<strong id="dN_' + d + '">0</strong>';
      kap.appendChild(s);
    });
    kap.oninput = netHesapla; netHesapla();
    var zk = $("dKonular"); zk.innerHTML = ""; DENEME_ZAYIF = [];
    if (!pro()) { zk.appendChild(kilit("Yanlış konularına otomatik tekrar", "İşaretlediğin konular 2, 6 ve 14 gün sonra programına ekstra tekrar olarak eklenir.")); } else {
    var ayNo = new Date().getMonth() + 1, sira = function (a) { return a >= 9 ? a - 9 : a + 3; };
    DERSLER.forEach(function (d) {
      var ks = L.dersler[d].konular.filter(function (k) { return !k.hergun && sira(k.ay) <= sira(ayNo); });
      if (!ks.length) return;
      zk.appendChild(el("div", "ders-etiketi", '<span class="ders-nokta" style="background:' + dersRenk(d) + '"></span>' + dersAd(d)));
      var sat = el("div", "gun-cigi");
      ks.forEach(function (k) {
        var b = el("button", "cip", kacis(k.ad)); b.type = "button";
        b.onclick = function () { var a = d + "|" + k.ad, i = DENEME_ZAYIF.indexOf(a); if (i > -1) DENEME_ZAYIF.splice(i, 1); else DENEME_ZAYIF.push(a); b.classList.toggle("secili"); };
        sat.appendChild(b);
      });
      zk.appendChild(sat);
    });
    }
    var ls = $("dListe"); ls.innerHTML = S.denemeler.length ? "" : '<p class="alt-not">Henüz deneme yok.</p>';
    S.denemeler.slice().sort(function (a, b) { return a.tarih < b.tarih ? 1 : -1; }).forEach(function (o) {
      ls.appendChild(el("div", "deneme-satiri", "<span>" + guzelTarih(o.tarih) + "</span><span class=\"gorev-meta\">" + DERSLER.map(function (d) { return KISA[d] + " " + o.netler[d]; }).join(" · ") + "</span><strong>" + o.toplam + "</strong>"));
    });
  }
  var DENEME_ZAYIF = [];
  function netHesapla() {
    var t = 0, netler = {};
    DERSLER.forEach(function (d) {
      var max = L.dersler[d].soru, D = Math.min(max, Math.max(0, +$("dD_" + d).value || 0)), Y = Math.min(max - D, Math.max(0, +$("dY_" + d).value || 0));
      var n = Math.max(0, Math.round((D - Y / 3) * 100) / 100); netler[d] = n; t += n; $("dN_" + d).textContent = n;
    });
    $("dToplam").textContent = Math.round(t * 100) / 100;
    return { netler: netler, toplam: Math.round(t * 100) / 100 };
  }
  $("dKaydet").onclick = function () {
    var n = netHesapla();
    if (!pro() && S.denemeler.length >= 3) { bildir("Ücretsiz sürümde en fazla 3 deneme kaydedebilirsin."); git("planlar"); return; }
    if (!n.toplam && !DERSLER.some(function (d) { return $("dD_" + d).value; })) { bildir("Önce doğru ve yanlışlarını gir."); return; }
    S.denemeler.push({ tarih: $("dTarih").value || bugunIso(), netler: n.netler, toplam: n.toplam });
    var tarihD = $("dTarih").value || bugunIso();
    S.ayar.zayifKonular = (S.ayar.zayifKonular || []).concat(DENEME_ZAYIF.map(function (a) { return { anahtar: a, tarih: tarihD }; }));
    if ($("dGuncelle").checked) { S.ayar.netler = n.netler; }
    if ($("dGuncelle").checked || DENEME_ZAYIF.length) { S.ayar.baslangic = bugunIso(); planHesapla(); }
    kaydet(); bildir("Deneme kaydedildi. Toplam net: " + n.toplam); cizDeneme(); if (window.EK) EK.rozetKontrol();
  };

  /* ---------- planlar ---------- */
  function cizPlanlar() {
    var F = LISANS.FIYAT, sv = seviye();
    var satir = function (a, b, c, d) { return "<tr><td>" + a + "</td><td>" + b + "</td><td>" + c + "</td><td>" + d + "</td></tr>"; };
    var e = "✓", h = '<span class="yok">—</span>';
    $("plDurum").innerHTML = sv ? "Şu an <strong>" + (sv === 2 ? "Pro Max" : "Pro") + "</strong> kullanıyorsun · " + guzelTarih(S.lisans.bitis) + " tarihine kadar geçerli." : "Şu an <strong>ücretsiz</strong> sürümü kullanıyorsun.";
    $("plTablo").innerHTML = "<thead><tr><th></th><th>Ücretsiz</th><th>Pro</th><th>Pro Max</th></tr></thead><tbody>" +
      satir("Kişisel günlük program", e, e, e) + satir("Takvim", "7 gün", "Sınava kadar", "Sınava kadar") +
      satir("Alt konular ve çalışma adımları", h, e, e) + satir("Saatli günlük plan", h, e, e) +
      satir("Deneme kaydı", "3 deneme", "Sınırsız", "Sınırsız") + satir("Net gelişim grafiği", h, e, e) +
      satir("Yanlış konulara otomatik tekrar", h, e, e) + satir("Yanlış defteri (fotoğraflı)", h, e, e) + satir("Haftalık program yazdırma", h, e, e) +
      satir("Rozetler", e, e, e) + satir("Veli raporu (WhatsApp)", h, h, e) + satir("Zayıf konu haritası", h, h, e) + "</tbody>";
    $("plProFiyat").textContent = F.pro; $("plProSezon").textContent = F.proSezon;
    $("plMaxFiyat").textContent = F.promax; $("plMaxSezon").textContent = F.promaxSezon;
    [["plProAl", "pro"], ["plProSezonAl", "proSezon"], ["plMaxAl", "promax"], ["plMaxSezonAl", "promaxSezon"]].forEach(function (x) {
      var u = LISANS.SATIN_AL[x[1]], b = $(x[0]); if (u) { b.href = u; b.hidden = false; } else b.hidden = true;
    });
  }
  $("plKodBtn").onclick = function () {
    LISANS.dogrula($("plKod").value).then(function (l) {
      S.lisans = l; kaydet(); bildir((l.seviye === 2 ? "Pro Max" : "Pro") + " açıldı! 🎉"); git("bugun");
    }, function (m) { bildir(m); });
  };

  /* ---------- ayarlar ---------- */
  function cizAyarlar() {
    var a = S.ayar;
    $("aBilgi").textContent = a.ad + " · haftada " + a.gunler.length + " gün · hafta içi " + sureYaz(a.haftaIciDk) + ", hafta sonu " + sureYaz(a.haftaSonuDk) + " · program başlangıcı " + guzelTarih(a.baslangic);
    var s = $("aHafta"); s.innerHTML = "";
    PLAN.gunler.forEach(function (g, i) {
      var d = tarih(g.tarih);
      if (i === 0 || d.getDay() === 1) { var o = el("option", null, guzelTarih(g.tarih) + " haftası"); o.value = g.tarih; if (g.tarih <= bugunIso()) o.selected = true; s.appendChild(o); }
    });
  }
  $("aDuzenle").onclick = kurulumBaslat;
  $("aPlanlar").onclick = function () { git("planlar"); };
  var _cizAyarlar = cizAyarlar; cizAyarlar = function () { _cizAyarlar(); if (window.EK) EK.ayarlar(); };
  $("aYazdir").onclick = function () {
    if (!pro()) { git("planlar"); return; }
    var bas = $("aHafta").value, gunler = [], i = PLAN.gunler.findIndex(function (g) { return g.tarih === bas; });
    for (var j = i; j < PLAN.gunler.length && gunler.length < 7; j++) { if (j > i && tarih(PLAN.gunler[j].tarih).getDay() === 1) break; gunler.push(PLAN.gunler[j]); }
    var enCok = Math.max.apply(null, gunler.map(function (g) { return g.gorevler.length; }));
    var h = '<div class="yazdirma-basligi"><h1>' + kacis(S.ayar.ad) + " · LGS Haftalık Program</h1><p>" + guzelTarih(gunler[0].tarih) + " – " + guzelTarih(gunler[gunler.length - 1].tarih) + " · LGS'ye " + gunFark(gunler[0].tarih, S.ayar.sinavTarihi) + ' gün</p></div><table class="haftalik-tablo"><thead><tr>';
    gunler.forEach(function (g) { h += "<th>" + GUN_AD[tarih(g.tarih).getDay()] + "<br><small>" + guzelTarih(g.tarih) + "</small></th>"; });
    h += "</tr></thead><tbody>";
    for (var r = 0; r < enCok; r++) {
      h += '<tr class="gorev-satiri">';
      gunler.forEach(function (g) { var x = g.gorevler[r]; h += "<td>" + (x ? '<span class="ders-nokta" style="background:' + dersRenk(x.ders) + '"></span> <strong>' + kacis(dersAd(x.ders)) + "</strong><br>" + kacis(x.konu) + "<br><small>" + (x.soru ? soruSayisi(x) + " soru · " : "") + x.dk + " dk ☐</small>" : "") + "</td>"; });
      h += "</tr>";
    }
    $("yazdirmaAlani").innerHTML = h + "</tbody></table>";
    window.print();
  };
  $("aIndir").onclick = function () {
    var a = el("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: "application/json" }));
    a.download = "lgs-programim-yedek-" + bugunIso() + ".json"; a.click();
  };
  $("aYukle").onchange = function (e) {
    var f = e.target.files[0]; if (!f) return;
    f.text().then(function (t) { try { var s = JSON.parse(t); if (!s.ayar) throw 0; S = s; kaydet(); planHesapla(); bildir("Yedek yüklendi."); git("bugun"); } catch (er) { bildir("Bu dosya geçerli bir yedek değil."); } });
  };
  $("aSifirla").onclick = function () {
    if (!confirm("Tüm programın, ilerlemen ve denemelerin silinecek. Emin misin?")) return;
    localStorage.removeItem(ANAHTAR); S = yukle(); kurulumBaslat();
  };

  /* ---------- başlat ---------- */
  if (S.ayar) { planHesapla(); git("bugun"); } else kurulumBaslat();
  window.__lgs = { pro: pro, promax: promax, kilit: kilit, S: function () { return S; }, plan: function () { return PLAN; }, git: git, kaydet: kaydet, bildir: bildir, bittiMi: bittiMi, dersAd: dersAd, dersRenk: dersRenk, guzelTarih: guzelTarih, iso: iso, tarih: tarih, bugunIso: bugunIso, kacis: kacis, el: el, soruSayisi: soruSayisi, gunFark: gunFark };
  if (window.EK) EK.basla();
})();
