(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const intro = $("#intro"), experience = $("#experience"), toast = $("#toast");
  // Storage can be unavailable in private/restricted browser contexts; keep the
  // experience usable even when persistence is blocked.
  const getStored = (key) => { try { return window.localStorage.getItem(key); } catch (_) { return null; } };
  const setStored = (key, value) => { try { window.localStorage.setItem(key, String(value)); return true; } catch (_) { return false; } };
  let toastTimer, audioCtx = null, soundEnabled = false;

  // Lightweight particle field: no external 3D library required.
  const canvas = $("#stars"), ctx = canvas.getContext("2d");
  let particles = [], width = 0, height = 0, raf = 0;
  function resizeCanvas() {
    width = canvas.width = window.innerWidth * Math.min(devicePixelRatio || 1, 2);
    height = canvas.height = window.innerHeight * Math.min(devicePixelRatio || 1, 2);
    canvas.style.width = window.innerWidth + "px"; canvas.style.height = window.innerHeight + "px";
    particles = Array.from({length: Math.min(150, Math.floor(window.innerWidth / 8))}, () => ({
      x: Math.random()*width, y: Math.random()*height, r: Math.random()*1.5+.3,
      speed: Math.random()*.35+.08, alpha: Math.random()*.55+.15
    }));
  }
  function drawStars() {
    if (!ctx) return;
    ctx.clearRect(0,0,width,height);
    for (const p of particles) {
      p.y -= p.speed * (devicePixelRatio || 1);
      if (p.y < 0) { p.y = height; p.x = Math.random()*width; }
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r*(devicePixelRatio||1),0,Math.PI*2);
      ctx.fillStyle = `rgba(137,218,255,${p.alpha})`; ctx.fill();
    }
    raf = requestAnimationFrame(drawStars);
  }
  resizeCanvas(); drawStars(); window.addEventListener("resize", resizeCanvas);

  function showToast(message) {
    toast.textContent = message; toast.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
  }
  function beep(freq=440, duration=.12, type="sine") {
    if (!soundEnabled) return;
    try {
      audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = type; osc.frequency.value = freq; gain.gain.setValueAtTime(.045,audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);
      osc.connect(gain); gain.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime+duration);
    } catch (_) { /* Audio is an optional enhancement. */ }
  }
  function enterExperience() {
    intro.classList.add("leaving");
    beep(620,.25,"triangle");
    setTimeout(() => { intro.classList.add("hidden"); experience.classList.remove("hidden"); window.scrollTo(0,0); }, 650);
    const count = Number(getStored("hxVisits") || 0) + 1;
    setStored("hxVisits", count); $("#visitCount").textContent = String(count).padStart(2,"0");
  }
  const enterButton = document.getElementById("enterBtn");

