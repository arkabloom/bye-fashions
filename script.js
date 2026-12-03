(function(){
  const c = window.BYE_CONFIG || {};
  const $ = (s)=>document.querySelector(s);
  // Store owner: update `window.BYE_CONFIG.upiId` in config.js (or fallback below) to change the receipt UPI ID.
  const storeUpiId = String(c.upiId || "byefashions@upi").trim() || "byefashions@upi";
  if(window.BYE_CONFIG && !window.BYE_CONFIG.upiId) window.BYE_CONFIG.upiId = storeUpiId;
  const waPhoneDigits = String(c.phoneDigits || "918143060470").replace(/\D/g, "") || "918143060470";
  const WHATSAPP_INQUIRY_GREETING = "Hello BYE FASHIONS, I am contacting you from your website. I would like to inquire about your collection and store visit hours (10:00 AM – 9:30 PM, Madanapalle).";
  const wa = (message)=>`https://wa.me/${waPhoneDigits}?text=${encodeURIComponent(message || WHATSAPP_INQUIRY_GREETING)}`;
  const getWhatsAppInquiryUrl = (message)=>wa(message);
  window.getWhatsAppInquiryUrl = getWhatsAppInquiryUrl;
  const links = {
    whatsapp: getWhatsAppInquiryUrl(),
    whatsappGroup: c.whatsappGroup || wa("Hi BYE FASHIONS, please share your WhatsApp collections group invite link."),
    instagram: c.instagram || "#",
    facebook: c.facebook || "#",
    youtube: c.youtube || "#",
    linktree: c.linktree || "#",
    maps: c.mapsUrl || c.mapsSearchUrl || ("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(c.address || "BYE FASHIONS Madanapalle")),
    mapsSearch: c.mapsSearchUrl || ("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(c.address || "BYE FASHIONS Madanapalle"))
  };

  document.querySelectorAll("[data-link]").forEach(a=>{
    const key=a.dataset.link;
    a.href=links[key] || "#";
    if(a.href!=="#" && !a.href.endsWith("#")){
      a.target="_blank";
      a.rel="noopener noreferrer";
    }
  });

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

  function youtubeVideoId(url){
    if(!url) return "";
    try{
      const u=new URL(url);
      let id="";
      if(u.hostname.includes("youtu.be")) id=u.pathname.slice(1);
      else if(u.hostname.includes("youtube.com")) {
        id = u.searchParams.get("v")
          || (u.pathname.includes("/embed/") ? u.pathname.split("/embed/")[1]
          : (u.pathname.includes("/shorts/") ? u.pathname.split("/shorts/")[1] : ""));
      }
      return id ? id.split(/[?&/]/)[0] : "";
    }catch(e){return "";}
  }

  [
    ["promoVideo1", c.promoVideo1, "LOOKBOOK 01", "Shop Promo"],
    ["promoVideo2", c.promoVideo2, "LOOKBOOK 02", "New Arrivals"]
  ].forEach(([id, url, kicker, title])=>{
    const host=document.getElementById(id);
    if(!host || !url) return;
    const videoId=youtubeVideoId(url);
    if(!videoId) return;

    host.innerHTML="";
    host.classList.add("video-embed-box", "lookbook-card");

    const wrap=document.createElement("div");
    wrap.className="video-frame-wrap lookbook-frame-wrap";

    const facade=document.createElement("button");
    facade.type="button";
    facade.className="video-facade-btn lookbook-facade-btn";
    facade.setAttribute("aria-label", "Play " + title + " lookbook");

    const thumb=document.createElement("img");
    thumb.className="video-facade-thumb";
    thumb.src="https://i.ytimg.com/vi/"+videoId+"/hqdefault.jpg";
    thumb.alt="BYE FASHIONS — " + title;
    thumb.loading="lazy";
    thumb.addEventListener("error", ()=>{ thumb.remove(); });

    const scrim=document.createElement("span");
    scrim.className="video-facade-scrim";

    const topTag=document.createElement("span");
    topTag.className="lookbook-kicker";
    topTag.textContent=kicker;

    const playCircle=document.createElement("span");
    playCircle.className="video-facade-play";
    playCircle.setAttribute("aria-hidden", "true");
    playCircle.textContent="▶";

    const tag=document.createElement("span");
    tag.className="video-facade-label";
    tag.textContent=title;

    facade.append(thumb, scrim, topTag, playCircle, tag);
    facade.addEventListener("click", ()=>{
      const frame=document.createElement("iframe");
      frame.src="https://www.youtube-nocookie.com/embed/"+videoId+"?autoplay=1&rel=0";
      frame.title="BYE FASHIONS — " + title;
      frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      frame.allowFullscreen=true;
      frame.referrerPolicy="strict-origin-when-cross-origin";
      wrap.innerHTML="";
      wrap.appendChild(frame);
    });

    wrap.appendChild(facade);

    const fallback=document.createElement("a");
    fallback.className="video-fallback-link";
    fallback.href=url;
    fallback.target="_blank";
    fallback.rel="noopener noreferrer";
    fallback.textContent=title.toUpperCase() + " · WATCH ON YOUTUBE ↗";

    host.append(wrap, fallback);
  });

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
})();
