(function(){
  const c = window.BYE_CONFIG || {};
  const $ = (s)=>document.querySelector(s);
  const wa = (message)=>`https://wa.me/${c.phoneDigits || ""}?text=${encodeURIComponent(message || "Hi BYE FASHIONS, I'd like to know more about your collections.")}`;
  const links = {
    whatsapp: wa(),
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
    a.href=wa(a.dataset.waMessage);
    a.target="_blank";
    a.rel="noopener noreferrer";
  });

  if($("#heroAddress")) $("#heroAddress").textContent = c.address || "";
  if($("#shopAddress")) $("#shopAddress").textContent = c.address || "";
  if($("#shopPhone")) {
    $("#shopPhone").textContent = c.phoneDisplay || "";
    $("#shopPhone").href = "tel:+" + (c.phoneDigits || "");
  }
  if($("#shopEmail")) {
    $("#shopEmail").textContent = c.email || "";
    $("#shopEmail").href = "mailto:" + (c.email || "");
  }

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
    ["promoVideo1", c.promoVideo1, "SHOP PROMO"],
    ["promoVideo2", c.promoVideo2, "NEW ARRIVALS"]
  ].forEach(([id, url, label])=>{
    const host=document.getElementById(id);
    if(!host || !url) return;
    const videoId=youtubeVideoId(url);
    if(!videoId) return;

    host.innerHTML="";
    host.classList.add("video-embed-box");

    const wrap=document.createElement("div");
    wrap.className="video-frame-wrap";

    const facade=document.createElement("button");
    facade.type="button";
    facade.className="video-facade-btn";
    facade.setAttribute("aria-label", "Play " + label + " video");

    const thumb=document.createElement("img");
    thumb.className="video-facade-thumb";
    thumb.src="https://i.ytimg.com/vi/"+videoId+"/hqdefault.jpg";
    thumb.alt="BYE FASHIONS — " + label;
    thumb.loading="lazy";
    thumb.addEventListener("error", ()=>{ thumb.remove(); });

    const scrim=document.createElement("span");
    scrim.className="video-facade-scrim";

    const playCircle=document.createElement("span");
    playCircle.className="video-facade-play";
    playCircle.setAttribute("aria-hidden", "true");
    playCircle.textContent="▶";

    const tag=document.createElement("span");
    tag.className="video-facade-label";
    tag.textContent=label;

    facade.append(thumb, scrim, playCircle, tag);
    facade.addEventListener("click", ()=>{
      const frame=document.createElement("iframe");
      frame.src="https://www.youtube-nocookie.com/embed/"+videoId+"?autoplay=1&rel=0";
      frame.title="BYE FASHIONS — " + label;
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
    fallback.textContent=label + " · WATCH ON YOUTUBE ↗";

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