if (enterButton) {
  enterButton.addEventListener("click", function (event) {
    event.preventDefault();

    intro.classList.add("leaving");

    setTimeout(() => {
      intro.classList.add("hidden");
      experience.classList.remove("hidden");
      window.scrollTo(0, 0);
    }, 650);

    const count = Number(getStored("hxVisits") || 0) + 1;
    setStored("hxVisits", count);

    const visitCounter = document.getElementById("visitCount");

    if (visitCounter) {
      visitCounter.textContent = String(count).padStart(2, "0");
    }
  });
} else {
  alert("ERROR: ENTER button nahi mila!");
}
  // Also allow keyboard activation through the native button.
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.body.classList.add("reduce-motion");
    $("#motionToggle").checked = true;
  }

  function updateClock() {
    $("#clock").textContent = new Date().toLocaleTimeString([], {hour12:false});
  }
  updateClock(); setInterval(updateClock,1000);

  $$(".portal-card").forEach(card => card.addEventListener("click", () => {
    beep(520,.13,"triangle"); showToast(card.dataset.message);
  }));
  $("#surpriseBtn").addEventListener("click", () => {
    const surprises = [
      "A hidden signal found you. Keep looking beyond the obvious.",
      "SYSTEM NOTE: Your curiosity is your strongest tool.",
      "Secret unlocked: the best discoveries happen when you explore.",
      "A new dimension begins with one small click."
    ];
    showToast(surprises[Math.floor(Math.random()*surprises.length)]); beep(740,.2,"sine");
  });

  $("#transmitBtn").addEventListener("click", () => {
    const value = $("#messageInput").value.trim();
    $("#messageOutput").textContent = value ? "TRANSMISSION SENT // " + value : "Nothing to transmit. Write a message first.";
    beep(660,.16,"square");
  });
  $("#clearMessage").addEventListener("click", () => { $("#messageInput").value=""; $("#messageOutput").textContent="Your transmission will appear here."; });
  function updateColors() {
    const a=$("#colorOne").value,b=$("#colorTwo").value;
    $("#colorPreview").style.background=`linear-gradient(120deg,${a},${b})`;
    $("#colorPreview").dataset.colors = `${a}  •  ${b}`;
    $("#colorPreview").querySelector("span").textContent = `${a.toUpperCase()}  /  ${b.toUpperCase()}`;
  }
  $("#colorOne").addEventListener("input",updateColors); $("#colorTwo").addEventListener("input",updateColors);
  $("#copyColors").addEventListener("click", async () => {
    const value=`Primary: ${$("#colorOne").value}\nSecondary: ${$("#colorTwo").value}`;
    try { await navigator.clipboard.writeText(value); showToast("COLOR CODES COPIED"); }
    catch { showToast(value.replace("\n"," | ")); }
  });

  $("#answerBtn").addEventListener("click", () => {
    const answer=$("#riddleAnswer").value.trim().toLowerCase().replace(/[^a-z]/g,"");
    if (["keyboard","akeyboard"].includes(answer)) {
      $("#riddleFeedback").textContent="ACCESS GRANTED. You unlocked the first mystery badge. ✦";
      $("#riddleFeedback").style.color="#58e5b1"; setStored("hxRiddleSolved","yes"); beep(880,.25,"triangle");
      showToast("MYSTERY BADGE UNLOCKED");
    } else {
      $("#riddleFeedback").textContent="Not quite. Think of a computer input device."; beep(180,.15,"sawtooth");
    }
  });
  $("#riddleAnswer").addEventListener("keydown",e=>{if(e.key==="Enter")$("#answerBtn").click();});

  const planets = {
    "NOVA-7": ["A bright world of new beginnings and unexplored ideas.","07 / 24 / 01"],
    "ECHO-3": ["A quiet moon where forgotten signals return as new inspiration.","03 / 11 / 08"],
    "VANTA-9": ["A mysterious dark world filled with hidden paths and strange light.","09 / 02 / 19"],
    "LYRA-2": ["A creative constellation where imagination becomes a destination.","02 / 18 / 27"]
  };
  $$(".planet").forEach(p=>p.addEventListener("click",()=>{
    $$(".planet").forEach(x=>x.classList.remove("selected")); p.classList.add("selected");
    const name=p.dataset.planet; $("#planetName").textContent=name; $("#planetDescription").textContent=planets[name][0]; $("#planetCoordinates").textContent=planets[name][1]; beep(500,.12);
  }));

  const savedName=getStored("hxNickname"), savedAvatar=getStored("hxAvatar");
  if(savedName) $("#nickname").value=savedName;
  if(savedAvatar){$("#avatarSelect").value=savedAvatar;$("#avatarPreview").textContent=savedAvatar;}
  if(savedName) $("#identityStatus").textContent=`Welcome back, ${savedName}. Identity loaded.`;
  $("#avatarSelect").addEventListener("change",e=>$("#avatarPreview").textContent=e.target.value);
  $("#saveIdentity").addEventListener("click",()=>{
    const name=$("#nickname").value.trim();
    if(!name){showToast("PLEASE ENTER AN EXPLORER NAME");return;}
    setStored("hxNickname",name);setStored("hxAvatar",$("#avatarSelect").value);
    $("#identityStatus").textContent=`Identity saved. Welcome, ${name}.`; showToast("EXPLORER IDENTITY SAVED"); beep(700,.2);
  });

  const modal=$("#settingsModal");
  $("#openSettings").addEventListener("click",()=>{modal.classList.add("open");modal.setAttribute("aria-hidden","false");});
  function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");}
  $("#closeSettings").addEventListener("click",closeModal); $("#settingsDone").addEventListener("click",closeModal);
  modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape" && modal.classList.contains("open"))closeModal();});
  $("#soundToggle").addEventListener("change",e=>{soundEnabled=e.target.checked;if(soundEnabled)beep(580,.16);});
  $("#motionToggle").addEventListener("change",e=>document.body.classList.toggle("reduce-motion",e.target.checked));
  $("#glowRange").addEventListener("input",e=>document.documentElement.style.setProperty("--glow",`0 0 ${Number(e.target.value)*5}px rgba(55,207,255,.25)`));
  $("#menuToggle").addEventListener("click",()=>$("#universeNav").classList.toggle("open"));
  $$(".nav-link").forEach(link=>link.addEventListener("click",()=>{$$(".nav-link").forEach(x=>x.classList.remove("active"));link.classList.add("active");$("#universeNav").classList.remove("open");}));

  // Subtle pointer parallax for the 3D object.
  const art=$("#heroArt");
  art.addEventListener("pointermove",e=>{
    if(document.body.classList.contains("reduce-motion"))return;
    const r=art.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    art.style.transform=`rotateY(${x*7}deg) rotateX(${-y*6}deg)`;
  });
  art.addEventListener("pointerleave",()=>art.style.transform="");
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js").catch(()=>{}));
  }
})();
