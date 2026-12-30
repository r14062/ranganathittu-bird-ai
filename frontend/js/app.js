// Ranganathittu Bird AI - single-page app (no build step, works offline)
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const view = $("#view");

  const store = {
    get: (k, d) => {
      try { return JSON.parse(localStorage.getItem(k)) ?? d; }
      catch { return d; }
    },
    set: (k, v) => {
      try { localStorage.setItem(k, JSON.stringify(v)); }
      catch {}
    }
  };

  let lang = store.get("lang", "en");
  let birds = [];
  let site = {};
  let cleanup = null;
  let boatmanCsrfToken = null;

  const t = k => (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
  const tx = o => (o && (o[lang] || o.en)) || "";
  const nm = b => (b.names && (b.names[lang] || b.names.en)) || b.english_name || b.common_name;
  const img = b => (b && b.image_url) || "img/placeholder.svg";
  const pct = c => Math.round(c * 100) + "%";

  // ---------- API and Boatman CSRF ----------
  async function api(path, opts = {}) {
    let r;

    const isBoatman = path.startsWith("/api/boatman/");
    const isLogin = path === "/api/boatman/login";
    const isLogout = path === "/api/boatman/logout";
    const isPost = (opts.method || "GET").toUpperCase() === "POST";

    try {
      if (isLogin) boatmanCsrfToken = null;

      if (isBoatman && isPost && !isLogin && !boatmanCsrfToken) {
        const csrfData = await api("/api/boatman/csrf");
        boatmanCsrfToken = csrfData.csrf_token;
      }

      const headers = { ...(opts.headers || {}) };

      if (isBoatman && isPost && !isLogin) {
        headers["X-CSRF-Token"] = boatmanCsrfToken;
      }

      r = await fetch(path, {
        ...opts,
        headers,
        credentials: "same-origin"
      });

      const data = await r.json().catch(() => ({}));

      if (!r.ok) {
        throw new Error(data.error || `${t("error")} (${r.status})`);
      }

      if (isLogout) boatmanCsrfToken = null;

      return data;
    } catch (e) {
      if (e instanceof TypeError) {
        throw new Error(t("server_down"));
      }
      throw e;
    }
  }

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // ---------- favourites and history ----------
  const favs = () => store.get("favs", []);
  const isFav = id => favs().includes(id);

  function toggleFav(id) {
    const f = favs();
    const i = f.indexOf(id);
    i >= 0 ? f.splice(i, 1) : f.unshift(id);
    store.set("favs", f);
    return i < 0;
  }

  function addRecent(match, via) {
    const r = store.get("recent", []);
    r.unshift({
      id: match.bird && match.bird.bird_id,
      sci: match.scientific_name,
      common: match.common_name,
      conf: match.confidence,
      via,
      at: Date.now()
    });
    store.set("recent", r.slice(0, 50));
  }

  async function share(title, url) {
    try {
      if (navigator.share) {
        return await navigator.share({ title, text: title, url });
      }
    } catch (e) {
      if (e.name === "AbortError") return;
    }

    try {
      await navigator.clipboard.writeText(url);
      toast(t("copied"));
    } catch {
      prompt(t("copy_link"), url);
    }
  }

  // ---------- shared pieces ----------
  function credit(c, kind) {
    if (!c) return "";

    const lic = c.license_url
      ? `<a href="${esc(c.license_url)}" target="_blank" rel="noopener">${esc(c.license)}</a>`
      : esc(c.license);

    const src = c.source_url
      ? ` · <a href="${esc(c.source_url)}" target="_blank" rel="noopener">${t("source")}</a>`
      : "";

    return `<small class="credit">${t(kind)}: ${esc(c.author)} · ${esc(c.provider || "")} · ${t("license")}: ${lic}${src}</small>`;
  }

  function audioBlock(b) {
    if (b.audio_url) {
      return `<audio controls preload="none" src="${esc(b.audio_url)}"></audio>${credit(b.audio_credit, "audio_credit")}`;
    }
    return `<p class="muted">${t("no_audio")}</p>`;
  }

  function csBadge(code) {
    return code
      ? `<span class="badge cs-${esc(code)}">${esc(code)} · ${t("cs_" + code)}</span>`
      : "";
  }

  function card(b) {
    return `<article class="bird-card">
      <a href="#/bird/${b.bird_id}">
        <img loading="lazy" src="${esc(img(b))}" alt="${esc(b.english_name)}"
          onerror="this.src='img/placeholder.svg'">
      </a>
      <button class="fav ${isFav(b.bird_id) ? "on" : ""}"
        data-fav="${b.bird_id}" aria-label="${t("save_fav")}">♥</button>
      <div class="bc-body">
        <a href="#/bird/${b.bird_id}"><h3>${esc(nm(b))}</h3></a>
        <p class="sci">${esc(b.scientific_name)}</p>
        ${lang !== "en" ? `<p class="muted small">${esc(b.english_name)}</p>` : ""}
        ${csBadge(b.conservation_status)}
      </div>
    </article>`;
  }

  function bindFavs(root = view) {
    $$("[data-fav]", root).forEach(btn => {
      btn.onclick = e => {
        e.preventDefault();
        const on = toggleFav(btn.dataset.fav);
        btn.classList.toggle("on", on);
        if (btn.dataset.label) {
          btn.textContent = "♥ " + t(on ? "remove_fav" : "save_fav");
        }
      };
    });
  }

  function infoRows(b, fields) {
    return fields.map(f => tx(b[f])
      ? `<div class="info-row"><h4>${t(f)}</h4><p>${esc(tx(b[f]))}</p></div>`
      : ""
    ).join("");
  }

  function namesTable(b) {
    return `<table class="names">
      <tr><th>${t("english")}</th><td>${esc(b.names.en)}</td></tr>
      <tr><th>${t("kannada")}</th><td lang="kn">${esc(b.names.kn || "—")}</td></tr>
      <tr><th>${t("hindi")}</th><td lang="hi">${esc(b.names.hi || "—")}</td></tr>
      <tr><th>${t("sci_name")}</th><td><i>${esc(b.scientific_name)}</i></td></tr>
    </table>`;
  }

  // ---------- result rendering ----------
  function confBar(m) {
    return `<div class="conf">
      <div class="conf-label">${t("conf")}: <b>${pct(m.confidence)}</b>
        <span class="band ${m.band}">${t(m.band)}</span>
      </div>
      <div class="bar">
        <span style="width:${Math.max(3, m.confidence * 100)}%" class="${m.band}"></span>
      </div>
    </div>`;
  }

  function renderResult(res, via, el) {
    const msgs = {
      no_match: "no_match",
      too_short: "too_short",
      silent: "silent",
      bad_image: "bad_image"
    };

    if (msgs[res.status]) {
      el.innerHTML = `<div class="alert warn">${t(msgs[res.status])}</div>`;
      return;
    }

    if (res.status === "no_bird") {
      el.innerHTML = `<div class="alert warn">${t("no_bird")}<b>${esc(res.detected || "?")}</b></div>`;
      return;
    }

    const [top, ...rest] = res.matches;
    addRecent(top, via);

    const b = top.bird;

    const noise = (res.noise || []).length
      ? `<p class="muted small">${t("noise_detected")}${res.noise.map(n => esc(n.label)).join(", ")}</p>`
      : "";

    const head = `<h2>${t("results")}</h2>
      ${res.status === "uncertain" ? `<div class="alert warn">${t("uncertain")}</div>` : ""}
      <div class="alert info small">⚠️ ${t("estimate_note")}</div>${noise}`;

    let main;

    if (b) {
      main = `<article class="result-card">
        <img src="${esc(img(b))}" alt="${esc(b.english_name)}"
          onerror="this.src='img/placeholder.svg'">
        ${credit(b.image_credit, "photo_credit")}
        <div class="rc-body">
          <p class="eyebrow">${t("top_match")}</p>
          <h3>${esc(nm(b))}</h3>
          ${confBar(top)}
          ${namesTable(b)}
          ${csBadge(b.conservation_status)}
          ${infoRows(b, ["characteristics", "habitat", "food", "distribution"])}
          <div class="info-row">
            <h4>${t("vocal")}</h4>
            <p>${esc(tx(b.vocal_description))}</p>
            ${audioBlock(b)}
          </div>
          ${infoRows(b, ["facts"])}
          <div class="actions">
            <a class="btn" href="#/bird/${b.bird_id}">${t("learn_more")}</a>
            <button class="btn ghost" id="shareRes">${t("share")}</button>
            <button class="btn ghost" data-fav="${b.bird_id}" data-label="1">
              ♥ ${t(isFav(b.bird_id) ? "remove_fav" : "save_fav")}
            </button>
          </div>
        </div>
      </article>`;
    } else {
      main = `<article class="result-card nodb">
        <div class="rc-body">
          <p class="eyebrow">${t("top_match")}</p>
          <h3>${esc(top.common_name)}</h3>
          <p class="sci">${esc(top.scientific_name)}</p>
          ${confBar(top)}
          <p class="muted">${t("not_in_db")}.
            <a target="_blank" rel="noopener"
              href="https://en.wikipedia.org/wiki/${encodeURIComponent(top.scientific_name)}">Wikipedia ↗</a>
          </p>
          <div class="actions">
            <button class="btn ghost" id="shareRes">${t("share")}</button>
          </div>
        </div>
      </article>`;
    }

    const others = rest.length
      ? `<h3>${t("other_matches")}</h3>
        <ul class="others">${rest.map(m => `
          <li>
            ${m.bird
              ? `<a href="#/bird/${m.bird.bird_id}">
                  <img src="${esc(img(m.bird))}" alt=""
                    onerror="this.src='img/placeholder.svg'">
                </a>`
              : `<span class="noimg">?</span>`}
            <div>
              <b>${esc(m.bird ? nm(m.bird) : m.common_name)}</b>
              <i class="muted">${esc(m.scientific_name)}</i>
              ${m.bird ? "" : `<span class="muted small"> · ${t("not_in_db")}</span>`}
              ${confBar(m)}
            </div>
          </li>`).join("")}
        </ul>`
      : "";

    el.innerHTML = head + main + others +
      `<p class="muted small">${t("engine")}: ${esc(res.engine || "")}</p>`;

    bindFavs(el);

    const sb = $("#shareRes", el);

    if (sb) {
      sb.onclick = () => {
        const title = `${b ? nm(b) : top.common_name} (${top.scientific_name}) — ${pct(top.confidence)} AI · ${t("app_title")}`;
        share(title, location.origin + "/" + (b ? `#/bird/${b.bird_id}` : ""));
      };
    }

    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function modelStatus(kind, el) {
    try {
      const s = await api("/api/status");
      const st = s[kind];

      el.innerHTML = st.ready
        ? `<span class="dot ok"></span>${t("model_status")}: ${t("ready")} — ${esc(st.model)}`
        : `<span class="dot bad"></span>${t("model_status")}: ${t("not_ready")}<br><small>${esc(st.error)}</small>`;
    } catch (e) {
      el.innerHTML = `<span class="dot bad"></span>${esc(e.message)}`;
    }
  }

  // ---------- pages ----------
  const pages = {};

  pages.home = () => {
    const hero = site.hero ? `style="--hero:url('${site.hero.local_url}')"` : "";

    view.innerHTML = `
      <section class="hero" ${hero}>
        <div class="hero-inner">
          <h1>${t("app_title")}</h1>
          <p class="lead">${t("app_sub")}</p>
          <p>${t("hero_intro")}</p>
          <div class="hero-btns">
            <a class="btn big" href="#/sound">🎙️ ${t("btn_sound")}</a>
            <a class="btn big" href="#/photo">📷 ${t("btn_photo")}</a>
            <a class="btn big ghost-light" href="#/explore">🪶 ${t("btn_explore")}</a>
            <a class="btn big ghost-light" href="#/library">🔊 ${t("btn_library")}</a>
          </div>
        </div>
        ${site.hero ? `<small class="hero-credit">${t("photo_credit")}: ${esc(site.hero.author)} · ${esc(site.hero.license)}</small>` : ""}
      </section>
      <section class="wrap">
        <h2>${t("featured")}</h2>
        <div class="grid">${birds.slice(0, 8).map(card).join("")}</div>
        <p class="center"><a class="btn" href="#/explore">${t("btn_explore")} →</a></p>
      </section>
      <section class="wrap qr-home">
        <div>
          <h2>${t("qr_section")}</h2>
          <p>${t("qr_section_text")}</p>
          <p class="small muted" id="qrUrl"></p>
          <a class="btn ghost" href="#/qr">${t("nav_qr")} →</a>
        </div>
        <img id="qrImg" alt="QR" width="180" height="180">
      </section>`;

    bindFavs();

    phoneUrl().then(u => {
      const im = $("#qrImg");
      if (!im) return;
      im.src = "/api/qr.png?url=" + encodeURIComponent(u);
      $("#qrUrl").textContent = u;
    });
  };

  pages.explore = () => {
    const cats = [...new Set(birds.map(b => b.category))];
    let cat = "", q = "";

    view.innerHTML = `<section class="wrap">
      <h1>${t("nav_explore")}</h1>
      <input id="q" type="search" class="search" placeholder="${t("search_ph")}">
      <div class="chips">
        <button class="chip on" data-c="">${t("all")}</button>
        ${cats.map(c => `<button class="chip" data-c="${c}">${t("cat_" + c)}</button>`).join("")}
      </div>
      <div id="grid" class="grid"></div>
    </section>`;

    const draw = () => {
      const s = q.trim().toLowerCase();
      const list = birds.filter(b =>
        (!cat || b.category === cat) &&
        (!s || [b.names.en, b.names.kn, b.names.hi, b.scientific_name]
          .some(n => (n || "").toLowerCase().includes(s)))
      );

      $("#grid").innerHTML = list.length
        ? list.map(card).join("")
        : `<p class="muted">${t("no_results")}</p>`;

      bindFavs();
    };

    $("#q").oninput = e => {
      q = e.target.value;
      draw();
    };

    $$(".chip").forEach(c => c.onclick = () => {
      $$(".chip").forEach(x => x.classList.remove("on"));
      c.classList.add("on");
      cat = c.dataset.c;
      draw();
    });

    draw();
  };

  pages.bird = async id => {
    const b = birds.find(x => x.bird_id === id) ||
      await api("/api/birds/" + id).catch(() => null);

    if (!b) {
      view.innerHTML = `<section class="wrap"><p>${t("no_results")}</p></section>`;
      return;
    }

    view.innerHTML = `<section class="wrap detail">
      <div class="detail-media">
        <img src="${esc(img(b))}" alt="${esc(b.english_name)}"
          onerror="this.src='img/placeholder.svg'">
        ${credit(b.image_credit, "photo_credit")}
      </div>
      <div class="detail-body">
        <p class="eyebrow">${t("cat_" + b.category)}</p>
        <h1>${esc(nm(b))}</h1>
        <p class="sci">${esc(b.scientific_name)}</p>
        ${namesTable(b)}
        <div class="info-row">
          <h4>${t("conservation")}</h4>
          ${csBadge(b.conservation_status)}
        </div>
        ${infoRows(b, ["characteristics", "habitat", "food", "migration", "distribution", "facts"])}
        <div class="info-row">
          <h4>${t("call")}</h4>
          <p>${esc(tx(b.vocal_description))}</p>
          ${audioBlock(b)}
          ${b.birdnet_detectable ? "" : `<p class="alert warn small">${t("not_birdnet")}</p>`}
        </div>
        <div class="actions">
          <button class="btn ghost" data-fav="${b.bird_id}" data-label="1">
            ♥ ${t(isFav(b.bird_id) ? "remove_fav" : "save_fav")}
          </button>
          <button class="btn ghost" id="shareB">${t("share")}</button>
        </div>
      </div>
    </section>`;

    bindFavs();
    $("#shareB").onclick = () =>
      share(`${nm(b)} (${b.scientific_name}) — ${t("app_title")}`, location.href);
  };

  // ---------- sound identification ----------
  pages.sound = () => {
    let wav = null, url = null, timer;

    view.innerHTML = `<section class="wrap narrow">
      <h1>🎙️ ${t("sound_title")}</h1>
      <p>${t("sound_help")}</p>
      <p class="status small" id="st"></p>
      <div class="recorder card-pad">
        <div class="rec-time" id="time">0:00</div>
        <div class="rec-btns">
          <button class="btn rec" id="start">● ${t("start_rec")}</button>
          <button class="btn" id="stop" disabled>■ ${t("stop_rec")}</button>
          <button class="btn ghost" id="play" disabled>▶ ${t("play_rec")}</button>
        </div>
        <audio id="player" controls hidden></audio>
        <label class="upload">📁 ${t("upload_audio")}
          <input type="file" id="file" accept="audio/*,.wav,.mp3,.m4a,.ogg,.flac,.webm">
        </label>
        <label class="check"><input type="checkbox" id="loc" checked> ${t("at_sanctuary")}</label>
        <button class="btn big full" id="go" disabled>🔍 ${t("analyse")}</button>
        <p class="muted small">🔒 ${t("privacy")}</p>
      </div>
      <div id="out"></div>
    </section>`;

    modelStatus("sound", $("#st"));
    const out = $("#out");
    const player = $("#player");

    const setReady = (blob, label) => {
      wav = blob;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      player.src = url;
      player.hidden = false;
      $("#play").disabled = false;
      $("#go").disabled = false;
      $("#time").textContent = label;
    };

    $("#start").onclick = async () => {
      out.innerHTML = "";

      try {
        await Media.startRecording();
      } catch (e) {
        out.innerHTML = `<div class="alert error">${t(e.code === "insecure" ? "mic_insecure" : "mic_denied")}</div>`;
        return;
      }

      $("#start").disabled = true;
      $("#stop").disabled = false;
      $("#go").disabled = true;
      $(".recorder").classList.add("live");

      timer = setInterval(() => {
        const s = Media.elapsed();
        $("#time").textContent =
          `${t("recording")} ${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

        if (s > 60) $("#stop").click();
      }, 250);
    };

    $("#stop").onclick = async () => {
      clearInterval(timer);
      $(".recorder").classList.remove("live");
      $("#start").disabled = false;
      $("#stop").disabled = true;

      const blob = await Media.stopRecording();

      try {
        setReady(await Media.toWav(blob), t("rec_ready"));
      } catch {
        setReady(blob, t("rec_ready"));
      }
    };

    $("#play").onclick = () => player.play();

    $("#file").onchange = async e => {
      const f = e.target.files[0];
      if (!f) return;

      out.innerHTML = "";

      try {
        setReady(await Media.toWav(f), f.name);
      } catch {
        setReady(f, f.name);
      }
    };

    $("#go").onclick = async () => {
      out.innerHTML = `<div class="loading"><span class="spinner"></span>${t("analysing")}</div>`;
      $("#go").disabled = true;

      const fd = new FormData();
      fd.append("file", wav, wav.type === "audio/wav" ? "recording.wav" : (wav.name || "recording"));
      fd.append("use_location", $("#loc").checked);

      try {
        renderResult(await api("/api/identify/sound", {
          method: "POST",
          body: fd
        }), "sound", out);
      } catch (e) {
        out.innerHTML = `<div class="alert error">${esc(e.message)}</div>`;
      }

      $("#go").disabled = false;
    };

    cleanup = () => {
      clearInterval(timer);
      Media.stopRecording();
      if (url) URL.revokeObjectURL(url);
    };
  };

  // ---------- photo identification ----------
  pages.photo = () => {
    let stopCam = null;

    view.innerHTML = `<section class="wrap narrow">
      <h1>📷 ${t("photo_title")}</h1>
      <p>${t("photo_help")}</p>
      <p class="status small" id="st"></p>
      <div class="card-pad photo-box">
        <div class="rec-btns">
          <label class="btn">🖼️ ${t("upload_image")}
            <input type="file" id="pick" accept="image/*" hidden>
          </label>
          <label class="btn">📸 ${t("take_photo")}
            <input type="file" id="snap" accept="image/*" capture="environment" hidden>
          </label>
          <button class="btn ghost" id="cam">🎥 ${t("use_camera")}</button>
        </div>
        <div id="camWrap" hidden>
          <video id="video" muted playsinline></video>
          <div class="rec-btns">
            <button class="btn" id="shot">${t("capture")}</button>
            <button class="btn ghost" id="closeCam">${t("close_camera")}</button>
          </div>
        </div>
        <img id="preview" hidden alt="">
        <p class="muted small">🔒 ${t("privacy")}</p>
      </div>
      <div id="out"></div>
    </section>`;

    modelStatus("image", $("#st"));
    const out = $("#out");

    const analyse = async blob => {
      $("#preview").src = URL.createObjectURL(blob);
      $("#preview").hidden = false;

      out.innerHTML = `<div class="loading"><span class="spinner"></span>${t("analysing")}</div>`;

      const fd = new FormData();
      fd.append("file", await Media.shrinkImage(blob), "photo.jpg");

      try {
        renderResult(await api("/api/identify/image", {
          method: "POST",
          body: fd
        }), "photo", out);
      } catch (e) {
        out.innerHTML = `<div class="alert error">${esc(e.message)}</div>`;
      }
    };

    $("#pick").onchange = $("#snap").onchange = e => {
      if (e.target.files[0]) analyse(e.target.files[0]);
    };

    const close = () => {
      stopCam && stopCam();
      stopCam = null;
      $("#camWrap").hidden = true;
    };

    $("#cam").onclick = async () => {
      try {
        stopCam = await Media.openCamera($("#video"));
        $("#camWrap").hidden = false;
      } catch (e) {
        out.innerHTML = `<div class="alert error">${t(e.code === "insecure" ? "mic_insecure" : "mic_denied")}</div>`;
      }
    };

    $("#shot").onclick = async () => {
      const b = await Media.snapshot($("#video"));
      close();
      analyse(b);
    };

    $("#closeCam").onclick = close;
    cleanup = close;
  };

  // ---------- audio library ----------
  pages.library = () => {
    const sel = new Set();

    view.innerHTML = `<section class="wrap">
      <h1>🔊 ${t("lib_title")}</h1>
      <p>${t("lib_help")}</p>
      <div class="compare-bar">
        <button class="btn" id="cmp" disabled>${t("compare")} (0)</button>
        <button class="btn ghost" id="clr">${t("compare_clear")}</button>
      </div>
      <div id="cmpOut"></div>
      <div class="lib">
        ${birds.map(b => `<article class="lib-item">
          <img src="${esc(img(b))}" alt="" loading="lazy" onerror="this.src='img/placeholder.svg'">
          <div class="lib-body">
            <label class="check">
              <input type="checkbox" data-sel="${b.bird_id}" ${b.audio_url ? "" : "disabled"}>
              <b>${esc(nm(b))}</b>
            </label>
            <i class="muted">${esc(b.scientific_name)}</i>
            <p class="small">${esc(tx(b.vocal_description))}</p>
            ${audioBlock(b)}
          </div>
        </article>`).join("")}
      </div>
    </section>`;

    const upd = () => {
      $("#cmp").textContent = `${t("compare")} (${sel.size})`;
      $("#cmp").disabled = sel.size < 2;
    };

    $$("[data-sel]").forEach(c => c.onchange = () => {
      c.checked ? sel.add(c.dataset.sel) : sel.delete(c.dataset.sel);
      upd();
    });

    $("#clr").onclick = () => {
      sel.clear();
      $$("[data-sel]").forEach(c => c.checked = false);
      $("#cmpOut").innerHTML = "";
      upd();
    };

    $("#cmp").onclick = () => {
      const list = birds.filter(b => sel.has(b.bird_id));

      $("#cmpOut").innerHTML = `<h2>${t("compare_title")}</h2>
        <div class="compare">
          ${list.map(b => `<div class="cmp-col">
            <img src="${esc(img(b))}" alt="">
            <h3>${esc(nm(b))}</h3>
            <i class="muted">${esc(b.scientific_name)}</i>
            <p class="small">${esc(tx(b.vocal_description))}</p>
            <audio controls src="${esc(b.audio_url)}"></audio>
          </div>`).join("")}
        </div>`;

      $$("#cmpOut audio").forEach(a => {
        a.onplay = () => $$("#cmpOut audio").forEach(o => {
          if (o !== a) o.pause();
        });
      });

      $("#cmpOut").scrollIntoView({ behavior: "smooth" });
    };
  };

  // ---------- quiz ----------
  pages.quiz = () => {
    let score = 0, n = 0;
    const total = 10;
    const pool = birds.filter(b => b.image_url || tx(b.facts));

    const shuffle = a => a.map(v => [Math.random(), v])
      .sort((x, y) => x[0] - y[0])
      .map(x => x[1]);

    const next = () => {
      if (n >= total || pool.length < 4) {
        view.innerHTML = `<section class="wrap narrow center">
          <h1>${t("quiz_title")}</h1>
          <p class="score">${t("quiz_score")}: ${score} / ${n}</p>
          <button class="btn big" id="again">${t("quiz_restart")}</button>
        </section>`;
        $("#again").onclick = pages.quiz;
        return;
      }

      n++;
      const ans = pool[Math.floor(Math.random() * pool.length)];
      const opts = shuffle([ans, ...shuffle(birds.filter(b => b !== ans)).slice(0, 3)]);
      const types = [ans.image_url && "photo", "sci", tx(ans.facts) && "fact"].filter(Boolean);
      const type = types[Math.floor(Math.random() * types.length)];

      const q = type === "photo"
        ? `<img class="quiz-img" src="${esc(ans.image_url)}" alt=""><h2>${t("quiz_q_photo")}</h2>`
        : type === "sci"
          ? `<h2>${t("quiz_q_sci")}: <i>${esc(ans.scientific_name)}</i>?</h2>`
          : `<blockquote>${esc(tx(ans.facts))}</blockquote><h2>${t("quiz_q_fact")}</h2>`;

      view.innerHTML = `<section class="wrap narrow">
        <p class="muted">${n} / ${total} · ${t("quiz_score")}: ${score}</p>
        ${q}
        <div class="quiz-opts">
          ${opts.map(o => `<button class="btn ghost" data-id="${o.bird_id}">${esc(nm(o))}</button>`).join("")}
        </div>
        <div id="fb"></div>
      </section>`;

      $$(".quiz-opts button").forEach(btn => btn.onclick = () => {
        const ok = btn.dataset.id === ans.bird_id;
        if (ok) score++;

        $$(".quiz-opts button").forEach(x => {
          x.disabled = true;
          if (x.dataset.id === ans.bird_id) x.classList.add("right");
        });

        if (!ok) btn.classList.add("wrongans");

        $("#fb").innerHTML = `<p class="alert ${ok ? "info" : "warn"}">
          ${ok ? t("correct") : `${t("wrong")} ${esc(nm(ans))}`}
        </p>
        <button class="btn" id="nx">${t("quiz_next")} →</button>`;

        $("#nx").onclick = next;
      });
    };

    next();
  };

  // ---------- favourites ----------
  pages.favourites = () => {
    const list = favs().map(id => birds.find(b => b.bird_id === id)).filter(Boolean);

    view.innerHTML = `<section class="wrap">
      <h1>♥ ${t("nav_favs")}</h1>
      ${list.length
        ? `<div class="grid">${list.map(card).join("")}</div>`
        : `<p class="muted">${t("favs_empty")}</p>`}
    </section>`;

    bindFavs();
  };

  // ---------- recent history ----------
  pages.recent = () => {
    const r = store.get("recent", []);

    view.innerHTML = `<section class="wrap narrow">
      <h1>🕘 ${t("nav_recent")}</h1>
      ${r.length
        ? `<ul class="others">${r.map(x => {
            const b = birds.find(y => y.bird_id === x.id);
            return `<li>
              ${b
                ? `<a href="#/bird/${b.bird_id}">
                    <img src="${esc(img(b))}" alt="" onerror="this.src='img/placeholder.svg'">
                  </a>`
                : `<span class="noimg">?</span>`}
              <div>
                <b>${esc(b ? nm(b) : x.common)}</b>
                <i class="muted">${esc(x.sci)}</i><br>
                <small class="muted">${pct(x.conf)} · ${t(x.via === "sound" ? "via_sound" : "via_photo")} · ${new Date(x.at).toLocaleString()}</small>
              </div>
            </li>`;
          }).join("")}</ul>
          <button class="btn ghost" id="clr">${t("clear_history")}</button>`
        : `<p class="muted">${t("recent_empty")}</p>`}
    </section>`;

    const c = $("#clr");
    if (c) {
      c.onclick = () => {
        store.set("recent", []);
        pages.recent();
      };
    }
  };

  // ---------- about and visit ----------
  pages.about = () =>
    view.innerHTML = `<section class="wrap narrow prose"><h1>${t("nav_about")}</h1>${PAGES.about[lang]}</section>`;

  pages.visit = () =>
    view.innerHTML = `<section class="wrap narrow prose"><h1>${t("nav_visit")}</h1>${PAGES.visit[lang]}</section>`;

  // ---------- Boatman Connect ----------
  pages.boatman = async () => {
    view.innerHTML = `
      <section class="wrap narrow">
        <h1>🚤 Boatman Connect</h1>
        <p class="muted">Private communication for authorised boatmen and sanctuary staff.</p>
        <div id="boatmanPanel" class="card-pad">
          <p class="loading">Checking login...</p>
        </div>
      </section>`;

    const panel = $("#boatmanPanel");

    const showLogin = () => {
      panel.innerHTML = `
        <h2>Secure Login</h2>
        <form id="boatmanLogin" class="form">
          <label>Username
            <input name="username" required minlength="3" maxlength="50" autocomplete="username">
          </label>
          <label>Password
            <input name="password" type="password" required minlength="12" maxlength="200" autocomplete="current-password">
          </label>
          <button class="btn big full">Login</button>
          <div id="boatmanOut"></div>
        </form>`;

      $("#boatmanLogin").onsubmit = async e => {
        e.preventDefault();

        const button = $("button", e.target);
        button.disabled = true;

        const form = new FormData(e.target);

        try {
          await api("/api/boatman/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              username: form.get("username"),
              password: form.get("password")
            })
          });

          await showDashboard();
        } catch (err) {
          $("#boatmanOut").innerHTML =
            `<p class="alert error">${esc(err.message)}</p>`;
          button.disabled = false;
        }
      };
    };

    const showDashboard = async () => {
      let user;

      try {
        user = await api("/api/boatman/me");
      } catch {
        showLogin();
        return;
      }

      panel.innerHTML = `
        <h2>Welcome, ${esc(user.display_name)}</h2>
        <p class="alert info">Role: <b>${esc(user.role)}</b></p>
        <p>You are signed in to Boatman Connect.</p>

        ${user.role === "admin" ? `
          <hr>
          <h3>Create an account</h3>

          <form id="boatmanCreate" class="form">
            <label>Full name
              <input name="display_name" required minlength="2" maxlength="100">
            </label>

            <label>Username
              <input name="username" required minlength="3" maxlength="50"
                pattern="[a-zA-Z0-9_.-]+" autocomplete="off">
            </label>

            <label>Temporary password
              <input name="password" type="password" required minlength="12" maxlength="200"
                autocomplete="new-password">
            </label>

            <label>Account role
              <select name="role">
                <option value="boatman">Boatman</option>
                <option value="staff">Sanctuary staff</option>
              </select>
            </label>

            <button class="btn">Create account</button>
            <div id="createOut"></div>
          </form>

          <div id="boatmanUsers"></div>
        ` : `
          <p class="muted">Your private communication dashboard will be added after the security checks.</p>
        `}

        <button class="btn ghost" id="boatmanLogout">Logout</button>
      `;

      if (user.role === "admin") {
        const loadUsers = async () => {
          try {
            const users = await api("/api/boatman/users");

            $("#boatmanUsers").innerHTML = `
              <h3>Registered accounts</h3>
              <ul class="boatman-user-list">
                ${users.map(u => `
                  <li>
                    <strong>${esc(u.display_name)}</strong><br>
                    Username: ${esc(u.username || "")}<br>
                    Role: ${esc(u.role)}<br>
                    Status: ${u.is_active ? "Active" : "Disabled"}<br>

                    ${u.role !== "admin" ? `
                      <button class="btn ghost" type="button"
                        data-reset-user="${esc(u.id)}">
                        Reset Password
                      </button>
                    ` : ""}
                  </li>
                `).join("")}
              </ul>
            `;

            $$("[data-reset-user]", $("#boatmanUsers")).forEach(button => {
              button.onclick = async () => {
                const userId = button.dataset.resetUser;

                const newPassword = prompt(
                  "Enter a new password (12 to 200 characters):"
                );

                if (newPassword === null) return;

                if (newPassword.length < 12 || newPassword.length > 200) {
                  alert("Password must contain 12 to 200 characters.");
                  return;
                }

                if (!confirm("Reset this account's password?")) return;

                button.disabled = true;

                try {
                  await api(
                    `/api/boatman/users/${encodeURIComponent(userId)}/reset-password`,
                    {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        password: newPassword
                      })
                    }
                  );

                  alert("Password reset successfully. The user must log in again.");
                } catch (err) {
                  alert("Password reset failed: " + err.message);
                } finally {
                  button.disabled = false;
                }
              };
            });
          } catch (err) {
            $("#boatmanUsers").textContent = err.message;
          }
        };

        $("#boatmanCreate").onsubmit = async e => {
          e.preventDefault();

          const button = $("button", e.target);
          button.disabled = true;

          const f = new FormData(e.target);

          try {
            await api("/api/boatman/users", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                display_name: f.get("display_name"),
                username: f.get("username"),
                password: f.get("password"),
                role: f.get("role")
              })
            });

            e.target.reset();

            $("#createOut").innerHTML =
              `<p class="alert info">Account created successfully.</p>`;

            await loadUsers();
          } catch (err) {
            $("#createOut").innerHTML =
              `<p class="alert error">${esc(err.message)}</p>`;
          }

          button.disabled = false;
        };

        await loadUsers();
      }

      $("#boatmanLogout").onclick = async () => {
        try {
          await api("/api/boatman/logout", { method: "POST" });
        } finally {
          showLogin();
        }
      };
    };

    try {
      await api("/api/boatman/me");
      await showDashboard();
    } catch {
      showLogin();
    }
  };

  // ---------- contact ----------
  pages.contact = () => {
    view.innerHTML = `<section class="wrap narrow">
      <h1>${t("contact_title")}</h1>
      <form id="cf" class="card-pad form">
        <label>${t("name")}<input name="name" maxlength="100"></label>
        <label>${t("email")}<input name="email" type="email" maxlength="200"></label>
        <label>${t("message")}
          <textarea name="message" required minlength="2" maxlength="4000" rows="5"></textarea>
        </label>
        <button class="btn">${t("send")}</button>
        <div id="cfOut"></div>
      </form>
    </section>`;

    $("#cf").onsubmit = async e => {
      e.preventDefault();

      const body = JSON.stringify(Object.fromEntries(new FormData(e.target)));

      try {
        await api("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body
        });

        e.target.reset();
        $("#cfOut").innerHTML = `<p class="alert info">${t("sent")}</p>`;
      } catch (err) {
        $("#cfOut").innerHTML = `<p class="alert error">${esc(err.message)}</p>`;
      }
    };
  };

  // ---------- phone URL ----------
  async function phoneUrl() {
    try {
      const s = await api("/api/server-info");
      const host = location.hostname;

      if (host !== "localhost" && host !== "127.0.0.1") {
        return location.origin + "/";
      }

      return s.lan_urls[0] || location.origin + "/";
    } catch {
      return location.origin + "/";
    }
  }

  // ---------- QR page ----------
  pages.qr = async () => {
    let stopCam = null, raf;
    const u = await phoneUrl();

    view.innerHTML = `<section class="wrap narrow center">
      <h1>${t("qr_title")}</h1>
      <img id="qr" src="/api/qr.png?size=12&url=${encodeURIComponent(u)}" alt="QR" class="qr-big">
      <p><b>${t("qr_link")}:</b> <a href="${esc(u)}">${esc(u)}</a></p>

      <div class="rec-btns center">
        <a class="btn" download="ranganathittu-qr.png"
          href="/api/qr.png?size=16&url=${encodeURIComponent(u)}">⬇ ${t("qr_download")}</a>
        <button class="btn ghost" id="cp">${t("copy_link")}</button>
        <button class="btn ghost" id="sh">${t("share_link")}</button>
      </div>

      ${u.startsWith("http:") ? `<p class="alert warn small">${t("qr_https_note")}</p>` : ""}

      <hr>
      <h2>${t("qr_scan")}</h2>
      <button class="btn" id="scan">📷 ${t("qr_scan")}</button>

      <div id="scanWrap" hidden>
        <video id="sv" muted playsinline></video>
        <button class="btn ghost" id="stopScan">${t("qr_stop")}</button>
      </div>

      <div id="scanOut"></div>
    </section>`;

    $("#cp").onclick = async () => {
      try {
        await navigator.clipboard.writeText(u);
        toast(t("copied"));
      } catch {
        prompt(t("copy_link"), u);
      }
    };

    $("#sh").onclick = () => share(t("app_title"), u);

    const stop = () => {
      cancelAnimationFrame(raf);
      stopCam && stopCam();
      stopCam = null;
      $("#scanWrap").hidden = true;
    };

    $("#scan").onclick = async () => {
      const v = $("#sv");

      try {
        stopCam = await Media.openCamera(v);
      } catch (e) {
        $("#scanOut").innerHTML =
          `<p class="alert error">${t(e.code === "insecure" ? "mic_insecure" : "mic_denied")}</p>`;
        return;
      }

      $("#scanWrap").hidden = false;

      const c = document.createElement("canvas");
      const ctx = c.getContext("2d", { willReadFrequently: true });

      const tick = () => {
        if (v.readyState >= 2) {
          c.width = v.videoWidth;
          c.height = v.videoHeight;
          ctx.drawImage(v, 0, 0);

          const code = jsQR(
            ctx.getImageData(0, 0, c.width, c.height).data,
            c.width,
            c.height
          );

          if (code && code.data) {
            stop();

            const safe = /^https?:\/\//i.test(code.data);

            $("#scanOut").innerHTML =
              `<p class="alert info">${t("qr_found")} <b>${esc(code.data)}</b></p>` +
              `${safe ? `<a class="btn" href="${esc(code.data)}">${t("qr_open")}</a>` : ""}`;

            return;
          }
        }

        raf = requestAnimationFrame(tick);
      };

      tick();
    };

    $("#stopScan").onclick = stop;
    cleanup = stop;
  };

  // ---------- website shell ----------
  function applyLang() {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach(el => {
      el.textContent = t(el.dataset.i18n);
    });
    $("#lang").value = lang;
  }

  function route() {
    if (cleanup) {
      try { cleanup(); }
      catch {}
      cleanup = null;
    }

    const [, page = "home", arg] = (location.hash || "#/").split("/");

    $$("nav a").forEach(a => {
      a.classList.toggle(
        "active",
        a.getAttribute("href") === `#/${page === "home" ? "" : page}`
      );
    });

    document.body.classList.remove("menu-open");
    (pages[page] || pages.home)(arg && decodeURIComponent(arg));
    window.scrollTo(0, 0);
  }

  async function init() {
    $("#lang").onchange = e => {
      lang = e.target.value;
      store.set("lang", lang);
      applyLang();
      route();
    };

    $("#menuBtn").onclick = () => {
      document.body.classList.toggle("menu-open");
    };

    applyLang();

    view.innerHTML = `<div class="loading wrap">
      <span class="spinner"></span>${t("loading")}
    </div>`;

    try {
      [birds, site] = await Promise.all([
        api("/api/birds"),
        api("/api/site")
      ]);
    } catch (e) {
      view.innerHTML = `<div class="wrap"><p class="alert error">${esc(e.message)}</p></div>`;
      return;
    }

    window.addEventListener("hashchange", route);
    route();
  }

  init();
})();
