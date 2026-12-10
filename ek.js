/* LGS Programım — rozetler, yanlış defteri, veli raporu */
window.EK = (function () {
  "use strict";
  var A, L = window.LGS, DERSLER = Object.keys(L.dersler);
  function S() { return A.S(); }
  function $(id) { return document.getElementById(id); }

  /* ---------- istatistik ---------- */
  function istatistik() {
    var s = S(), plan = A.plan(), toplam = 0, gunSet = {}, gorev = 0;
    Object.keys(s.ilerleme).forEach(function (id) { toplam += s.ilerleme[id] || 0; gorev++; });
    plan.gunler.forEach(function (g) { if (g.gorevler.some(A.bittiMi)) gunSet[g.tarih] = 1; });
    var seri = 0, enUzun = 0, d = new Date(); if (!gunSet[A.iso(d)]) d.setDate(d.getDate() - 1);
    while (gunSet[A.iso(d)]) { seri++; d.setDate(d.getDate() - 1); }
    var tum = Object.keys(gunSet).sort(), say = 0, onceki = null;
    tum.forEach(function (t) { say = onceki && A.gunFark(onceki, t) === 1 ? say + 1 : 1; enUzun = Math.max(enUzun, say); onceki = t; });
    var tamGun = plan.gunler.filter(function (g) { return g.gorevler.length && g.gorevler.every(A.bittiMi); }).length;
    var ds = s.denemeler.slice().sort(function (a, b) { return a.tarih < b.tarih ? -1 : 1; });
    var artis = ds.length > 1 ? ds[ds.length - 1].toplam - ds[0].toplam : 0;
    return { toplam: toplam, gorev: gorev, seri: seri, enUzun: Math.max(enUzun, seri), tamGun: tamGun, deneme: ds.length, artis: artis, enIyi: ds.reduce(function (m, o) { return Math.max(m, o.toplam); }, 0), defter: (s.defter || []).length };
  }

  /* ---------- rozetler ---------- */
  var ROZETLER = [
    ["ilk", "🌱", "İlk adım", "İlk görevini tamamla", function (i) { return i.gorev >= 1; }],
    ["gun1", "✅", "Tam gün", "Bir günün tüm görevlerini bitir", function (i) { return i.tamGun >= 1; }],
    ["seri3", "🔥", "3 gün seri", "3 gün üst üste çalış", function (i) { return i.enUzun >= 3; }],
    ["seri7", "⚡", "1 hafta seri", "7 gün üst üste çalış", function (i) { return i.enUzun >= 7; }],
    ["seri30", "🏆", "Bir ay seri", "30 gün üst üste çalış", function (i) { return i.enUzun >= 30; }],
    ["s100", "💯", "100 soru", "Toplam 100 soru çöz", function (i) { return i.toplam >= 100; }],
    ["s1000", "🎯", "1.000 soru", "Toplam 1.000 soru çöz", function (i) { return i.toplam >= 1000; }],
    ["s5000", "🚀", "5.000 soru", "Toplam 5.000 soru çöz", function (i) { return i.toplam >= 5000; }],
    ["d1", "📝", "İlk deneme", "İlk denemeni kaydet", function (i) { return i.deneme >= 1; }],
    ["d10", "📚", "10 deneme", "10 deneme kaydet", function (i) { return i.deneme >= 10; }],
    ["art10", "📈", "+10 net", "İlk denemene göre 10 net artır", function (i) { return i.artis >= 10; }],
    ["n70", "⭐", "70 net", "Bir denemede 70 net yap", function (i) { return i.enIyi >= 70; }],
    ["n85", "👑", "85 net", "Bir denemede 85 net yap", function (i) { return i.enIyi >= 85; }],
    ["defter", "📒", "Defterci", "Yanlış defterine 10 not ekle", function (i) { return i.defter >= 10; }]
  ];
  function rozetKontrol() {
    var s = S(), i = istatistik(); s.rozetler = s.rozetler || {};
    ROZETLER.forEach(function (r) {
      if (!s.rozetler[r[0]] && r[4](i)) { s.rozetler[r[0]] = A.bugunIso(); A.bildir(r[1] + " Yeni rozet: " + r[2]); }
    });
    A.kaydet();
  }
  function rozetKarti() {
    var s = S(), kart = A.el("div", "kart"), kazanilan = Object.keys(s.rozetler || {}).length;
    kart.innerHTML = "<h2>Rozetler <small class=\"gorev-meta\">" + kazanilan + "/" + ROZETLER.length + "</small></h2>";
    var iz = A.el("div", "rozet-izgara");
    ROZETLER.forEach(function (r) {
      var var_ = s.rozetler && s.rozetler[r[0]];
      iz.appendChild(A.el("div", "rozet-kutu" + (var_ ? " kazanildi" : ""), '<span class="rozet-ikon">' + r[1] + "</span><strong>" + r[2] + "</strong><small>" + (var_ ? A.guzelTarih(var_) : r[3]) + "</small>"));
    });
    kart.appendChild(iz);
    return kart;
  }

  /* ---------- yanlış defteri ---------- */
  function fotoKucult(dosya) {
    return new Promise(function (ok) {
      var img = new Image(), r = new FileReader();
      r.onload = function () { img.src = r.result; };
      img.onload = function () {
        var o = Math.min(1, 720 / Math.max(img.width, img.height)), c = document.createElement("canvas");
        c.width = img.width * o; c.height = img.height * o; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        ok(c.toDataURL("image/jpeg", 0.6));
      };
      r.readAsDataURL(dosya);
    });
  }
  function defterKarti() {
    var s = S(); s.defter = s.defter || [];
    var kart = A.el("div", "kart"), filtre = defterKarti.filtre || "";
    kart.innerHTML = '<h2>Yanlış defterim <small class="gorev-meta">' + s.defter.length + " not</small></h2>" +
      '<p class="alt-not" style="text-align:left">Yanlış yaptığın soruyu ve doğru çözüm yolunu kısaca yaz. Tekrar günlerinde önce buraya bak.</p>' +
      '<div class="defter-form"><select class="girdi" id="yfDers">' + DERSLER.map(function (d) { return '<option value="' + d + '">' + A.dersAd(d) + "</option>"; }).join("") + "</select>" +
      '<select class="girdi" id="yfKonu"></select>' +
      '<textarea class="girdi" id="yfNot" rows="3" placeholder="Örn. Kareköklü sayıları toplarken önce kök içini sadeleştirmeyi unuttum."></textarea>' +
      '<div class="buton-satiri"><label class="btn btn-ikincil btn-kucuk">📷 Fotoğraf ekle<input type="file" accept="image/*" capture="environment" id="yfFoto" hidden></label><span class="gorev-meta" id="yfFotoAd"></span>' +
      '<button type="button" class="btn btn-birincil btn-kucuk" id="yfEkle">Deftere ekle</button></div></div>' +
      '<div class="gun-cigi defter-filtre" id="yfFiltre"></div><div id="yfListe"></div>';
    var foto = null;
    function konular() { var d = kart.querySelector("#yfDers").value; kart.querySelector("#yfKonu").innerHTML = L.dersler[d].konular.map(function (k) { return "<option>" + A.kacis(k.ad) + "</option>"; }).join(""); }
    kart.querySelector("#yfDers").onchange = konular; konular();
    kart.querySelector("#yfFoto").onchange = function (e) { var f = e.target.files[0]; if (!f) return; fotoKucult(f).then(function (u) { foto = u; kart.querySelector("#yfFotoAd").textContent = "Fotoğraf eklendi ✓"; }); };
    kart.querySelector("#yfEkle").onclick = function () {
      var not = kart.querySelector("#yfNot").value.trim();
      if (!not && !foto) { A.bildir("Bir not yaz ya da fotoğraf ekle."); return; }
      s.defter.unshift({ id: Date.now(), tarih: A.bugunIso(), ders: kart.querySelector("#yfDers").value, konu: kart.querySelector("#yfKonu").value, not: not, foto: foto, tekrar: 0 });
      try { A.kaydet(); } catch (e) { s.defter.shift(); A.bildir("Hafıza doldu. Fotoğrafsız eklemeyi dene ya da yedek alıp eski notları sil."); return; }
      A.bildir("Deftere eklendi."); rozetKontrol(); yenile();
    };
    var fl = kart.querySelector("#yfFiltre");
    [["", "Tümü"]].concat(DERSLER.map(function (d) { return [d, A.dersAd(d).split(" ")[0]]; })).forEach(function (x) {
      var b = A.el("button", "cip" + (filtre === x[0] ? " secili" : ""), x[1]); b.type = "button";
      b.onclick = function () { defterKarti.filtre = x[0]; yenile(); }; fl.appendChild(b);
    });
    var ls = kart.querySelector("#yfListe"), liste = s.defter.filter(function (n) { return !filtre || n.ders === filtre; });
    if (!liste.length) ls.innerHTML = '<p class="alt-not">Henüz not yok.</p>';
    liste.forEach(function (n) {
      var k = A.el("div", "defter-notu");
      k.style.setProperty("--ders-rengi", A.dersRenk(n.ders));
      k.innerHTML = '<div class="ders-etiketi">' + A.kacis(A.dersAd(n.ders)) + " · " + A.kacis(n.konu) + '</div><p>' + A.kacis(n.not) + "</p>" + (n.foto ? '<img src="' + n.foto + '" alt="Soru fotoğrafı" loading="lazy">' : "") +
        '<div class="buton-satiri"><span class="gorev-meta">' + A.guzelTarih(n.tarih) + " · " + n.tekrar + ' kez tekrar edildi</span><button type="button" class="btn btn-ikincil btn-kucuk" data-t>Tekrar ettim</button><button type="button" class="btn btn-ikincil btn-kucuk" data-s>Sil</button></div>';
      k.querySelector("[data-t]").onclick = function () { n.tekrar++; A.kaydet(); yenile(); };
      k.querySelector("[data-s]").onclick = function () { if (!confirm("Bu not silinsin mi?")) return; s.defter.splice(s.defter.indexOf(n), 1); A.kaydet(); yenile(); };
      ls.appendChild(k);
    });
    return kart;
  }
  function yenile() { A.git("ilerleme"); var d = $("ekDefter"); if (d) d.scrollIntoView({ block: "start" }); }

  /* ---------- veli raporu ---------- */
  function haftaRaporu() {
    var s = S(), plan = A.plan(), bit = new Date(), bas = new Date(); bas.setDate(bit.getDate() - 6);
    var b = A.iso(bas), e = A.iso(bit), gorev = 0, biten = 0, soru = 0, dk = 0, ders = {}, gunler = 0;
    plan.gunler.forEach(function (g) {
      if (g.tarih < b || g.tarih > e) return;
      var calisti = false;
      g.gorevler.forEach(function (x) {
        if (x.tur === "sinav") return;
        gorev++;
        if (A.bittiMi(x)) { biten++; calisti = true; var n = s.ilerleme[x.id] || 0; soru += n; dk += x.dk; if (x.ders !== "genel") ders[x.ders] = (ders[x.ders] || 0) + n; }
      });
      if (calisti) gunler++;
    });
    var ds = s.denemeler.filter(function (o) { return o.tarih >= b && o.tarih <= e; });
    var tum = s.denemeler.slice().sort(function (x, y) { return x.tarih < y.tarih ? -1 : 1; }), son = tum[tum.length - 1], onceki = tum[tum.length - 2];
    var zayif = {}; (s.ayar.zayifKonular || []).forEach(function (z) { if (z.tarih >= b) zayif[z.anahtar.split("|")[1]] = 1; });
    var i = istatistik();
    return { b: b, e: e, gorev: gorev, biten: biten, oran: gorev ? Math.round(biten / gorev * 100) : 0, soru: soru, dk: dk, ders: ders, gunler: gunler, ds: ds, son: son, onceki: onceki, zayif: Object.keys(zayif), seri: i.seri, kalan: A.gunFark(A.bugunIso(), s.ayar.sinavTarihi) };
  }
  function raporMetni(r) {
    var ad = S().ayar.ad, t = "📘 " + ad + " — LGS Haftalık Rapor\n" + A.guzelTarih(r.b) + " – " + A.guzelTarih(r.e) + " · LGS'ye " + r.kalan + " gün\n\n";
    t += "✅ Görev tamamlama: %" + r.oran + " (" + r.biten + "/" + r.gorev + ")\n📅 Çalıştığı gün: " + r.gunler + "/7\n✏️ Çözülen soru: " + r.soru + "\n⏱️ Çalışma süresi: " + Math.floor(r.dk / 60) + " sa " + r.dk % 60 + " dk\n🔥 Güncel seri: " + r.seri + " gün\n";
    if (Object.keys(r.ders).length) t += "\nDerslere göre soru:\n" + DERSLER.filter(function (d) { return r.ders[d]; }).map(function (d) { return "• " + A.dersAd(d) + ": " + r.ders[d]; }).join("\n") + "\n";
    if (r.son) t += "\n📝 Son deneme (" + A.guzelTarih(r.son.tarih) + "): " + r.son.toplam + " net" + (r.onceki ? " (" + (r.son.toplam - r.onceki.toplam >= 0 ? "+" : "") + Math.round((r.son.toplam - r.onceki.toplam) * 100) / 100 + ")" : "") + "\n";
    if (r.zayif.length) t += "\n🎯 Üzerinde çalışılan zayıf konular: " + r.zayif.join(", ") + "\n";
    t += "\n" + (r.oran >= 80 ? "Harika bir hafta! Tebrik etmeyi unutmayın. 👏" : r.oran >= 50 ? "İyi gidiyor, küçük bir destekle daha da iyi olur." : "Bu hafta zorlanmış. Programı birlikte gözden geçirmek iyi olabilir.");
    return t;
  }
  function ayarlar() {
    if ($("ekVeli")) $("ekVeli").remove();
    var kart = A.el("div", "kart"); kart.id = "ekVeli";
    var ilk = document.querySelector('section[data-ekran="ayarlar"] .kart:nth-of-type(2)');
    if (!A.promax()) { var kk = A.kilit("Veli raporu", "Her hafta çalışma özeti, deneme netleri ve zayıf konular tek dokunuşla WhatsApp'tan veliye gider.", true); kk.id = "ekVeli"; (ilk || document.querySelector('section[data-ekran="ayarlar"] .kart')).insertAdjacentElement("afterend", kk); return; }
    kart.innerHTML = "<h2>Veli raporu</h2><p>Son 7 günün özeti: tamamlanan görevler, çözülen sorular, deneme netleri ve zayıf konular.</p>" +
      '<pre class="veli-rapor" id="ekRapor"></pre><div class="buton-satiri"><button type="button" class="btn btn-birincil" id="ekWa">WhatsApp ile gönder</button><button type="button" class="btn btn-ikincil" id="ekKopya">Kopyala</button></div>';
    (ilk || document.querySelector('section[data-ekran="ayarlar"] .kart')).insertAdjacentElement("afterend", kart);
    var metin = raporMetni(haftaRaporu());
    $("ekRapor").textContent = metin;
    $("ekWa").onclick = function () { window.open("https://wa.me/?text=" + encodeURIComponent(metin), "_blank"); };
    $("ekKopya").onclick = function () { navigator.clipboard.writeText(metin).then(function () { A.bildir("Rapor kopyalandı."); }); };
  }

  function haritaKarti() {
    var s = S(), say = {}, kart = A.el("div", "kart");
    (s.ayar.zayifKonular || []).forEach(function (z) { say[z.anahtar] = (say[z.anahtar] || 0) + 1; });
    (s.defter || []).forEach(function (n) { var a = n.ders + "|" + n.konu; say[a] = (say[a] || 0) + 1; });
    var en = Math.max.apply(null, [1].concat(Object.keys(say).map(function (k) { return say[k]; })));
    kart.innerHTML = "<h2>Zayıf konu haritası</h2><p class=\"alt-not\" style=\"text-align:left\">Denemelerde işaretlediğin ve yanlış defterine eklediğin konulardan oluşur. Koyu renk = daha çok zorlandığın konu.</p>";
    DERSLER.forEach(function (d) {
      var sat = A.el("div", "harita-satiri"); sat.innerHTML = '<div class="ders-etiketi">' + A.kacis(A.dersAd(d)) + "</div>";
      var iz = A.el("div", "harita-izgara");
      L.dersler[d].konular.forEach(function (k) {
        var n = say[d + "|" + k.ad] || 0, h = A.el("div", "harita-hucre", "<span>" + A.kacis(k.ad) + "</span>" + (n ? "<b>" + n + "</b>" : ""));
        h.style.setProperty("--yogunluk", n / en); h.style.setProperty("--ders-rengi", A.dersRenk(d)); h.title = k.ad + ": " + n;
        iz.appendChild(h);
      });
      sat.appendChild(iz); kart.appendChild(sat);
    });
    return kart;
  }
  function ilerleme() {
    var kap = document.querySelector('section[data-ekran="ilerleme"]');
    ["ekRozet", "ekDefter", "ekHarita"].forEach(function (id) { var x = $(id); if (x) x.remove(); });
    var r = rozetKarti(); r.id = "ekRozet";
    kap.insertBefore(r, $("iDersler"));
    var d = A.pro() ? defterKarti() : A.kilit("Yanlış defteri", "Yanlış yaptığın soruların fotoğrafını çek, çözüm notunu yaz, tekrar günlerinde önüne gelsin."); d.id = "ekDefter";
    kap.insertBefore(d, $("iDersler"));
    var h = A.promax() ? haritaKarti() : A.kilit("Zayıf konu haritası", "Hangi konularda en çok zorlandığını tek bakışta gör, program önceliğini buna göre belirle.", true); h.id = "ekHarita";
    kap.insertBefore(h, $("iDersler"));
  }
  function basla() { A = window.__lgs; if (A.S().ayar) rozetKontrol(); }
  return { basla: basla, rozetKontrol: rozetKontrol, ilerleme: ilerleme, ayarlar: ayarlar, rapor: function () { return raporMetni(haftaRaporu()); } };
})();
