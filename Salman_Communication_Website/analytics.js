/* =====================================================
   SALMAN COMMUNICATION - Visitor Analytics Tracker
   Records: page views + every link click, with
   location (country/city), device, source, timestamp.
===================================================== */

(function () {
    "use strict";

    var CFG = window.SC_FIREBASE || {};
    var LIVE = !!(CFG.apiKey && CFG.projectId);
    var DEMO_KEY = "sc_events_demo";
    var FB_VER = "10.12.5";

    /* ---------- safe storage (Safari private mode etc.) ---------- */
    function get(store, k) { try { return store.getItem(k); } catch (e) { return null; } }
    function set(store, k, v) { try { store.setItem(k, v); } catch (e) { } }

    /* ---------- owner / bot filter ---------- */
    var q = new URLSearchParams(location.search);
    if (q.get("notrack") === "1") set(localStorage, "sc_ignore", "1");
    if (q.get("track") === "1") set(localStorage, "sc_ignore", "0");

    var ua = navigator.userAgent || "";
    var skip = get(localStorage, "sc_ignore") === "1" ||
        navigator.webdriver ||
        /bot|crawl|spider|headless|lighthouse|facebookexternalhit|preview/i.test(ua);

    if (skip) { return; }

    /* ---------- ids ---------- */
    function uid() {
        if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
        return "id-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    }

    var vid = get(localStorage, "sc_vid");
    var newVisitor = false;
    if (!vid) { vid = uid(); set(localStorage, "sc_vid", vid); newVisitor = true; }

    var sid = get(sessionStorage, "sc_sid");
    if (!sid) { sid = uid(); set(sessionStorage, "sc_sid", sid); }

    /* ---------- device / source ---------- */
    function parseUA() {
        var os = "Other";
        if (/Android/i.test(ua)) os = "Android";
        else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
        else if (/Windows/i.test(ua)) os = "Windows";
        else if (/Mac OS X/i.test(ua)) os = "macOS";
        else if (/Linux/i.test(ua)) os = "Linux";

        var browser = "Other";
        if (/Instagram/i.test(ua)) browser = "Instagram app";
        else if (/FBAN|FBAV|FB_IAB/i.test(ua)) browser = "Facebook app";
        else if (/musical_ly|TikTok|Bytedance/i.test(ua)) browser = "TikTok app";
        else if (/EdgA?\/|Edg\//.test(ua)) browser = "Edge";
        else if (/OPR\/|Opera/.test(ua)) browser = "Opera";
        else if (/SamsungBrowser/i.test(ua)) browser = "Samsung Internet";
        else if (/Firefox|FxiOS/i.test(ua)) browser = "Firefox";
        else if (/Chrome|CriOS/i.test(ua)) browser = "Chrome";
        else if (/Safari/i.test(ua)) browser = "Safari";

        var device = "desktop";
        if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) device = "tablet";
        else if (/Mobi|iPhone|Android/i.test(ua)) device = "mobile";

        return { os: os, browser: browser, device: device };
    }

    function resolveSource() {
        var utm = q.get("utm_source");
        if (utm) return utm.toLowerCase().slice(0, 40);
        if (/Instagram/i.test(ua)) return "instagram";
        if (/FBAN|FBAV|FB_IAB/i.test(ua)) return "facebook";
        if (/musical_ly|TikTok|Bytedance/i.test(ua)) return "tiktok";
        var host = "";
        try { host = new URL(document.referrer).hostname.replace(/^www\./, ""); } catch (e) { }
        if (!host) return "direct";
        if (/instagram\.com$/.test(host)) return "instagram";
        if (/(facebook|fb)\.com$/.test(host)) return "facebook";
        if (/tiktok\.com$/.test(host)) return "tiktok";
        if (/(whatsapp\.com|wa\.me)$/.test(host)) return "whatsapp";
        if (/google\./.test(host)) return "google";
        if (/youtube\.com$|youtu\.be$/.test(host)) return "youtube";
        if (/(twitter|x)\.com$|^t\.co$/.test(host)) return "twitter";
        return host.slice(0, 60);
    }

    /* ---------- geo (IP lookup, cached per session) ---------- */
    var geoPromise;
    function getGeo() {
        if (geoPromise) return geoPromise;
        geoPromise = (async function () {
            var cached = get(sessionStorage, "sc_geo");
            if (cached) { try { return JSON.parse(cached); } catch (e) { } }
            try {
                var ctl = new AbortController();
                var timer = setTimeout(function () { ctl.abort(); }, 3500);
                var r = await fetch("https://ipwho.is/?fields=success,ip,country,country_code,region,city,latitude,longitude,connection", { signal: ctl.signal });
                clearTimeout(timer);
                var j = await r.json();
                if (j && j.success !== false) {
                    var g = {
                        ip: j.ip || "", country: j.country || "Unknown", countryCode: j.country_code || "",
                        region: j.region || "", city: j.city || "Unknown",
                        lat: typeof j.latitude === "number" ? j.latitude : null,
                        lon: typeof j.longitude === "number" ? j.longitude : null,
                        isp: (j.connection && j.connection.isp) || ""
                    };
                    set(sessionStorage, "sc_geo", JSON.stringify(g));
                    return g;
                }
            } catch (e) { }
            return { ip: "", country: "Unknown", countryCode: "", region: "", city: "Unknown", lat: null, lon: null, isp: "" };
        })();
        return geoPromise;
    }

    /* ---------- storage backends ---------- */
    function loadScript(src) {
        return new Promise(function (res, rej) {
            var s = document.createElement("script");
            s.src = src; s.onload = res; s.onerror = rej;
            document.head.appendChild(s);
        });
    }

    var dbPromise;
    function getDb() {
        if (!dbPromise) {
            dbPromise = (async function () {
                var base = "https://www.gstatic.com/firebasejs/" + FB_VER + "/";
                await loadScript(base + "firebase-app-compat.js");
                await loadScript(base + "firebase-firestore-compat.js");
                if (!firebase.apps.length) {
                    firebase.initializeApp({
                        apiKey: CFG.apiKey, authDomain: CFG.authDomain,
                        projectId: CFG.projectId, appId: CFG.appId
                    });
                }
                return firebase.firestore();
            })();
        }
        return dbPromise;
    }

    async function store(ev) {
        if (LIVE) {
            var db = await getDb();
            await db.collection("events").add(ev);
        } else {
            var list = [];
            try { list = JSON.parse(get(localStorage, DEMO_KEY) || "[]"); } catch (e) { }
            ev.id = "d" + ev.ts + Math.random().toString(36).slice(2, 6);
            list.push(ev);
            if (list.length > 5000) list = list.slice(-5000);
            set(localStorage, DEMO_KEY, JSON.stringify(list));
        }
    }

    /* ---------- build + send an event ---------- */
    async function send(type, extra) {
        try {
            var geo = await getGeo();
            var d = parseUA();
            extra = extra || {};

            var ev = {
                type: type,
                ts: Date.now(),
                vid: vid,
                sid: sid,
                newVisitor: newVisitor && type === "pageview",
                link: extra.link || "",
                linkTitle: extra.linkTitle || "",
                url: (extra.url || "").slice(0, 500),
                placement: extra.placement || "",
                ip: geo.ip,
                country: geo.country,
                countryCode: geo.countryCode,
                region: geo.region,
                city: geo.city,
                lat: geo.lat,
                lon: geo.lon,
                isp: geo.isp,
                device: d.device,
                os: d.os,
                browser: d.browser,
                screen: screen.width + "x" + screen.height,
                lang: (navigator.language || "").slice(0, 20),
                tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || "").slice(0, 60),
                referrer: (document.referrer || "").slice(0, 300),
                source: resolveSource(),
                utm: [q.get("utm_source"), q.get("utm_medium"), q.get("utm_campaign")].filter(Boolean).join(" / ").slice(0, 120),
                ua: ua.slice(0, 400)
            };

            await store(ev);
        } catch (e) {
            if (window.console) console.warn("[analytics]", e);
        }
    }

    /* ---------- page view (once per page load) ---------- */
    send("pageview");

    /* ---------- click tracking (every tagged link) ---------- */
    document.addEventListener("click", function (e) {
        var a = e.target.closest && e.target.closest("a[data-track]");
        if (!a) return;
        send("click", {
            link: a.dataset.track,
            linkTitle: a.dataset.title || a.dataset.track,
            url: a.href,
            placement: a.dataset.placement || "button"
        });
    }, true);

    if (window.console) console.info("[analytics] " + (LIVE ? "live" : "DEMO") + " mode");
})();
