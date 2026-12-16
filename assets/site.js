
(function(){
  var D = window.SITE_DATA;
  var lang = document.documentElement.lang || "it";
  var I = D.i18n[lang];
  var seriesNames = {main:I.filter_main, nr:I.filter_nr, anno:I.filter_anno, named:I.filter_named, negative:I.filter_negative, zero:I.filter_zero};

  function isoWeek(d){
    var date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var day = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - day);
    var ys = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    return Math.ceil(((date - ys) / 86400000 + 1) / 7);
  }

  /* ── Weekly feature + banner (home) ── */
  var weekly = document.getElementById("weekly");
  if (weekly) {
    var wk = isoWeek(new Date());
    var art = D.artworks[wk % D.artworks.length];
    var caps = D.captions[lang];
    var cap = caps[wk % caps.length];
    var banner = document.getElementById("bannerImg");
    if (banner) banner.src = "../thumbs/" + art.hero;
    weekly.querySelector(".feature-img img").src = "../thumbs/" + art.hero;
    weekly.querySelector(".status").textContent = I.status_week + " · Week " + wk;
    weekly.querySelector("h3").textContent = "Cat. n. " + art.cid + (art.variant ? " · " + art.variant : "");
    weekly.querySelector(".quote").textContent = "«" + cap[0] + "»";
    weekly.querySelector(".attr").textContent = cap[1];
    weekly.querySelector(".meta").textContent = (seriesNames[art.series] || art.series) + " · " + (art.orient || "") + (art.pal ? " · " + art.pal : "");
    var href = "collection.html#art-" + art.cid;
    weekly.querySelector(".feature-img").href = href;
    weekly.querySelector(".btn-red").href = href;
  }

  /* ── Highlights (home): red-accent works, deterministic pick of 8 ── */
  var hlGrid = document.getElementById("hlGrid");
  if (hlGrid) {
    var reds = D.artworks.filter(function(a){ return a.pal === "red"; });
    var step = Math.max(1, Math.floor(reds.length / 8));
    var picks = [];
    for (var i = 0; i < reds.length && picks.length < 8; i += step) picks.push(reds[i]);
    hlGrid.innerHTML = picks.map(function(a){
      return '<a class="hl-card" href="collection.html#art-' + a.cid + '">' +
        '<div class="plate"><img loading="lazy" src="../thumbs/' + a.thumb + '" alt="Cat. ' + a.cid + '"></div>' +
        '<div class="hl-t">Cat. n. ' + a.cid + '</div>' +
        '<div class="hl-m">' + (seriesNames[a.series] || a.series) + (a.pal ? " · " + a.pal : "") + '</div></a>';
    }).join("");
  }

  /* ── Collection ── */
  var grid = document.getElementById("grid");
  if (grid) {
    var curSeries = "all", curQ = "";
    var chipsEl = document.getElementById("chips");
    ["all","main","nr","anno","named","negative","zero"].forEach(function(s){
      var b = document.createElement("button");
      b.className = "chip" + (s === "all" ? " on" : "");
      b.textContent = s === "all" ? I.filter_all : seriesNames[s];
      b.onclick = function(){
        curSeries = s;
        document.querySelectorAll(".chip").forEach(function(x){ x.classList.remove("on"); });
        b.classList.add("on");
        renderGrid();
      };
      chipsEl.appendChild(b);
    });
    var qEl = document.getElementById("q");
    qEl.placeholder = I.search_placeholder;
    qEl.addEventListener("input", function(e){ curQ = e.target.value.trim().toLowerCase(); renderGrid(); });

    function filtered(){
      return D.artworks.filter(function(a){
        if (curSeries !== "all" && a.series !== curSeries) return false;
        if (curQ && !((a.cid||"")+" "+(a.idn||"")+" "+(a.fn||"")).toLowerCase().includes(curQ)) return false;
        return true;
      });
    }
    function renderGrid(){
      var list = filtered();
      document.getElementById("count").textContent = list.length + " " + I.count_works;
      grid.innerHTML = "";
      var frag = document.createDocumentFragment();
      list.forEach(function(a, i){
        var card = document.createElement("div");
        card.className = "card";
        card.id = "art-" + a.cid;
        card.innerHTML =
          '<div class="plate"><img loading="lazy" src="../thumbs/' + a.thumb + '" alt="Cat. ' + a.cid + '"></div>' +
          '<div class="label"><div class="lab-t">Cat. n. ' + a.cid + (a.variant ? " · " + a.variant : "") + "</div>" +
          '<div class="lab-m">' + (seriesNames[a.series] || a.series) + (a.pal ? " · " + a.pal : "") + "</div></div>";
        card.onclick = function(){ openLB(i, list); };
        frag.appendChild(card);
      });
      grid.appendChild(frag);
      /* deep link from weekly feature */
      if (location.hash && location.hash.indexOf("#art-") === 0) {
        var target = document.getElementById(location.hash.substring(1));
        if (target) {
          target.scrollIntoView({block: "center", behavior: "instant"});
          target.classList.add("flash");
          setTimeout(function(){ target.classList.remove("flash"); }, 2500);
        }
      }
    }

    /* ── Lightbox ── */
    var lbList = [], lbIdx = 0;
    var lb = document.getElementById("lb");
    function openLB(i, list){ lbList = list; lbIdx = i; showLB(); lb.classList.add("open"); document.body.style.overflow = "hidden"; }
    function showLB(){
      var a = lbList[lbIdx];
      var img = document.getElementById("lbImg");
      img.onerror = function(){ img.onerror = null; img.src = "../thumbs/" + a.thumb; };
      /* over http:// file:// URLs are blocked. On the local dev server (rooted at
         /Volumes/DATERNO) resolve the LR master through the server; on the deployed
         site (andreadaterno.com) use the 1600px hero from thumbs/. Over file:// keep a.full. */
      var src = a.full;
      if (location.protocol.indexOf("http") === 0) {
        if (location.hostname === "127.0.0.1" || location.hostname === "localhost") {
          src = "../../../../" + encodeURIComponent("Collezione D'aterno LR Set 2025") + "/" + encodeURIComponent(a.fn);
        } else {
          src = "../thumbs/" + a.hero;
        }
      }
      img.src = src;
      var rows = [
        [I.object_label_series, seriesNames[a.series] || a.series],
        [I.object_label_catalog, a.cid + (a.variant ? " (" + a.variant + ")" : "")],
        [I.object_label_year, a.year || "—"],
        [I.object_label_format, (a.w && a.h) ? (a.w + "×" + a.h + " px · " + (a.orient || "")) : "—"],
        [I.object_label_palette, a.pal || "—"],
        [I.object_label_master, a.mf || "—"],
        [I.object_label_status, I.object_status]
      ];
      document.getElementById("lbMeta").innerHTML =
        '<div class="lab-k">' + I.object_sheet + "</div>" +
        "<h3>Untitled — Cat. n. " + a.cid + "</h3>" +
        '<div class="lb-attr">Andrea D&#39;Aterno (Arturo Fornaro, 1920–2000)</div>' +
        "<dl>" + rows.map(function(r){ return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join("") + "</dl>";
      document.querySelector(".lb-nav").textContent = (lbIdx + 1) + " / " + lbList.length + "  ·  " + I.lightbox_nav;
    }
    document.getElementById("lbClose").onclick = closeLB;
    lb.addEventListener("click", function(e){ if (e.target === lb) closeLB(); });
    function closeLB(){ lb.classList.remove("open"); document.body.style.overflow = ""; }
    document.addEventListener("keydown", function(e){
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLB();
      if (e.key === "ArrowRight"){ lbIdx = (lbIdx + 1) % lbList.length; showLB(); }
      if (e.key === "ArrowLeft"){ lbIdx = (lbIdx - 1 + lbList.length) % lbList.length; showLB(); }
    });

    renderGrid();
  }

  /* ── Chronology ── */
  var chron = document.getElementById("chron");
  if (chron) {
    var sigLabels = {birth:"Birth",formation:"Formation",work:"Work",resistance:"Resistance",emigration:"Emigration","art/literature":"Art & poetry",gallery:"Gallery",identity:"IDENTITY",art:"Painting",exhibitions:"Exhibitions",film:"Film",portrait:"Portrait",death:"Death",broadcast:"TV",rediscovery:"Rediscovery","rediscovery/keynote":"Rediscovery · keynote",documentation:"Documentation",cataloging:"Cataloging",digital:"Digital"};
    if (lang === "it") { sigLabels.birth="Nascita";sigLabels.formation="Formazione";sigLabels.work="Lavoro";sigLabels.resistance="Resistenza";sigLabels.emigration="Emigrazione";sigLabels["art/literature"]="Arte e poesia";sigLabels.gallery="Galleria";sigLabels.identity="IDENTITÀ";sigLabels.art="Pittura";sigLabels.exhibitions="Mostre";sigLabels.film="Cinema";sigLabels.portrait="Ritratto";sigLabels.death="Morte";sigLabels.broadcast="Tv";sigLabels.rediscovery="Riscoperta";sigLabels["rediscovery/keynote"]="Riscoperta · convegno";sigLabels.documentation="Documentazione";sigLabels.cataloging="Catalogazione";sigLabels.digital="Digitale"; }
    if (lang === "de") { sigLabels.birth="Geburt";sigLabels.formation="Ausbildung";sigLabels.work="Arbeit";sigLabels.resistance="Widerstand";sigLabels.emigration="Emigration";sigLabels["art/literature"]="Kunst & Poesie";sigLabels.gallery="Galerie";sigLabels.identity="IDENTITÄT";sigLabels.art="Malerei";sigLabels.exhibitions="Ausstellungen";sigLabels.film="Film";sigLabels.portrait="Porträt";sigLabels.death="Tod";sigLabels.broadcast="TV";sigLabels.rediscovery="Wiederentdeckung";sigLabels["rediscovery/keynote"]="Wiederentdeckung · Kolloquium";sigLabels.documentation="Dokumentation";sigLabels.cataloging="Katalogisierung";sigLabels.digital="Digital"; }
    var srcWord = lang === "it" ? "fonte: " : (lang === "de" ? "Quelle: " : "source: ");
    chron.innerHTML = D.timeline.map(function(t){
      var key = t.sig === "identity" || t.sig === "rediscovery/keynote";
      return '<div class="chron-row"><div class="chron-date">' + t.date + '</div><div class="chron-body">' +
        "<h4>" + t.event + "</h4><p>" + (t.loc || "") + (t.src ? " · " + srcWord + t.src : "") + "</p>" +
        '<span class="tag' + (key ? " key" : "") + '">' + (sigLabels[t.sig] || t.sig) + "</span></div></div>";
    }).join("");
  }
})();
