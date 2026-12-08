/**
 * Smoke test: abre MantiJob en Edge headless y comprueba:
 *  - que no haya errores de consola
 *  - que salgan ofertas y los filtros/prioridades se rendericen
 *  - panel de búsquedas manuales, i18n (EN) y modo oscuro
 * Requiere el servidor levantado: npm run start
 */
import puppeteer from "puppeteer-core";
import fs from "node:fs";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const BASE = process.env.SMOKE_URL || "http://localhost:3001";
const OUT = process.cwd() + "\\scripts\\";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--window-size=1500,1000"],
});

const page = await browser.newPage();
await page.setViewport({ width: 1500, height: 1000 });

const errors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});
page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));
page.on("requestfailed", (r) => errors.push("REQFAIL: " + r.url() + " " + (r.failure() && r.failure().errorText)));

const report = {};

const countCards = () => page.$$eval("article", (els) => els.length);

try {
  await page.goto(BASE, { waitUntil: "networkidle2", timeout: 60000 });
  await page.waitForSelector("article", { timeout: 45000 });
  await sleep(1200);

  report.title = await page.title();
  report.cards = await countCards();
  report.priorityChips = await page.$$eval(".cursor-grab", (els) => els.map((e) => (e.textContent || "").replace(/[^0-9A-Za-zÁÉÍÓÚÜÑ./-]/g, "")).slice(0, 6));
  report.filterSections = await page.$$eval("aside .label", (els) => els.map((e) => e.textContent));
  report.techOnlyOn = await page.$$eval("aside .chip", (els) => els.some((e) => ((e.textContent || "").toLowerCase()).includes("técnico")));
  report.verdictBadges = await page.$$eval("article .badge", (els) =>
    els.map((e) => (e.textContent || "").trim()).filter((x) => /^(✓|!|\?|×)/.test(x)).slice(0, 8)
  );
  report.sampleTitles = await page.$$eval("article h3", (els) => els.slice(0, 5).map((e) => e.textContent));

  // [Arreglo 1] Ningún "bloqueado" visible por defecto
  const countBlocked = () =>
    page.$$eval("article .badge", (els) => els.filter((e) => (e.textContent || "").trim().startsWith("×")).length);
  report.blockedByDefault = await countBlocked();

  // [Arreglo 2] Check "Solo compatibles con España"
  const tickOnlySpain = await page.evaluate(() => {
    const lab = [...document.querySelectorAll("aside label")].find((l) => (l.textContent || "").includes("Solo compatibles"));
    if (!lab) return false;
    const input = lab.querySelector("input");
    if (input && !input.checked) input.click();
    return true;
  });
  await sleep(500);
  report.onlySpainCheckbox = tickOnlySpain;
  report.cardsOnlySpain = await countCards();
  report.blockedOnlySpain = await countBlocked();
  report.verdictBadgesOnlySpain = await page.$$eval("article .badge", (els) =>
    els.map((e) => (e.textContent || "").trim()).filter((x) => /^(✓|!|\?|×)/.test(x)).slice(0, 6)
  );
  // Desactivar de nuevo para el resto del test
  await page.evaluate(() => {
    const lab = [...document.querySelectorAll("aside label")].find((l) => (l.textContent || "").includes("Solo compatibles"));
    const input = lab && lab.querySelector("input");
    if (input && input.checked) input.click();
  });
  await sleep(400);

  // [Arreglo 3] "Leer más" muestra más texto
  const readMoreBefore = await page.evaluate(() => {
    const card = document.querySelector("article");
    if (!card) return -1;
    const btn = [...card.querySelectorAll("button")].find((b) => /Leer más|Read more/i.test(b.textContent || ""));
    if (!btn) return -2;
    const p = btn.previousElementSibling;
    const len = (p && p.textContent ? p.textContent.length : 0);
    btn.click();
    return len;
  });
  await sleep(400);
  const readMoreAfter = await page.evaluate(() => {
    const card = document.querySelector("article");
    if (!card) return -1;
    return Math.max(...[...card.querySelectorAll("p")].map((p) => (p.textContent || "").length), 0);
  });
  report.readMore = { before: readMoreBefore, after: readMoreAfter, expanded: readMoreAfter > readMoreBefore && readMoreBefore > 0 };

  // Desactivar "solo técnico" -> deberían subir los resultados
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll("aside .chip")].find((b) => (b.textContent || "").toLowerCase().includes("técnico"));
    if (btn) btn.click();
  });
  await sleep(700);
  report.cardsAll = await countCards();

  // Buscar: escribir "react" y comprobar que se refresca
  await page.click("input[aria-label]");
  await page.type("input[aria-label]", "react", { delay: 20 });
  await page.keyboard.press("Enter");
  await sleep(14000);
  report.searchApplied = await page.$eval("main p.text-xs", (e) => (e.textContent || "").trim()).catch(() => null);
  report.cardsAfterSearch = await countCards();

  // Reordenar criterios por arrastre (barra de prioridades)
  const chipHandles = await page.$$(".cursor-grab");
  if (chipHandles.length >= 3) {
    const orderBefore = await page.$$eval(".cursor-grab", (els) => els.map((e) => (e.textContent || "").replace(/[^0-9A-Za-zÁÉÍÓÚÜÑ-]/g, "")).filter(Boolean));
    const src = await chipHandles[0].boundingBox();
    const dst = await chipHandles[2].boundingBox();
    if (src && dst) {
      await page.mouse.move(src.x + src.width / 2, src.y + src.height / 2);
      await page.mouse.down();
      for (let k = 1; k <= 6; k++) {
        await page.mouse.move(src.x + ((dst.x + dst.width / 2 - src.x) * k) / 6, src.y + ((dst.y + dst.height / 2 - src.y) * k) / 6);
        await new Promise((r) => setTimeout(r, 40));
      }
      await page.mouse.up();
      await new Promise((r) => setTimeout(r, 400));
    }
    const orderAfter = await page.$$eval(".cursor-grab", (els) => els.map((e) => (e.textContent || "").replace(/[^0-9A-Za-zÁÉÍÓÚÜÑ-]/g, "")).filter(Boolean));
    report.dragOrder = { before: orderBefore, after: orderAfter, changed: JSON.stringify(orderBefore) !== JSON.stringify(orderAfter) };
  }

  // Panel de búsquedas manuales
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll("header button")].find((b) => (b.getAttribute("title") || "").includes("mano") || (b.getAttribute("title") || "").includes("Manual"));
    if (btn) btn.click();
  });
  await sleep(700);
  const panelSel = "div.fixed.z-50";
  report.manualOpen = await page.$$(panelSel).then((x) => x.length > 0);
  report.manualHeadings = await page.$$eval(panelSel + " h3", (els) => els.map((e) => e.textContent).slice(0, 6));
  report.manualFirstLink = await page.$eval(panelSel + " a[target=_blank]", (e) => e.href);
  await page.screenshot({ path: OUT + "smoke-manual.png" });

  // Cerrar panel
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll("button[aria-label]")].find((b) => b.getAttribute("aria-label") === "Cerrar" || b.getAttribute("aria-label") === "Close");
    if (btn) btn.click();
  });
  await sleep(400);

  // Favoritos: marcar el primero
  await page.evaluate(() => {
    const btn = document.querySelector("article button[title*='favorit'], article button[title*='Favorit']");
    if (btn) btn.click();
  });
  await sleep(300);
  report.favCount = await page.$$eval("header button", (els) => els.map((e) => e.textContent || "").find((x) => /Saved|Guardados/.test(x)) || null);

  report.rawKeys = await page.evaluate(() => {
    const bad = [];
    const re = /\b(filters|profile|manual|results|priority|crit|geo|level|verdict|card|lists|settings|ideas|panel|contract|footer|header|source)\.[a-zA-Z]/;
    for (const el of document.querySelectorAll("body *")) {
      const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent || "").trim());
      const t = hasText ? el.textContent || "" : "";
      if (t && re.test(t) && t.length < 300) bad.push(t.slice(0, 90));
    }
    return [...new Set(bad)].slice(0, 10);
  });
  const orderedBy = await page.evaluate(() => {
    const el = [...document.querySelectorAll("div")].find((d) => (d.textContent || "").trim().startsWith("Ordenado por") || (d.textContent || "").trim().startsWith("Sorted by"));
    return el ? el.textContent.trim().slice(0, 60) : null;
  });
  report.orderedBy = orderedBy;
  report.orderedByHasSpace = orderedBy ? /:\s/.test(orderedBy.slice(0, 20)) : null;
  report.hasAutosaveOrRegla = await page.evaluate(() => {
    const t = document.body.innerText;
    return { autosave: t.includes("localStorage"), regla: /Regla:\s*Si una fuente/.test(t), ruleEn: /Rule:\s*If a source/.test(t) };
  });

  // Perfil + "Mejores empleos para ti"
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll("header button")].find((b) => (b.getAttribute("title") || "") === "Perfil");
    if (btn) btn.click();
  });
  await sleep(500);
  report.profileOpen = await page.$$eval("h2", (els) => els.some((e) => (e.textContent || "").trim() === "Perfil"));
  const techInput = await page.$('input[placeholder*="Tecnología"]');
  if (techInput) {
    await techInput.type("React", { delay: 15 });
    await page.evaluate(() => {
      const btns = [...document.querySelectorAll('button[aria-label="Añadir"]')];
      btns[0]?.click();
    });
    await sleep(200);
    const roleInput = await page.$('input[placeholder*="Puesto"]');
    if (roleInput) {
      await roleInput.type("Fullstack Developer", { delay: 15 });
      await page.evaluate(() => {
        const btns = [...document.querySelectorAll('button[aria-label="Añadir"]')];
        btns[1]?.click();
      });
      await sleep(200);
    }
  }
  report.profileEntries = await page.$$eval(".space-y-1\\.5 > div", (els) => els.length);

  // Perfiles múltiples: duplicar, renombrar y cambiar de perfil activo
  const chipsSel = "div.fixed.z-50 section:first-of-type .chip";
  const beforeChips = await page.$$eval(chipsSel, (els) => els.map((e) => (e.textContent || "").trim()));
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("div.fixed.z-50 button")].find((x) => (x.textContent || "").includes("Duplicar"));
    b?.click();
  });
  await sleep(400);
  const afterDup = await page.$$eval(chipsSel, (els) => els.map((e) => (e.textContent || "").trim()));
  report.profiles = { before: beforeChips, afterDuplicate: afterDup, grew: afterDup.length === beforeChips.length + 1 };

  const nameInput = await page.$('div.fixed.z-50 input[placeholder*="Nombre"]');
  if (nameInput) {
    await nameInput.click(); // al enfocar selecciona todo (onFocus -> select)
    await page.keyboard.down("Control");
    await page.keyboard.press("A");
    await page.keyboard.up("Control");
    await nameInput.type("Contractor USA", { delay: 15 });
    await page.keyboard.press("Enter");
    await sleep(300);
  }
  report.profiles.renamed = await page.$$eval(chipsSel, (els) => els.map((e) => (e.textContent || "").trim()));

  // Volver al primer perfil
  await page.evaluate(() => {
    const chips = [...document.querySelectorAll("div.fixed.z-50 section:first-of-type .chip")];
    chips[0]?.click();
  });
  await sleep(300);
  report.profiles.switchedBack = await page.$$eval(chipsSel, (els) =>
    els.map((e) => (e.textContent || "").trim()).filter((x) => (x.includes("●")))
  );

  await page.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((b) => (b.textContent || "").includes("Mejores empleos para ti"));
    if (btn) btn.click();
  });
  await sleep(900);
  report.afterBestJobs = {
    criteria: await page.$$eval(".cursor-grab", (els) => els.map((e) => (e.textContent || "").replace(/[^0-9A-Za-zÁÉÍÓÚÜÑ ]/g, "")).filter(Boolean)),
    fitBadges: await page.$$eval("article .badge", (els) => els.filter((e) => (e.textContent || "").includes("🎯")).length),
    cards: await countCards(),
  };

  // Modo oscuro
  await page.evaluate(() => document.documentElement.classList.add("dark"));
  await sleep(300);
  await page.screenshot({ path: OUT + "smoke-dark.png" });
  report.darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.evaluate(() => document.documentElement.classList.remove("dark"));
  await sleep(200);
  await page.screenshot({ path: OUT + "smoke-light.png" });
  report.lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  // Cambiar a ingles
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll("header button")].find((b) => (b.textContent || "").trim() === "ES");
    if (btn) btn.click();
  });
  await sleep(300);
  await page.evaluate(() => {
    const opt = [...document.querySelectorAll("div.absolute.z-20 button")].find((b) => (b.textContent || "").includes("English"));
    if (opt) opt.click();
  });
  await sleep(500);
  report.langAttr = await page.evaluate(() => document.documentElement.lang);
  report.enFilters = await page.$$eval("aside .label", (els) => els.map((e) => e.textContent).slice(0, 6));
} catch (e) {
  report.fatal = String(e.message || e);
}

report.consoleErrors = errors.slice(0, 20);
report.screenshots = ["smoke-light.png", "smoke-dark.png", "smoke-manual.png"].filter((f) => fs.existsSync(OUT + f));

console.log(JSON.stringify(report, null, 2));
await browser.close();
