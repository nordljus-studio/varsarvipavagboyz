const FARGER = [
  ["#5c1030", "#f6d23c"],
  ["#0b4a36", "#ffb8d2"],
  ["#ffb8d2", "#14110f"],
  ["#f6d23c", "#14110f"],
  ["#14110f", "#ff4b1f"],
];

const SVAR = ["Nej.", "Tålamod.", "Snyggt försök.", "Sluta peta.", "Fortfarande nej."];

// Radernas längd är slumpvis vald och säger inget om ledtråden.
const RADER = [[92, 64, 78], [70, 96, 48], [84, 58, 90]];

const sida = document.querySelector("#sida");
const meny = document.querySelector("#meny");
const datum = new Intl.DateTimeFormat("sv-SE", {
  day: "numeric", month: "long", timeZone: "Europe/Stockholm",
});

function el(tagg, klass, text) {
  const nod = document.createElement(tagg);
  if (klass) nod.className = klass;
  if (text) nod.textContent = text;
  return nod;
}

const nasta = LEDTRADAR.findIndex((l) => !l.text);
const slappta = LEDTRADAR.filter((l) => l.text).length;

document.querySelector("#lage").textContent =
  nasta === -1
    ? "Alla ledtrådar är ute. Nu vet ni."
    : `${slappta} av ${LEDTRADAR.length} ledtrådar är ute. Nästa släpps ${datum.format(new Date(LEDTRADAR[nasta].slapps))}.`;

LEDTRADAR.forEach((ledtrad, i) => {
  const nr = i + 1;
  const [bg, fg] = FARGER[i % FARGER.length];

  const sektion = el("section", "skarm");
  sektion.id = `ledtrad-${nr}`;
  sektion.dataset.bg = bg;
  sektion.dataset.fg = fg;
  if (ledtrad.text && ledtrad.bild) sektion.append(bild(ledtrad));
  sektion.append(el("h2", "etikett", `Ledtråd ${nr}`));

  if (ledtrad.text) {
    sektion.append(el("p", "text", ledtrad.text));
  } else {
    sektion.append(hemlig(nr, i));
    sektion.append(i === nasta
      ? nedrakning(ledtrad.slapps)
      : el("p", "ingress", `Släpps ${datum.format(new Date(ledtrad.slapps))}`));
  }
  sida.append(sektion);

  const lank = el("a", "", String(nr));
  lank.href = `#${sektion.id}`;
  lank.setAttribute("aria-label", `Ledtråd ${nr}${ledtrad.text ? "" : ", hemlig"}`);
  meny.append(lank);
});

function bild({ bild: namn, alt }) {
  const ram = el("picture", "bild");
  const hog = el("source");
  hog.media = "(max-aspect-ratio: 1/1)";
  hog.srcset = `bilder/${namn}-hog.jpg`;
  const img = el("img");
  img.loading = "lazy";
  img.alt = alt || "";
  img.src = `bilder/${namn}-bred.jpg`;
  ram.append(hog, img);
  return ram;
}

function hemlig(nr, i) {
  const knapp = el("button", "hemlig");
  knapp.type = "button";
  knapp.setAttribute("aria-label", `Ledtråd ${nr} är hemlig`);
  RADER[i % RADER.length].forEach((bredd) => {
    const rad = el("span", "rad");
    rad.style.width = `${bredd}%`;
    knapp.append(rad);
  });
  const svar = el("span", "svar");
  svar.setAttribute("role", "status");
  knapp.append(svar);

  let klick = 0;
  let timer;
  knapp.addEventListener("click", () => {
    svar.textContent = SVAR[klick++ % SVAR.length];
    knapp.classList.add("petad");
    clearTimeout(timer);
    timer = setTimeout(() => {
      knapp.classList.remove("petad");
      svar.textContent = "";
    }, 1400);
  });
  return knapp;
}

function nedrakning(slapps) {
  const mal = new Date(slapps).getTime();
  const ruta = el("div", "nedrakning");
  ruta.setAttribute("role", "timer");
  const delar = ["dagar", "timmar", "minuter", "sekunder"].map((namn) => {
    const del = el("div");
    const siffra = el("b");
    del.append(siffra, el("span", "", namn));
    ruta.append(del);
    return siffra;
  });

  function uppdatera() {
    const kvar = Math.floor((mal - Date.now()) / 1000);
    if (kvar <= 0) {
      clearInterval(klocka);
      ruta.className = "ingress";
      ruta.textContent = "Alldeles strax. Ladda om sidan om en stund.";
      return;
    }
    const varden = [kvar / 86400, (kvar / 3600) % 24, (kvar / 60) % 60, kvar % 60];
    varden.forEach((v, n) => {
      delar[n].textContent = String(Math.floor(v)).padStart(2, "0");
    });
  }
  const klocka = setInterval(uppdatera, 1000);
  uppdatera();
  return ruta;
}

// Hela sidan byter färg när en ny skärm passerar mitten. Bilderna tonar med.
const tema = document.querySelector('meta[name="theme-color"]');
const spanare = new IntersectionObserver((poster) => {
  poster.filter((p) => p.isIntersecting).forEach(({ target }) => {
    document.body.style.setProperty("--bg", target.dataset.bg);
    document.body.style.setProperty("--fg", target.dataset.fg);
    tema.content = target.dataset.bg;
    document.querySelector(".skarm.aktiv")?.classList.remove("aktiv");
    target.classList.add("aktiv");
    meny.querySelectorAll("a").forEach((a) => {
      if (a.hash === `#${target.id}`) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  });
}, { rootMargin: "-50% 0px -50% 0px" });

document.querySelectorAll(".skarm").forEach((s) => spanare.observe(s));
