(function(){
  const c = window.BYE_CONFIG || {};
  const $ = (s)=>document.querySelector(s);
  // Store owner: update `window.BYE_CONFIG.upiId` in config.js (or fallback below) to change the receipt UPI ID.
  const storeUpiId = String(c.upiId || "byefashions@upi").trim() || "byefashions@upi";
  if(window.BYE_CONFIG && !window.BYE_CONFIG.upiId) window.BYE_CONFIG.upiId = storeUpiId;
  const waPhoneDigits = String(c.phoneDigits || "918143060470").replace(/\D/g, "") || "918143060470";
  const WHATSAPP_INQUIRY_GREETING = "Hello BYE FASHIONS, I'm contacting you from your website regarding your collection.";
  const wa = (message)=>`https://wa.me/${waPhoneDigits}?text=${encodeURIComponent(message || WHATSAPP_INQUIRY_GREETING)}`;
  const getWhatsAppInquiryUrl = (message)=>wa(message);
  window.getWhatsAppInquiryUrl = getWhatsAppInquiryUrl;
  const links = {
    whatsapp: getWhatsAppInquiryUrl(),
    whatsappGroup: c.whatsappGroup || wa("Hi BYE FASHIONS, please share your WhatsApp collections group invite link."),
    instagram: c.instagram || "https://www.instagram.com/byefashions/",
    facebook: c.facebook || "https://www.facebook.com/share/19vettw421/",
    youtube: c.youtube || "https://www.youtube.com/@byefashions",
    linktree: c.linktree || "#",
    maps: c.mapsUrl || c.mapsSearchUrl || ("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(c.address || "BYE FASHIONS Madanapalle")),
    mapsSearch: c.mapsSearchUrl || ("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(c.address || "BYE FASHIONS Madanapalle"))
  };

  function syncDataLinksToDom(){
    document.querySelectorAll("[data-link]").forEach(a=>{
      const key=a.dataset.link;
      if(!key || !(key in links)) return;
      a.href=links[key] || "#";
      if(a.href!=="#" && !a.href.endsWith("#")){
        a.target="_blank";
        a.rel="noopener noreferrer";
      }
    });
  }

  const DEFAULT_STORE_MAP_EMBED = "https://maps.google.com/maps?q=BYE+FASHIONS+Madanapalle+Andhra+Pradesh&t=&z=17&ie=UTF8&iwloc=B&output=embed";

  function applyStoreMapSettings(profile = {}){
    const iframe = document.getElementById("storeMapIframe");
    if(!iframe || !profile || typeof profile !== "object") return;
    const rawEmbed = String(profile.mapEmbedUrl || profile.mapsEmbedUrl || "").trim();
    const rawLat = profile.lat ?? profile.latitude ?? profile.storeLat ?? (profile.coordinates && profile.coordinates.lat);
    const rawLng = profile.lng ?? profile.longitude ?? profile.storeLng ?? (profile.coordinates && profile.coordinates.lng);
    const lat = Number(rawLat);
    const lng = Number(rawLng);
    let nextSrc = "";
    if(rawEmbed && /^https:\/\/(www\.)?google\.[^/]+\/maps/i.test(rawEmbed)){
      nextSrc = rawEmbed;
    } else if(Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0)){
      nextSrc = `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng} (BYE FASHIONS)`)}&t=&z=17&ie=UTF8&iwloc=B&output=embed`;
    } else {
      const placeQuery = String(profile.mapQuery || profile.placeQuery || profile.storeMapQuery || "").trim();
      if(placeQuery){
        nextSrc = `https://maps.google.com/maps?q=${encodeURIComponent(placeQuery)}&t=&z=17&ie=UTF8&iwloc=B&output=embed`;
      }
    }
    if(nextSrc && iframe.src !== nextSrc){
      iframe.src = nextSrc;
    } else if(!iframe.getAttribute("src")){
      iframe.src = DEFAULT_STORE_MAP_EMBED;
    }
  }

  function applyStoreSocialLinks(profile = {}){
    if(!profile || typeof profile !== "object") return;
    const ig = String(profile.instagramUrl || profile.instagram || profile.igUrl || "").trim();
    const yt = String(profile.youtubeUrl || profile.youtube || profile.ytUrl || "").trim();
    const fb = String(profile.facebookUrl || profile.facebook || profile.fbUrl || "").trim();
    const mapUrl = String(profile.mapsUrl || profile.mapUrl || "").trim();
    const mapSearch = String(profile.mapsSearchUrl || "").trim();
    if(ig && /^https?:\/\//i.test(ig)) links.instagram = ig;
    if(yt && /^https?:\/\//i.test(yt)) links.youtube = yt;
    if(fb && /^https?:\/\//i.test(fb)) links.facebook = fb;
    if(mapUrl && /^https?:\/\//i.test(mapUrl)) links.maps = mapUrl;
    if(mapSearch && /^https?:\/\//i.test(mapSearch)) links.mapsSearch = mapSearch;
    applyStoreMapSettings(profile);
    syncDataLinksToDom();
  }
  window.applyStoreSocialLinks = applyStoreSocialLinks;

  syncDataLinksToDom();

  document.querySelectorAll("[data-wa-message]").forEach(a=>{
    a.href=getWhatsAppInquiryUrl(a.dataset.waMessage);
    a.target="_blank";
    a.rel="noopener noreferrer";
  });

  ["#contactUsBtn", "#floatingWhatsAppBtn"].forEach(sel=>{
    const el=$(sel);
    if(!el) return;
    el.href=getWhatsAppInquiryUrl();
    el.target="_blank";
    el.rel="noopener noreferrer";
  });

  if($("#shopAddress")) $("#shopAddress").textContent = c.address || "";
  if($("#shopPhone")) {
    $("#shopPhone").textContent = c.phoneDisplay || "";
    $("#shopPhone").href = "tel:+" + (c.phoneDigits || "");
  }
  if($("#shopEmail")) {
    $("#shopEmail").textContent = c.email || "";
    $("#shopEmail").href = "mailto:" + (c.email || "");
  }

  function updateStoreHoursBadge(){
    const badge=document.getElementById("storeHoursBadge");
    if(!badge) return;
    try{
      const parts=new Intl.DateTimeFormat("en-US",{
        timeZone:"Asia/Kolkata",
        hour:"numeric",
        minute:"numeric",
        hour12:false
      }).formatToParts(new Date());
      let hour=Number(parts.find((p)=>p.type==="hour")?.value ?? 0);
      if(hour===24) hour=0;
      const minute=Number(parts.find((p)=>p.type==="minute")?.value ?? 0);
      const totalMins=hour*60+minute;
      const isOpen=totalMins>=600 && totalMins<1290;
      badge.classList.toggle("is-open-now", isOpen);
      badge.classList.toggle("is-closed-now", !isOpen);
      badge.innerHTML="";
      const dot=document.createElement("span");
      dot.className="store-hours-dot";
      dot.setAttribute("aria-hidden","true");
      const text=document.createElement("span");
      text.textContent=isOpen
        ? "Open Now in Madanapalle (Closes 9:30 PM)"
        : "Currently Closed • Opens at 10:00 AM";
      badge.append(dot, text);
    }catch(e){
      badge.hidden=true;
    }
  }
  updateStoreHoursBadge();
  setInterval(updateStoreHoursBadge, 60000);

  function escapeAttr(str){
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function parseInstagramMedia(urlObj){
    if(!urlObj || !/(^|\.)instagram\.com$/i.test(urlObj.hostname)) return null;
    const match = urlObj.pathname.match(/\/(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i);
    if(!match) return null;
    const rawType = match[1].toLowerCase();
    const type = rawType === "reels" ? "reel" : rawType;
    const id = match[2];
    return {
      embedUrl: `https://www.instagram.com/${type}/${id}/embed/`,
      cleanUrl: `https://www.instagram.com/${type}/${id}/`
    };
  }

  function getInstagramCleanUrl(rawUrl){
    const clean = String(rawUrl || "").trim();
    if(!clean) return "";
    try{
      const parsed = parseInstagramMedia(new URL(clean));
      return parsed ? parsed.cleanUrl : "";
    }catch(e){
      return "";
    }
  }
  window.getInstagramCleanUrl = getInstagramCleanUrl;

  function extractYouTubeId(url){
    const raw = String(url || "").trim();
    if(!raw) return "";
    try{
      const u = new URL(raw);
      let id = "";
      if(/(^|\.)youtu\.be$/i.test(u.hostname)){
        id = u.pathname.replace(/^\/+/, "");
      } else if(u.hostname.includes("youtube.com") || u.hostname.includes("youtube-nocookie.com")){
        if(u.pathname.includes("/shorts/")){
          id = u.pathname.split("/shorts/")[1] || "";
        } else if(u.pathname.includes("/embed/")){
          id = u.pathname.split("/embed/")[1] || "";
        } else if(u.pathname.includes("/live/")){
          id = u.pathname.split("/live/")[1] || "";
        } else {
          id = u.searchParams.get("v") || "";
        }
      }
      return id ? id.split(/[?&/#]/)[0].trim() : "";
    }catch(e){
      const m = raw.match(/(?:youtu\.be\/|youtube\.com\/(?:shorts\/|embed\/|watch\?.*?v=))([A-Za-z0-9_-]{6,})/i);
      return m ? m[1] : "";
    }
  }
  window.extractYouTubeId = extractYouTubeId;
  const youtubeVideoId = extractYouTubeId;

  function isDirectVideoUrl(urlObj, rawUrl){
    const rawLower = String(rawUrl || "").toLowerCase();
    let decodedPath = "";
    try{
      decodedPath = decodeURIComponent(urlObj ? urlObj.pathname : rawLower).toLowerCase();
    }catch(e){
      decodedPath = rawLower;
    }
    return /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(decodedPath) || /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(rawLower);
  }

  let ytApiLoading = false;
  let ytApiReady = Boolean(window.YT && typeof window.YT.Player === "function");
  const ytApiQueue = [];

  function flushYtApiQueue(){
    ytApiReady = true;
    while(ytApiQueue.length > 0){
      const fn = ytApiQueue.shift();
      try{
        if(typeof fn === "function") fn();
      }catch(e){}
    }
  }

  function ensureYouTubeIframeApi(onReady){
    if(window.YT && typeof window.YT.Player === "function"){
      ytApiReady = true;
      if(typeof onReady === "function") onReady();
      return;
    }
    if(typeof onReady === "function") ytApiQueue.push(onReady);
    if(ytApiLoading) return;
    ytApiLoading = true;

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function(){
      if(typeof prevReady === "function"){
        try{ prevReady(); }catch(e){}
      }
      flushYtApiQueue();
    };

    if(!document.querySelector('script[src*="youtube.com/iframe_api"]')){
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      const firstScript = document.getElementsByTagName("script")[0];
      if(firstScript && firstScript.parentNode){
        firstScript.parentNode.insertBefore(tag, firstScript);
      }else{
        document.head.appendChild(tag);
      }
    }
  }

  // Load official YouTube IFrame Player API asynchronously once on page load
  ensureYouTubeIframeApi();

  function sendYouTubeCommand(iframe, func){
    if(!iframe || !iframe.contentWindow) return;
    try{
      iframe.contentWindow.postMessage(JSON.stringify({ event: "command", func, args: "" }), "*");
    }catch(e){}
  }

  /**
   * Builds responsive frameless 9:16 inline embed HTML for Instagram Reels/Posts/IGTV,
   * YouTube/Shorts, or direct MP4/WebM/MOV video URLs.
   */
  function buildEmbedMediaHtml(rawUrl, options = {}){
    const cleanUrl = String(rawUrl || "").trim();
    if(!cleanUrl) return "";

    let urlObj = null;
    try{
      urlObj = new URL(cleanUrl);
    }catch(e){
      urlObj = null;
    }

    const title = String(options.title || "BYE FASHIONS Lookbook Video").trim();
    const safeTitle = escapeAttr(title);
    const lookbookMode = Boolean(options.lookbookMode);
    const shieldHtml = lookbookMode
      ? `<div class="lookbook-pointer-shield" role="button" tabindex="0" aria-label="${escapeAttr("Play " + title)}"><span class="lookbook-hover-pill">Hover or Tap to Play</span></div>`
      : "";

    const ig = parseInstagramMedia(urlObj);
    if(ig){
      const extPill = options.showInlineExternalLink
        ? `<a class="embed-ext-pill" href="${escapeAttr(ig.cleanUrl)}" target="_blank" rel="noopener noreferrer">Open on Instagram ↗</a>`
        : "";
      return (
        `<div class="embed-media-wrap is-instagram" data-media-kind="instagram">` +
          `<div class="lookbook-video-viewport is-instagram-viewport">` +
            `<iframe src="${escapeAttr(ig.embedUrl)}" title="${safeTitle}" allowtransparency="true" scrolling="no" loading="lazy" allow="encrypted-media" allowfullscreen></iframe>` +
            shieldHtml +
          `</div>` +
          extPill +
        `</div>`
      );
    }

    const ytId = extractYouTubeId(cleanUrl);
    if(ytId){
      const encodedId = encodeURIComponent(ytId);
      const speakerBtn = lookbookMode
        ? `<button type="button" class="lookbook-speaker-btn is-bottom-pill" data-muted="true" aria-pressed="true" aria-label="Unmute video" title="Toggle sound">🔇 Mute</button>`
        : `<button type="button" class="lookbook-speaker-btn" data-muted="true" aria-pressed="true" aria-label="Unmute video" title="Toggle sound">🔇</button>`;

      if(lookbookMode){
        const thumbUrl = escapeAttr(options.poster || `https://i.ytimg.com/vi/${encodedId}/hqdefault.jpg`);
        return (
          `<div class="embed-media-wrap is-youtube is-yt-lookbook" data-media-kind="youtube" data-yt-id="${escapeAttr(ytId)}">` +
            `<div class="lookbook-video-viewport is-youtube-viewport">` +
              `<div class="lookbook-yt-player-host"></div>` +
              `<img class="lookbook-yt-thumb" src="${thumbUrl}" alt="${safeTitle}" loading="lazy">` +
              shieldHtml +
              speakerBtn +
            `</div>` +
          `</div>`
        );
      }

      const autoplayVal = options.autoplay ? "1" : "0";
      const ytEmbedUrl = `https://www.youtube.com/embed/${encodedId}?autoplay=${autoplayVal}&mute=1&loop=1&playlist=${encodedId}&controls=1&modestbranding=1&playsinline=1&rel=0&enablejsapi=1`;
      return (
        `<div class="embed-media-wrap is-youtube" data-media-kind="youtube" data-yt-id="${escapeAttr(ytId)}">` +
          `<div class="lookbook-video-viewport is-youtube-viewport">` +
            `<iframe src="${escapeAttr(ytEmbedUrl)}" title="${safeTitle}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>` +
            speakerBtn +
          `</div>` +
        `</div>`
      );
    }

    if(options.forceVideo || isDirectVideoUrl(urlObj, cleanUrl)){
      const posterAttr = options.poster ? ` poster="${escapeAttr(options.poster)}"` : "";
      const safeSrc = escapeAttr(cleanUrl);
      const videoAttrs = lookbookMode
        ? `playsinline muted loop preload="metadata"`
        : `playsinline autoplay muted loop controls preload="metadata"`;
      const speakerBtn = lookbookMode
        ? `<button type="button" class="lookbook-speaker-btn is-bottom-pill" data-muted="true" aria-pressed="true" aria-label="Unmute video" title="Toggle sound">🔇 Mute</button>`
        : `<button type="button" class="lookbook-speaker-btn" data-muted="true" aria-pressed="true" aria-label="Unmute video" title="Toggle sound">🔇</button>`;
      return (
        `<div class="embed-media-wrap is-direct-video" data-media-kind="mp4">` +
          `<div class="lookbook-video-viewport is-native-video-viewport">` +
            `<video src="${safeSrc}"${posterAttr} ${videoAttrs}></video>` +
            shieldHtml +
            speakerBtn +
          `</div>` +
        `</div>`
      );
    }

    if(urlObj && (urlObj.protocol === "https:" || urlObj.protocol === "http:")){
      return (
        `<div class="embed-media-wrap is-link-fallback">` +
          `<a class="embed-ext-pill" href="${escapeAttr(cleanUrl)}" target="_blank" rel="noopener noreferrer">Watch Video Reel ↗</a>` +
        `</div>`
      );
    }
    return "";
  }

  let activeLookbookCard = null;
  let activeLookbookIframe = null;
  let lookbookSectionObserver = null;
  let lookbookCardsObserver = null;
  const ytPlayersByCard = new WeakMap();
  const activeYtPlayers = new Set();

  function updateSpeakerBtnUi(btn, isMuted){
    if(!btn) return;
    btn.dataset.muted = String(isMuted);
    btn.setAttribute("aria-pressed", String(isMuted));
    btn.setAttribute("aria-label", isMuted ? "Unmute video" : "Mute video");
    btn.textContent = btn.classList.contains("is-bottom-pill")
      ? (isMuted ? "🔇 Mute" : "🔊 Sound")
      : (isMuted ? "🔇" : "🔊");
  }

  function pauseAllActiveYouTubePlayers(exceptPlayer = null){
    activeYtPlayers.forEach((player)=>{
      if(player === exceptPlayer) return;
      try{
        if(typeof player.pauseVideo === "function"){
          player.pauseVideo();
        }
      }catch(e){}
    });
  }

  function ensureYouTubePlayerForCard(card){
    const ytWrap = card ? card.querySelector(".embed-media-wrap.is-yt-lookbook[data-yt-id]") : null;
    if(!ytWrap) return;
    const ytId = ytWrap.dataset.ytId || "";
    const host = ytWrap.querySelector(".lookbook-yt-player-host");
    if(!ytId || !host) return;

    const existing = ytPlayersByCard.get(card);
    if(existing && existing.ready && existing.player){
      pauseAllActiveYouTubePlayers(existing.player);
      try{
        if(card.dataset.userUnmuted === "1"){
          existing.player.unMute();
        }else{
          existing.player.mute();
        }
        existing.player.playVideo();
        const frame = ytWrap.querySelector("iframe");
        if(frame) activeLookbookIframe = frame;
      }catch(e){}
      return;
    }

    if(existing && existing.creating){
      return;
    }

    const state = { ready: false, creating: true, player: null };
    ytPlayersByCard.set(card, state);

    ensureYouTubeIframeApi(()=>{
      if(!card.isConnected || !host.isConnected){
        state.creating = false;
        return;
      }
      if(!host.id){
        host.id = "byeYtPlayer_" + Math.random().toString(36).slice(2, 9);
      }
      const mountNode = document.createElement("div");
      mountNode.id = host.id + "_frame";
      host.innerHTML = "";
      host.appendChild(mountNode);

      try{
        const player = new window.YT.Player(mountNode, {
          videoId: ytId,
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 1,
            mute: 1,
            controls: 0,
            rel: 0,
            playsinline: 1,
            loop: 1,
            playlist: ytId,
            modestbranding: 1
          },
          events: {
            onReady: (event)=>{
              state.ready = true;
              state.creating = false;
              state.player = event.target;
              activeYtPlayers.add(event.target);

              const frame = ytWrap.querySelector("iframe");
              if(activeLookbookCard === card){
                if(frame) activeLookbookIframe = frame;
                if(card.dataset.userUnmuted === "1"){
                  event.target.unMute();
                }else{
                  event.target.mute();
                }
                event.target.playVideo();
              }else{
                event.target.mute();
                event.target.pauseVideo();
              }
            },
            onStateChange: (event)=>{
              if(window.YT && window.YT.PlayerState){
                if(event.data === window.YT.PlayerState.PLAYING && activeLookbookCard === card){
                  card.classList.add("is-yt-playing");
                }else if(event.data === window.YT.PlayerState.PAUSED){
                  card.classList.remove("is-yt-playing");
                }
              }
            }
          }
        });
        state.player = player;
      }catch(e){
        state.creating = false;
      }
    });
  }

  function deactivateLookbookCard(card = activeLookbookCard){
    if(!card){
      pauseAllActiveYouTubePlayers(null);
      if(activeLookbookIframe){
        const parentIg = activeLookbookIframe.closest && activeLookbookIframe.closest(".embed-media-wrap.is-instagram");
        if(parentIg){
          try{
            activeLookbookIframe.src = activeLookbookIframe.src;
          }catch(e){}
        }
        activeLookbookIframe = null;
      }
      document.querySelectorAll(".lookbook-card.is-playing, .lookbook-card.is-yt-playing").forEach((other)=>{
        other.classList.remove("is-playing", "is-yt-playing");
        other.querySelectorAll("video").forEach((v)=>{
          try{ v.pause(); }catch(e){}
        });
        if(other.dataset.igActivated === "1"){
          const ig = other.querySelector(".embed-media-wrap.is-instagram iframe");
          if(ig){
            try{ ig.src = ig.src; }catch(e){}
          }
          delete other.dataset.igActivated;
        }
      });
      activeLookbookCard = null;
      return;
    }

    card.classList.remove("is-playing", "is-yt-playing");

    const video = card.querySelector(".embed-media-wrap.is-direct-video video");
    if(video){
      try{
        video.pause();
      }catch(e){}
    }

    const ytState = ytPlayersByCard.get(card);
    if(ytState && ytState.ready && ytState.player){
      try{
        ytState.player.pauseVideo();
      }catch(e){}
    }

    const ytFrame = card.querySelector(".embed-media-wrap.is-youtube:not(.is-yt-lookbook) iframe");
    if(ytFrame){
      ytFrame.dataset.pendingCmd = "pauseVideo";
      sendYouTubeCommand(ytFrame, "pauseVideo");
    }

    if(card.dataset.igActivated === "1"){
      const igFrame = card.querySelector(".embed-media-wrap.is-instagram iframe");
      if(igFrame){
        try{
          igFrame.src = igFrame.src;
        }catch(e){}
      }
      delete card.dataset.igActivated;
    }

    if(activeLookbookCard === card) activeLookbookCard = null;
    if(activeLookbookIframe && card.contains(activeLookbookIframe)){
      activeLookbookIframe = null;
    }
  }

  function activateLookbookCard(card){
    if(!card) return;

    if(activeLookbookCard === card && card.classList.contains("is-playing")){
      const video = card.querySelector(".embed-media-wrap.is-direct-video video");
      if(video && video.paused){
        video.play().catch(()=>{});
      }
      return;
    }

    if(activeLookbookCard && activeLookbookCard !== card){
      deactivateLookbookCard(activeLookbookCard);
    }

    document.querySelectorAll(".lookbook-card.is-playing").forEach((other)=>{
      if(other !== card) deactivateLookbookCard(other);
    });

    activeLookbookCard = card;
    card.classList.add("is-playing");

    const video = card.querySelector(".embed-media-wrap.is-direct-video video");
    if(video){
      pauseAllActiveYouTubePlayers(null);
      video.playsInline = true;
      video.loop = true;
      if(card.dataset.userUnmuted !== "1"){
        video.muted = true;
      }
      video.play().catch(()=>{
        video.muted = true;
        card.dataset.userUnmuted = "0";
        updateSpeakerBtnUi(card.querySelector(".lookbook-speaker-btn"), true);
        video.play().catch(()=>{});
      });
      activeLookbookIframe = null;
      return;
    }

    const ytLookbook = card.querySelector(".embed-media-wrap.is-yt-lookbook[data-yt-id]");
    if(ytLookbook){
      ensureYouTubePlayerForCard(card);
      return;
    }

    const ytFrame = card.querySelector(".embed-media-wrap.is-youtube iframe");
    if(ytFrame){
      activeLookbookIframe = ytFrame;
      ytFrame.dataset.pendingCmd = "playVideo";
      sendYouTubeCommand(ytFrame, "playVideo");
      return;
    }

    const igFrame = card.querySelector(".embed-media-wrap.is-instagram iframe");
    if(igFrame){
      pauseAllActiveYouTubePlayers(null);
      card.dataset.igActivated = "1";
      activeLookbookIframe = igFrame;
      try{
        igFrame.focus({ preventScroll: true });
      }catch(e){}
    }
  }

  window.pauseActiveLookbookReel = ()=>{
    deactivateLookbookCard(null);
  };

  window.addEventListener("blur", ()=>{
    setTimeout(()=>{
      const clickedIframe = document.activeElement;
      if(!clickedIframe || clickedIframe.tagName !== "IFRAME") return;
      const clickedCard = clickedIframe.closest ? clickedIframe.closest(".lookbook-card") : null;
      if(!clickedCard) return;

      if(activeLookbookIframe && clickedIframe !== activeLookbookIframe){
        const prevIgWrap = activeLookbookIframe.closest && activeLookbookIframe.closest(".embed-media-wrap.is-instagram");
        if(prevIgWrap){
          try{
            activeLookbookIframe.src = activeLookbookIframe.src;
          }catch(e){}
        }
      }
      if(activeLookbookCard && activeLookbookCard !== clickedCard){
        deactivateLookbookCard(activeLookbookCard);
      }
      if(clickedIframe.closest(".embed-media-wrap.is-instagram")){
        clickedCard.dataset.igActivated = "1";
      }
      activeLookbookIframe = clickedIframe;
      activeLookbookCard = clickedCard;
      clickedCard.classList.add("is-playing");
    }, 0);
  });

  function wireEmbedMediaInteractions(rootEl){
    if(!rootEl) return;
    rootEl.querySelectorAll(".embed-media-wrap").forEach((wrap)=>{
      const speakerBtn = wrap.querySelector(".lookbook-speaker-btn");
      const video = wrap.querySelector("video");
      const ytFrame = wrap.classList.contains("is-youtube") ? wrap.querySelector("iframe") : null;
      const shield = wrap.querySelector(".lookbook-pointer-shield");

      if(shield && shield.dataset.bound !== "1"){
        shield.dataset.bound = "1";
        shield.addEventListener("click", (event)=>{
          event.preventDefault();
          event.stopPropagation();
          const card = wrap.closest(".lookbook-card");
          if(card) activateLookbookCard(card);
        });
        shield.addEventListener("keydown", (event)=>{
          if(event.key === "Enter" || event.key === " "){
            event.preventDefault();
            const card = wrap.closest(".lookbook-card");
            if(card) activateLookbookCard(card);
          }
        });
      }

      if(ytFrame && ytFrame.dataset.loadBound !== "1"){
        ytFrame.dataset.loadBound = "1";
        ytFrame.addEventListener("load", ()=>{
          ytFrame.dataset.ytReady = "1";
          if(ytFrame.dataset.pendingCmd){
            sendYouTubeCommand(ytFrame, ytFrame.dataset.pendingCmd);
          }
          if(ytFrame.dataset.pendingMuteCmd){
            sendYouTubeCommand(ytFrame, ytFrame.dataset.pendingMuteCmd);
          }
        });
      }

      if(!speakerBtn || speakerBtn.dataset.bound === "1") return;
      speakerBtn.dataset.bound = "1";

      speakerBtn.addEventListener("click", (event)=>{
        event.preventDefault();
        event.stopPropagation();

        if(video){
          video.muted = !video.muted;
          const isMuted = video.muted;
          updateSpeakerBtnUi(speakerBtn, isMuted);
          const card = wrap.closest(".lookbook-card");
          if(card){
            card.dataset.userUnmuted = isMuted ? "0" : "1";
            if(activeLookbookCard !== card){
              activateLookbookCard(card);
            }
          }
          if(video.paused) video.play().catch(()=>{});
          return;
        }

        const card = wrap.closest(".lookbook-card");
        const ytState = card ? ytPlayersByCard.get(card) : null;
        const currentlyMuted = speakerBtn.dataset.muted !== "false";
        const nextMuted = !currentlyMuted;
        updateSpeakerBtnUi(speakerBtn, nextMuted);

        if(card){
          card.dataset.userUnmuted = nextMuted ? "0" : "1";
          if(activeLookbookCard !== card){
            activateLookbookCard(card);
          }
        }

        if(ytState && ytState.ready && ytState.player){
          try{
            if(nextMuted){
              ytState.player.mute();
            }else{
              ytState.player.unMute();
              ytState.player.playVideo();
            }
          }catch(e){}
          return;
        }

        if(ytFrame){
          const muteCmd = nextMuted ? "mute" : "unMute";
          ytFrame.dataset.pendingMuteCmd = muteCmd;
          sendYouTubeCommand(ytFrame, muteCmd);
        }
      });
    });
  }

  function setupLookbookAutoplay(gridEl){
    if(!gridEl) return;
    if(lookbookSectionObserver){
      lookbookSectionObserver.disconnect();
      lookbookSectionObserver = null;
    }
    if(lookbookCardsObserver){
      lookbookCardsObserver.disconnect();
      lookbookCardsObserver = null;
    }
    if(gridEl._lookbookObserver){
      gridEl._lookbookObserver.disconnect();
      gridEl._lookbookObserver = null;
    }

    const cards = [...gridEl.querySelectorAll(".lookbook-card")];
    if(cards.length === 0) return;

    const canHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    cards.forEach((card)=>{
      const isIg = Boolean(card.querySelector(".embed-media-wrap.is-instagram"));
      card.classList.toggle("is-instagram-card", isIg);

      if(canHover && card.dataset.hoverBound !== "1"){
        card.dataset.hoverBound = "1";
        card.addEventListener("mouseenter", ()=>{
          activateLookbookCard(card);
        });
      }
    });

    if(canHover && gridEl.dataset.leaveBound !== "1"){
      gridEl.dataset.leaveBound = "1";
      gridEl.addEventListener("mouseleave", ()=>{
        deactivateLookbookCard(null);
      });
    }

    if("IntersectionObserver" in window){
      const lookbookSection = gridEl.closest("#videos, .video-section") || gridEl;
      lookbookSectionObserver = new IntersectionObserver((entries)=>{
        entries.forEach((entry)=>{
          if(!entry.isIntersecting && activeLookbookCard){
            deactivateLookbookCard(null);
          }
        });
      }, { threshold: [0] });
      lookbookSectionObserver.observe(lookbookSection);

      lookbookCardsObserver = new IntersectionObserver((entries)=>{
        entries.forEach((entry)=>{
          if(activeLookbookCard === entry.target && !entry.isIntersecting){
            deactivateLookbookCard(activeLookbookCard);
          }
        });
      }, { threshold: [0] });
      cards.forEach((card)=>lookbookCardsObserver.observe(card));
      gridEl._lookbookObserver = lookbookCardsObserver;
    }
  }

  function mountEmbedMedia(containerEl, rawUrl, options = {}){
    if(!containerEl) return;
    containerEl.innerHTML = buildEmbedMediaHtml(rawUrl, options);
    wireEmbedMediaInteractions(containerEl);
  }

  window.buildEmbedMediaHtml = buildEmbedMediaHtml;
  window.wireEmbedMediaInteractions = wireEmbedMediaInteractions;
  window.mountEmbedMedia = mountEmbedMedia;
  window.setupLookbookAutoplay = setupLookbookAutoplay;

  function renderConfigPromoVideos(){
    const lookbookGrid = document.getElementById("lookbookGrid");
    if(!lookbookGrid) return;
    lookbookGrid.classList.remove("has-multi-reels");
    const promos = [
      ["promoVideo1", c.promoVideo1, "LOOKBOOK 01", "Shop Promo"],
      ["promoVideo2", c.promoVideo2, "LOOKBOOK 02", "New Arrivals"]
    ];

    const frag = document.createDocumentFragment();
    promos.forEach(([id, url, kicker, title])=>{
      if(!url || !extractYouTubeId(url)) return;

      const card = document.createElement("article");
      card.className = "lookbook-card lookbook-live-card";
      card.id = id;
      card.setAttribute("data-tilt-card", "");

      const mediaStage = document.createElement("div");
      mediaStage.className = "lookbook-live-media";
      const playerHost = document.createElement("div");
      playerHost.className = "lookbook-live-player";
      mountEmbedMedia(playerHost, url, {
        title,
        showInlineExternalLink: false,
        lookbookMode: true
      });
      mediaStage.appendChild(playerHost);

      const footer = document.createElement("div");
      footer.className = "lookbook-live-footer";

      const ytPill = document.createElement("a");
      ytPill.className = "lookbook-ig-pill is-youtube-pill";
      ytPill.href = url;
      ytPill.target = "_blank";
      ytPill.rel = "noopener noreferrer";
      ytPill.textContent = "WATCH ON YOUTUBE ↗";
      footer.appendChild(ytPill);

      const meta = document.createElement("div");
      meta.className = "lookbook-live-meta";
      const h3 = document.createElement("h3");
      h3.textContent = kicker + " · " + title;
      meta.appendChild(h3);
      footer.appendChild(meta);

      card.append(mediaStage, footer);
      frag.appendChild(card);
    });

    if(frag.childElementCount > 0){
      lookbookGrid.innerHTML = "";
      lookbookGrid.appendChild(frag);
      setupLookbookAutoplay(lookbookGrid);
      if(typeof window.initAll3DTiles === "function"){
        window.initAll3DTiles();
      }
    }
  }

  window.renderConfigPromoVideos = renderConfigPromoVideos;
  renderConfigPromoVideos();

  if($("#year")) $("#year").textContent=new Date().getFullYear();

  const toggle=$("#menuToggle"), nav=$("#mainNav");
  if(toggle && nav){
    toggle.addEventListener("click",()=>{
      const open=nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded",String(open));
    });
    nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded","false");
    }));
  }

  const COMBO_CATEGORY_ALIASES = {
    shirt: "shirts",
    shirts: "shirts",
    pant: "pants",
    pants: "pants",
    trouser: "pants",
    trousers: "pants",
    tshirt: "tshirts",
    tshirts: "tshirts",
    tee: "tshirts",
    tees: "tshirts",
    jean: "jeans",
    jeans: "jeans",
    denim: "jeans",
    jacket: "jackets",
    jackets: "jackets",
    accessory: "accessories",
    accessories: "accessories"
  };

  function canonicalComboCategory(value){
    const norm = String(value || "").trim().toLowerCase().replace(/[\s_-]+/g, "");
    return COMBO_CATEGORY_ALIASES[norm] || norm;
  }

  function normalizeComboOffer(raw){
    if(!raw || raw.isActive === false) return null;
    const requiredQty = Math.floor(Number(raw.requiredQty ?? raw.qty ?? raw.quantity ?? raw.minQty) || 0);
    const bundlePrice = Number(raw.bundlePrice ?? raw.price ?? raw.comboPrice);
    if(requiredQty < 2 || !Number.isFinite(bundlePrice) || bundlePrice < 0) return null;

    const scopeType = String(raw.scopeType || "").trim().toLowerCase();

    const idSet = new Set();
    if(Array.isArray(raw.targetProductIds)) raw.targetProductIds.forEach((id)=>{ const s=String(id||"").trim(); if(s) idSet.add(s); });
    if(Array.isArray(raw.productIds)) raw.productIds.forEach((id)=>{ const s=String(id||"").trim(); if(s) idSet.add(s); });
    if(raw.productId){ const s=String(raw.productId).trim(); if(s) idSet.add(s); }

    const catSet = new Set();
    if(Array.isArray(raw.targetCategories)) raw.targetCategories.forEach((cat)=>{ const k=canonicalComboCategory(cat); if(k) catSet.add(k); });
    if(Array.isArray(raw.categories)) raw.categories.forEach((cat)=>{ const k=canonicalComboCategory(cat); if(k) catSet.add(k); });
    if(raw.category){ const k=canonicalComboCategory(raw.category); if(k) catSet.add(k); }

    const catLabel = (Array.isArray(raw.targetCategories) && raw.targetCategories[0])
      || raw.category
      || (Array.isArray(raw.categories) && raw.categories[0])
      || "Items";
    const title = String(raw.title || raw.name || `Buy ${requiredQty} ${catLabel} for ₹${bundlePrice.toLocaleString("en-IN")}`).trim();

    return {
      id: String(raw.id || title),
      title,
      requiredQty,
      bundlePrice,
      scopeType,
      idSet,
      catSet
    };
  }

  function itemMatchesNormalizedOffer(item, offer){
    if(!item || !offer) return false;
    const itemId = String(item.id || "").trim();
    const cat = canonicalComboCategory(item.category);
    if(offer.scopeType === "products"){
      return Boolean(itemId && offer.idSet.has(itemId));
    }
    if(offer.scopeType === "category"){
      return Boolean(cat && offer.catSet.has(cat));
    }
    if(offer.idSet.size === 0 && offer.catSet.size === 0) return true;
    if(itemId && offer.idSet.has(itemId)) return true;
    return Boolean(cat && offer.catSet.has(cat));
  }

  /**
   * Checks whether a product qualifies for at least one active combo offer.
   */
  function productMatchesCombo(product, activeOffers){
    if(!product || !Array.isArray(activeOffers) || activeOffers.length === 0) return false;
    return activeOffers.some((raw)=>{
      const offer = normalizeComboOffer(raw);
      return offer ? itemMatchesNormalizedOffer(product, offer) : false;
    });
  }

  /**
   * Groups eligible items into full bundles of requiredQty at bundlePrice to maximize customer savings.
   */
  function calculateBagCombos(validCartItems, activeOffers){
    const items = Array.isArray(validCartItems) ? validCartItems : [];
    const offers = (Array.isArray(activeOffers) ? activeOffers : [])
      .map(normalizeComboOffer)
      .filter(Boolean);

    const regularSubtotal = items.reduce((sum, item)=>{
      const unit = Number(item && item.price);
      const qty = Math.max(0, Math.floor(Number(item && item.qty) || 0));
      return sum + (Number.isFinite(unit) ? unit : 0) * qty;
    }, 0);

    if(items.length === 0 || offers.length === 0){
      return { regularSubtotal, comboDiscount: 0, finalTotal: regularSubtotal, appliedCombos: [] };
    }

    const units = [];
    items.forEach((item, idx)=>{
      const unitPrice = Number(item && item.price);
      const qty = Math.max(0, Math.floor(Number(item && item.qty) || 0));
      if(!Number.isFinite(unitPrice) || qty <= 0) return;
      for(let q=0; q<qty; q+=1){
        units.push({
          uid: idx + "_" + q,
          id: String(item.id || "").trim(),
          category: canonicalComboCategory(item.category),
          unitPrice,
          used: false
        });
      }
    });

    const appliedByOffer = new Map();
    while(true){
      let bestPick = null;
      for(const offer of offers){
        const eligible = units
          .filter((u)=>!u.used && itemMatchesNormalizedOffer(u, offer))
          .sort((a, b)=>b.unitPrice - a.unitPrice);
        if(eligible.length < offer.requiredQty) continue;

        const chosen = eligible.slice(0, offer.requiredQty);
        const regularSum = chosen.reduce((s, u)=>s + u.unitPrice, 0);
        const savings = regularSum - offer.bundlePrice;
        if(savings <= 0) continue;

        if(!bestPick || savings > bestPick.savings || (savings === bestPick.savings && offer.requiredQty < bestPick.offer.requiredQty)){
          bestPick = { offer, chosen, regularSum, savings };
        }
      }

      if(!bestPick) break;
      bestPick.chosen.forEach((u)=>{ u.used = true; });
      const prev = appliedByOffer.get(bestPick.offer.id) || {
        offerId: bestPick.offer.id,
        title: bestPick.offer.title,
        requiredQty: bestPick.offer.requiredQty,
        bundlePrice: bestPick.offer.bundlePrice,
        bundleCount: 0,
        regularTotal: 0,
        discount: 0
      };
      prev.bundleCount += 1;
      prev.regularTotal += bestPick.regularSum;
      prev.discount += bestPick.savings;
      appliedByOffer.set(bestPick.offer.id, prev);
    }

    const appliedCombos = [...appliedByOffer.values()];
    const comboDiscount = appliedCombos.reduce((sum, c)=>sum + c.discount, 0);
    const finalTotal = Math.max(0, regularSubtotal - comboDiscount);

    return {
      regularSubtotal,
      comboDiscount,
      finalTotal,
      appliedCombos
    };
  }

  window.productMatchesCombo = productMatchesCombo;
  window.calculateBagCombos = calculateBagCombos;

  const canHover3D = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TILT_CARD_SELECTORS = [
    ".hero-copy",
    "#heroFeaturedDrop",
    ".combo-offers-strip",
    ".product-card",
    ".lookbook-live-card",
    ".video-placeholder",
    ".order-tracker-card",
    ".visit-detail-card",
    ".map-card",
    ".recent-card"
  ].join(", ");

  const cardSpringState = new WeakMap();
  let activeTiltCard = null;
  let springRafId = 0;

  function getSpringState(card){
    let st = cardSpringState.get(card);
    if(!st){
      st = { rx: 0, ry: 0, lift: 0, scale: 1, trx: 0, try: 0, tlift: 0, tscale: 1, pressed: false };
      cardSpringState.set(card, st);
    }
    return st;
  }

  function stepSpringLoop(){
    springRafId = 0;
    const card = activeTiltCard;
    if(!card || !card.isConnected) return;
    const st = getSpringState(card);
    const stiffness = 0.2;
    st.rx += (st.trx - st.rx) * stiffness;
    st.ry += (st.try - st.ry) * stiffness;
    st.lift += (st.tlift - st.lift) * stiffness;
    st.scale += (st.tscale - st.scale) * stiffness;

    card.style.transition = "none";
    card.style.transform = `perspective(1000px) rotateX(${st.rx.toFixed(2)}deg) rotateY(${st.ry.toFixed(2)}deg) translateY(${st.lift.toFixed(2)}px) scale3d(${st.scale.toFixed(4)}, ${st.scale.toFixed(4)}, ${st.scale.toFixed(4)})`;

    const moving =
      Math.abs(st.trx - st.rx) > 0.02 ||
      Math.abs(st.try - st.ry) > 0.02 ||
      Math.abs(st.tlift - st.lift) > 0.03 ||
      Math.abs(st.tscale - st.scale) > 0.0005;

    if(moving){
      springRafId = requestAnimationFrame(stepSpringLoop);
    }
  }

  function ensureSpringRunning(){
    if(!springRafId){
      springRafId = requestAnimationFrame(stepSpringLoop);
    }
  }

  function resetCard3DTilt(card){
    if(!card) return;
    if(activeTiltCard === card){
      activeTiltCard = null;
      if(springRafId){
        cancelAnimationFrame(springRafId);
        springRafId = 0;
      }
    }
    const st = getSpringState(card);
    st.rx = 0; st.ry = 0; st.lift = 0; st.scale = 1;
    st.trx = 0; st.try = 0; st.tlift = 0; st.tscale = 1;
    st.pressed = false;
    card.style.transition = "transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1)";
    card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px) scale3d(1, 1, 1)";
  }

  function applyCard3DTilt(card, clientX, clientY){
    if(!card) return;
    const rect = card.getBoundingClientRect();
    if(!rect.width || !rect.height) return;
    const nx = Math.min(0.5, Math.max(-0.5, (clientX - rect.left) / rect.width - 0.5));
    const ny = Math.min(0.5, Math.max(-0.5, (clientY - rect.top) / rect.height - 0.5));
    const st = getSpringState(card);
    st.trx = -ny * 17;
    st.try = nx * 17;
    st.tlift = st.pressed ? -2 : -5;
    st.tscale = st.pressed ? 0.985 : 1.022;
    ensureSpringRunning();
  }

  if(canHover3D && !prefersReducedMotion){
    document.addEventListener("mousemove", (event)=>{
      const card = event.target && event.target.closest ? event.target.closest("[data-tilt-card]") : null;
      if(activeTiltCard && activeTiltCard !== card){
        resetCard3DTilt(activeTiltCard);
      }
      if(!card) return;
      activeTiltCard = card;
      applyCard3DTilt(card, event.clientX, event.clientY);
    }, { passive: true });

    document.addEventListener("pointerdown", (event)=>{
      const card = event.target && event.target.closest ? event.target.closest("[data-tilt-card]") : null;
      if(!card) return;
      const st = getSpringState(card);
      st.pressed = true;
      st.tlift = -2;
      st.tscale = 0.985;
      activeTiltCard = card;
      ensureSpringRunning();
    });

    document.addEventListener("pointerup", ()=>{
      if(!activeTiltCard) return;
      const st = getSpringState(activeTiltCard);
      if(st.pressed){
        st.pressed = false;
        st.tlift = -5;
        st.tscale = 1.022;
        ensureSpringRunning();
      }
    });

    document.addEventListener("mouseout", (event)=>{
      const card = event.target && event.target.closest ? event.target.closest("[data-tilt-card]") : null;
      if(!card) return;
      const next = event.relatedTarget;
      if(!next || !card.contains(next)){
        resetCard3DTilt(card);
      }
    });

    window.addEventListener("blur", ()=>{
      if(activeTiltCard) resetCard3DTilt(activeTiltCard);
    });
  }

  function bind3DSpatialTilt(el){
    if(!el) return;
    el.setAttribute("data-tilt-card", "");
  }

  function initAll3DTiles(){
    document.querySelectorAll(TILT_CARD_SELECTORS).forEach((el)=>{
      el.setAttribute("data-tilt-card", "");
    });
  }

  window.bind3DSpatialTilt = bind3DSpatialTilt;
  window.initAll3DTiles = initAll3DTiles;
  initAll3DTiles();

  const heroSection = document.querySelector(".hero");
  const heroArt = document.querySelector(".hero-art");
  if(heroArt && canHover3D && !prefersReducedMotion){
    if(heroSection){
      let scrollRaf = 0;
      const updateParallax = ()=>{
        scrollRaf = 0;
        const y = Math.min(window.scrollY || 0, 560);
        heroArt.style.setProperty("--hero-parallax", (y * 0.045).toFixed(1) + "px");
      };
      window.addEventListener("scroll", ()=>{
        if(!scrollRaf) scrollRaf = requestAnimationFrame(updateParallax);
      }, { passive: true });
    }
  }

  /**
   * Updates a SELECT SIZE heading element to display the active size (e.g., "SELECT SIZE: FREE").
   */
  function updateSelectedSizeHeading(headingEl, selectedSize, hasSizes = true){
    if(!headingEl) return;
    headingEl.innerHTML = "";
    if(!hasSizes){
      headingEl.textContent = "Sizing";
      return;
    }
    const cleanSize = String(selectedSize || "").trim();
    if(!cleanSize){
      headingEl.textContent = "Select Size";
      return;
    }
    headingEl.appendChild(document.createTextNode("SELECT SIZE: "));
    const strong = document.createElement("strong");
    strong.className = "selected-size-readout";
    strong.textContent = cleanSize;
    headingEl.appendChild(strong);
  }

  window.updateSelectedSizeHeading = updateSelectedSizeHeading;

  const FREE_SIZE_TOKENS = new Set(["FREE", "FREESIZE", "FREE SIZE", "ONESIZE", "ONE SIZE"]);

  function normalizeSgSizeToken(label){
    const upper = String(label || "").trim().toUpperCase().replace(/\s+/g, " ");
    return upper === "2XL" ? "XXL" : upper;
  }

  function isFreeSizeLabel(label){
    const upper = normalizeSgSizeToken(label);
    return FREE_SIZE_TOKENS.has(upper) || FREE_SIZE_TOKENS.has(upper.replace(/\s+/g, ""));
  }

  /**
   * Computes row availability state ("in-stock", "sold-out", "na", or "reference")
   * and Free-Size / bottoms metadata for the context-aware Garment Size Chart modal.
   */
  function analyzeSizeGuideContext(product, activeColorSizes){
    if(!product){
      return {
        isProductScoped: false,
        hasFreeSize: false,
        freeEntry: null,
        hideActionColumn: true,
        isBottoms: false,
        sizes: []
      };
    }
    const list = Array.isArray(activeColorSizes) ? activeColorSizes : [];
    const freeEntry = list.find((entry)=>isFreeSizeLabel(entry.label)) || null;
    const nonFreeEntries = list.filter((entry)=>!isFreeSizeLabel(entry.label));
    const cat = String(product.category || "").toLowerCase();
    const isBottoms = /pant|jean|trouser|bottom/.test(cat);
    const hideActionColumn = Boolean(freeEntry && nonFreeEntries.length === 0) || list.length === 0;

    return {
      isProductScoped: true,
      hasFreeSize: Boolean(freeEntry),
      freeEntry,
      hideActionColumn,
      isBottoms,
      sizes: list
    };
  }

  function resolveSizeGuideRowState(rowSize, context){
    if(!context || !context.isProductScoped || context.hideActionColumn){
      return { state: "reference", label: rowSize };
    }
    const targetNorm = normalizeSgSizeToken(rowSize);
    const matched = context.sizes.find((entry)=>normalizeSgSizeToken(entry.label) === targetNorm);
    if(!matched){
      return { state: "na", label: rowSize };
    }
    const inStock = matched.count === null || matched.count > 0;
    return {
      state: inStock ? "in-stock" : "sold-out",
      label: matched.label
    };
  }

  window.isFreeSizeLabel = isFreeSizeLabel;
  window.analyzeSizeGuideContext = analyzeSizeGuideContext;
  window.resolveSizeGuideRowState = resolveSizeGuideRowState;

  const STANDARD_TOP_SIZES = ["S", "M", "L", "XL", "XXL"];
  const STANDARD_BOTTOM_SIZES = ["28", "30", "32", "34", "36", "38"];

  function normalizeMySizeToken(label){
    const upper = normalizeSgSizeToken(label);
    const waistMatch = upper.match(/^(\d{2,3})W$/);
    return waistMatch ? waistMatch[1] : upper;
  }

  function extractInStockTokensFromField(field, outList){
    if(!field) return;
    if(Array.isArray(field)){
      for(const item of field){
        if(item && typeof item === "object"){
          const lbl = normalizeMySizeToken(item.size ?? item.label ?? item.name ?? "");
          const rawCnt = item.count ?? item.qty ?? item.quantity ?? item.stock;
          const cnt = rawCnt === undefined || rawCnt === null || rawCnt === "" ? null : Number(rawCnt);
          if(lbl && (cnt === null || Number.isNaN(cnt) || cnt > 0)) outList.push(lbl);
        } else if(item !== null && item !== undefined){
          const lbl = normalizeMySizeToken(item);
          if(lbl) outList.push(lbl);
        }
      }
    } else if(typeof field === "object"){
      for(const [k, v] of Object.entries(field)){
        const lbl = normalizeMySizeToken(k);
        const cnt = v === undefined || v === null || v === "" ? 0 : Number(v);
        if(lbl && !Number.isNaN(cnt) && cnt > 0) outList.push(lbl);
      }
    }
  }

  function collectActiveProductSizeTokens(productsList){
    const tokens = [];
    for(const product of (productsList || [])){
      if(!product) continue;
      if(Array.isArray(product.colors) && product.colors.length > 0){
        for(const color of product.colors){
          if(!color || typeof color !== "object") continue;
          const src = color.sizes !== undefined ? color.sizes
            : (color.stock !== undefined ? color.stock
              : (product.sizes !== undefined ? product.sizes : product.stock));
          extractInStockTokensFromField(src, tokens);
        }
      } else {
        const src = product.sizes !== undefined ? product.sizes : product.stock;
        extractInStockTokensFromField(src, tokens);
      }
    }
    return tokens;
  }

  /**
   * Builds dynamic #sizeFilterBar pill options based on the active category and live products.
   */
  function getCategorySizeFilterOptions(category, productsList){
    const canonCat = canonicalComboCategory(category || "All");
    const allProducts = Array.isArray(productsList) ? productsList : [];
    const scoped = (canonCat && canonCat !== "all")
      ? allProducts.filter((p)=>canonicalComboCategory(p && p.category) === canonCat)
      : allProducts;

    const liveTokens = collectActiveProductSizeTokens(scoped);
    const liveNumeric = new Set();
    const liveLetters = new Set();
    let hasFree = false;

    for(const tok of liveTokens){
      if(isFreeSizeLabel(tok)){
        hasFree = true;
      } else if(/^\d+(\.\d+)?$/.test(tok)){
        liveNumeric.add(tok);
      } else if(tok){
        liveLetters.add(tok);
      }
    }

    const sortNumeric = (a, b)=>Number(a) - Number(b);
    const topOrderMap = new Map([["XS", 0], ["S", 1], ["M", 2], ["L", 3], ["XL", 4], ["XXL", 5], ["XXXL", 6], ["3XL", 6]]);
    const sortLetters = (a, b)=>{
      const rA = topOrderMap.has(a) ? topOrderMap.get(a) : 99;
      const rB = topOrderMap.has(b) ? topOrderMap.get(b) : 99;
      return rA !== rB ? rA - rB : a.localeCompare(b);
    };

    const options = [{ value: "All", label: "All Sizes", kind: "all" }];

    if(canonCat === "jeans" || canonCat === "pants"){
      const numSet = new Set(STANDARD_BOTTOM_SIZES);
      liveNumeric.forEach((n)=>numSet.add(n));
      [...numSet].sort(sortNumeric).forEach((n)=>options.push({ value: n, label: n, kind: "numeric" }));

      const letterSet = new Set(STANDARD_TOP_SIZES);
      liveLetters.forEach((l)=>letterSet.add(l));
      [...letterSet].sort(sortLetters).forEach((l)=>options.push({ value: l, label: l, kind: "letter" }));

      if(hasFree) options.push({ value: "FREE", label: "FREE", kind: "free" });
      return options;
    }

    if(canonCat === "shirts" || canonCat === "tshirts" || canonCat === "jackets"){
      const letterSet = new Set(STANDARD_TOP_SIZES);
      liveLetters.forEach((l)=>letterSet.add(l));
      [...letterSet].sort(sortLetters).forEach((l)=>options.push({ value: l, label: l, kind: "letter" }));
      if(hasFree) options.push({ value: "FREE", label: "FREE", kind: "free" });
      return options;
    }

    if(canonCat === "all"){
      STANDARD_TOP_SIZES.forEach((l)=>options.push({ value: l, label: l, kind: "letter" }));
      liveLetters.forEach((l)=>{
        if(!STANDARD_TOP_SIZES.includes(l)) options.push({ value: l, label: l, kind: "letter" });
      });
      [...liveNumeric].sort(sortNumeric).forEach((n)=>options.push({ value: n, label: n, kind: "numeric" }));
      if(hasFree) options.push({ value: "FREE", label: "FREE", kind: "free" });
      return options;
    }

    // Accessories or custom categories: show live sizes carried by items in this category
    [...liveNumeric].sort(sortNumeric).forEach((n)=>options.push({ value: n, label: n, kind: "numeric" }));
    [...liveLetters].sort(sortLetters).forEach((l)=>options.push({ value: l, label: l, kind: "letter" }));
    if(hasFree || (liveNumeric.size === 0 && liveLetters.size === 0)){
      options.push({ value: "FREE", label: "FREE", kind: "free" });
    }
    return options;
  }

  window.normalizeMySizeToken = normalizeMySizeToken;
  window.getCategorySizeFilterOptions = getCategorySizeFilterOptions;

  /**
   * Builds dynamic color filter swatch options from live products in the active category.
   */
  function getDynamicColorOptions(category, productsList){
    const canonCat = canonicalComboCategory(category || "All");
    const allProducts = Array.isArray(productsList) ? productsList : [];
    const scoped = (canonCat && canonCat !== "all")
      ? allProducts.filter((p)=>canonicalComboCategory(p && p.category) === canonCat)
      : allProducts;

    const colorMap = new Map();
    for(const product of scoped){
      if(!product) continue;
      if(Array.isArray(product.colors) && product.colors.length > 0){
        for(const color of product.colors){
          if(!color || typeof color !== "object") continue;
          const name = String(color.name || "").trim();
          if(!name) continue;
          const key = name.toLowerCase();
          if(!colorMap.has(key)){
            colorMap.set(key, {
              value: name,
              label: name,
              hex: String(color.hex || "#181818").trim()
            });
          }
        }
      } else if(product.color){
        const name = String(product.color).trim();
        const key = name.toLowerCase();
        if(name && !colorMap.has(key)){
          colorMap.set(key, {
            value: name,
            label: name,
            hex: String(product.colorHex || "#181818").trim()
          });
        }
      }
    }
    return [...colorMap.values()].sort((a, b)=>a.label.localeCompare(b.label));
  }

  function formatOrderStatusBadge(rawStatus){
    const norm = String(rawStatus || "pending").trim().toLowerCase();
    if(norm.includes("cancel")) return { label: "Cancelled", tone: "cancelled" };
    if(norm.includes("dispatch") || norm.includes("ready") || norm.includes("ship")) return { label: "Dispatched / Ready", tone: "dispatched" };
    if(norm.includes("confirm")) return { label: "Confirmed", tone: "confirmed" };
    return { label: "Pending", tone: "pending" };
  }

  window.getDynamicColorOptions = getDynamicColorOptions;
  window.formatOrderStatusBadge = formatOrderStatusBadge;
})();
