// Client brief. The page itself holds no questions: a Google Apps Script sends
// them for the personal key in the link (mothe.studio/brief/#key) and receives
// the answers. A draft stays in the visitor's browser until the brief is sent.
(() => {
  const root = document.documentElement;
  const app = document.getElementById("app");
  const endpoint = root.dataset.endpoint;
  const key = location.hash.slice(1) || root.dataset.key || "";

  const UI = {
    en: {
      loading: "Opening your brief…",
      noKey: ["This brief opens from a personal link", "Please use the full link we sent you. If it doesn’t work, write to hello@mothe.studio."],
      failed: ["We couldn’t open the brief", "Please check your connection and try again. If it still doesn’t work, write to hello@mothe.studio."],
      retry: "Try again",
      steps: "Chapters",
      chapterOf: (now, all) => `Chapter ${now} of ${all}`,
      label: "Brief",
      optional: "optional",
      left: (n) => `${n} to answer`,
      complete: "complete",
      photo: "A woman in a field at dusk holds a glowing green box with the letter m. Moths fly towards the light.",
      draftAt: (time) => `Draft saved in this browser at ${time}. You can close the page and come back later.`,
      next: "Next",
      back: "Back",
      send: "Send the brief",
      sending: "Sending…",
      saved: "Your answers are saved as a draft in this browser. You can close the page and come back later.",
      notSaved: "This browser doesn’t save drafts. Please finish the brief without closing the page.",
      required: "Please answer this one",
      requiredChoice: "Please pick an option",
      otherEmpty: "Please write your own answer",
      link: "Please paste the full link, starting with https://",
      email: "Please check the email address",
      pickDate: "Choose a date",
      clearDate: "Clear",
      prevMonth: "Previous month",
      nextMonth: "Next month",
      other: "Your answer",
      addFiles: "Choose files",
      orLink: "or paste a link",
      uploading: "Uploading…",
      remove: "Remove",
      removeFile: (name) => `Remove ${name}`,
      fileRules: (types, mb, count) => `${types}. Up to ${mb} MB each, ${count} files at most.`,
      badType: (name) => `${name}: this file type isn’t accepted.`,
      badSize: (name, mb) => `${name}: the file is larger than ${mb} MB.`,
      badCount: (count) => `You can add up to ${count} files here.`,
      badUpload: (name) => `We couldn’t upload ${name}. Please try again.`,
      wait: "Please wait until the files have uploaded.",
      copy: "Copy",
      copied: "Copied",
      check: "A few answers are still missing. We’ve marked them for you.",
      sendFailed: "We couldn’t send the brief. Your answers are safe, so please try again.",
      thanks: "Thanks, we’ve got your brief",
      toGo: (n) => (n === 1 ? "1 answer to go" : `${n} answers to go`),
      allSet: "Ready to send",
      sentOn: (date) => `You sent this brief on ${date}.`,
      change: "Need to change an answer? Just write to hello@mothe.studio.",
      again: "Fill it in again",
      needed: "Required",
      write: "Write to the studio",
      reply: "We reply within 1–2 working days",
      where: "How would you like to reach us?",
      mailWord: "Email",
      path: "From the brief to your portal",
      stages: [["Brief", "Done. We’re reading your answers."], ["Contract", "We sign the contract. It sets out the scope, the dates and the price."], ["Materials and access", "You send us whatever is still missing for the start."], ["Your portal", "It opens when work begins: files, reports and tasks in one place."]],
    },
    el: {
      loading: "Φορτώνουμε το ερωτηματολόγιό σας…",
      noKey: ["Το ερωτηματολόγιο ανοίγει μόνο με τον προσωπικό σας σύνδεσμο", "Χρησιμοποιήστε ολόκληρο τον σύνδεσμο που σας στείλαμε. Αν δεν λειτουργεί, γράψτε μας στο hello@mothe.studio."],
      failed: ["Το ερωτηματολόγιο δεν φορτώθηκε", "Ελέγξτε τη σύνδεσή σας και δοκιμάστε ξανά. Αν το πρόβλημα συνεχίζεται, γράψτε μας στο hello@mothe.studio."],
      retry: "Δοκιμάστε ξανά",
      steps: "Ενότητες",
      chapterOf: (now, all) => `Ενότητα ${now} από ${all}`,
      label: "Brief",
      optional: "προαιρετικό",
      left: (n) => (n === 1 ? "Λείπει 1" : `Λείπουν ${n}`),
      complete: "ολοκληρώθηκε",
      photo: "Μια γυναίκα σε ένα χωράφι το σούρουπο κρατά ένα φωτεινό πράσινο κουτί με το γράμμα m. Νυχτοπεταλούδες πετούν προς το φως.",
      draftAt: (time) => `Το πρόχειρο αποθηκεύτηκε σε αυτόν τον browser στις ${time}. Μπορείτε να κλείσετε τη σελίδα και να συνεχίσετε αργότερα.`,
      next: "Επόμενο",
      back: "Πίσω",
      send: "Αποστολή",
      sending: "Στέλνουμε…",
      saved: "Οι απαντήσεις σας αποθηκεύονται ως πρόχειρο σε αυτόν τον browser. Μπορείτε να κλείσετε τη σελίδα και να συνεχίσετε αργότερα.",
      notSaved: "Αυτός ο browser δεν αποθηκεύει πρόχειρα. Ολοκληρώστε το ερωτηματολόγιο χωρίς να κλείσετε τη σελίδα.",
      required: "Απαντήστε σε αυτή την ερώτηση.",
      requiredChoice: "Επιλέξτε μια απάντηση.",
      otherEmpty: "Γράψτε τη δική σας απάντηση.",
      link: "Επικολλήστε ολόκληρο τον σύνδεσμο, για παράδειγμα https://drive.google.com/…",
      email: "Γράψτε ολόκληρη τη διεύθυνση email.",
      pickDate: "Επιλέξτε ημερομηνία",
      clearDate: "Καθαρισμός",
      prevMonth: "Προηγούμενος μήνας",
      nextMonth: "Επόμενος μήνας",
      other: "Η απάντησή σας",
      addFiles: "Επιλογή αρχείων",
      orLink: "ή επικολλήστε σύνδεσμο",
      uploading: "Ανεβαίνει…",
      remove: "Αφαίρεση",
      removeFile: (name) => `Αφαίρεση: ${name}`,
      fileRules: (types, mb, count) => `${types}. Έως ${mb} MB το καθένα, το πολύ ${count} αρχεία.`,
      badType: (name) => `${name}: αυτός ο τύπος αρχείου δεν γίνεται δεκτός.`,
      badSize: (name, mb) => `${name}: το αρχείο είναι μεγαλύτερο από ${mb} MB.`,
      badCount: (count) => `Μπορείτε να προσθέσετε έως ${count} αρχεία εδώ.`,
      badUpload: (name) => `Το ${name} δεν ανέβηκε. Δοκιμάστε ξανά.`,
      wait: "Περιμένετε να ολοκληρωθεί το ανέβασμα των αρχείων.",
      copy: "Αντιγραφή",
      copied: "Αντιγράφηκε",
      check: "Λείπουν κάποιες απαντήσεις. Τις έχουμε σημειώσει για εσάς.",
      sendFailed: "Το ερωτηματολόγιο δεν στάλθηκε. Οι απαντήσεις σας είναι ακόμη εδώ. Δοκιμάστε ξανά.",
      thanks: "Ευχαριστούμε, λάβαμε τις απαντήσεις σας",
      toGo: (n) => (n === 1 ? "Απομένει 1 απάντηση" : `Απομένουν ${n} απαντήσεις`),
      allSet: "Έτοιμο για αποστολή",
      sentOn: (date) => `Στείλατε το ερωτηματολόγιο στις ${date}.`,
      change: "Θέλετε να αλλάξετε κάποια απάντηση; Γράψτε μας στο hello@mothe.studio.",
      again: "Συμπληρώστε το ξανά",
      needed: "Υποχρεωτικό",
      write: "Γράψτε στο στούντιο",
      reply: "Απαντάμε σε 1–2 εργάσιμες",
      where: "Πού προτιμάτε να μας γράψετε;",
      mailWord: "Email",
      path: "Από το ερωτηματολόγιο στο portal σας",
      stages: [["Ερωτηματολόγιο", "Έτοιμο. Διαβάζουμε τις απαντήσεις σας."], ["Συμβόλαιο", "Υπογράφουμε το συμβόλαιο. Περιλαμβάνει το αντικείμενο, τις ημερομηνίες και την τιμή."], ["Υλικό και προσβάσεις", "Μας στέλνετε ό,τι λείπει ακόμη για να ξεκινήσουμε."], ["Το portal σας", "Ανοίγει μόλις ξεκινήσει η δουλειά: αρχεία, αναφορές και εκκρεμότητες σε ένα μέρος."]],
    },
    ru: {
      loading: "Загружаем бриф…",
      noKey: ["Бриф открывается только по личной ссылке", "Откройте полную ссылку, которую мы вам прислали. Если она не работает, напишите на hello@mothe.studio."],
      failed: ["Бриф не загрузился", "Проверьте соединение и попробуйте ещё раз. Если не поможет, напишите на hello@mothe.studio."],
      retry: "Попробовать ещё раз",
      steps: "Разделы",
      chapterOf: (now, all) => `Раздел ${now} из ${all}`,
      optional: "необязательно",
      left: (n) => `Осталось ${n}`,
      complete: "готово",
      photo: "Женщина в поле в сумерках держит светящийся зелёный куб с буквой m. К свету летят мотыльки.",
      draftAt: (time) => `Черновик сохранён в этом браузере в ${time}. Можно закрыть страницу и вернуться позже.`,
      next: "Далее",
      back: "Назад",
      send: "Отправить",
      sending: "Отправляем…",
      saved: "Ответы сохраняются как черновик в этом браузере. Можно закрыть страницу и вернуться позже.",
      notSaved: "Этот браузер не сохраняет черновики. Пожалуйста, заполните бриф, не закрывая страницу.",
      required: "Ответьте, пожалуйста, на этот вопрос",
      requiredChoice: "Выберите, пожалуйста, вариант",
      otherEmpty: "Напишите свой вариант",
      link: "Вставьте ссылку целиком: https://…",
      email: "Проверьте, пожалуйста, адрес почты",
      pickDate: "Выберите дату",
      clearDate: "Очистить",
      prevMonth: "Предыдущий месяц",
      nextMonth: "Следующий месяц",
      other: "Ваш вариант",
      addFiles: "Выбрать файлы",
      orLink: "или вставьте ссылку",
      uploading: "Загружается…",
      remove: "Удалить",
      removeFile: (name) => `Удалить ${name}`,
      fileRules: (types, mb, count) => `${types}. До ${mb} МБ каждый, не больше ${count} файлов.`,
      badType: (name) => `${name}: такой тип файла не подходит.`,
      badSize: (name, mb) => `${name}: файл больше ${mb} МБ.`,
      badCount: (count) => `Сюда можно добавить не больше ${count} файлов.`,
      badUpload: (name) => `${name}: файл не загрузился. Попробуйте ещё раз.`,
      wait: "Подождите, пока загрузятся файлы.",
      copy: "Копировать",
      copied: "Скопировано",
      check: "Не хватает нескольких ответов. Мы отметили, где именно.",
      sendFailed: "Не получилось отправить бриф. Ответы на месте, попробуйте ещё раз.",
      thanks: "Спасибо, бриф у нас",
      toGo: (n) => `Осталось ответов: ${n}`,
      allSet: "Можно отправлять",
      sentOn: (date) => `Вы отправили бриф ${date}.`,
      change: "Хотите что-то поправить? Напишите на hello@mothe.studio.",
      again: "Заполнить заново",
      needed: "Обязательно",
      write: "Написать в студию",
      reply: "Ответим за 1–2 рабочих дня",
      where: "Куда вам удобнее написать?",
      mailWord: "Почта",
      path: "От брифа к вашему порталу",
      stages: [["Бриф", "Готово. Мы читаем ваши ответы."], ["Договор", "Подписываем договор. В нём объём, сроки и стоимость."], ["Материалы и доступы", "Вы присылаете то, чего ещё не хватает для старта."], ["Ваш портал", "Откроется, когда начнём работу: файлы, отчёты и задачи в одном месте."]],
    },
  };

  const photo = "thanks.webp";
  let lang = "en";
  let view = { name: "loading" };
  let config = null;
  let state = null;
  let storageKey = "";
  let canSave = true;
  let uploads = 0;
  let sending = false;
  let trap = null;
  let savedAt = "";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ui = () => UI[lang];
  // Every text is a list: English, Greek and, for some clients, Russian.
  const ORDER = ["en", "el", "ru"];
  const NAMES = { en: ["EN", "English"], el: ["ΕΛ", "Ελληνικά"], ru: ["RU", "Русский"] };
  const LOCALES = { en: "en-GB", el: "el-GR", ru: "ru-RU" };
  const tr = (texts) => texts[ORDER.indexOf(lang)] || texts[0];
  // Each client's script file can choose its own languages.
  const languages = () => config?.brief.langs || known?.langs || ["en", "el"];
  // What this browser remembers of the brief behind the link, so that the next visit opens in the right languages at once.
  const metaKey = `mothe-brief-meta:${key}`;
  let known = null;
  try {
    const meta = JSON.parse(localStorage.getItem(metaKey));
    if (meta && Array.isArray(meta.langs) && meta.langs.every((code) => ORDER.includes(code))) known = { langs: meta.langs, name: String(meta.name || "").slice(0, 80), chapters: Math.min(Math.max(meta.chapters | 0, 1), 12) };
  } catch {}

  const TICK = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.500l3.200 3.200L13 4.800"/></svg>';
  const OUT = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 11.5l7-7M5.5 4.5h6v6"/></svg>';
  // The glass object of a chapter follows from what the chapter asks.
  function iconOf(page, index) {
    const has = (...ids) => page.items.some((item) => ids.includes(item.id));
    if (!index) { // the first chapter opens with an object from the client's own trade
      const asks = (id) => config.brief.pages.some((one) => one.items.some((item) => item.id === id));
      return asks("treatments") ? "cream" : asks("couple") ? "crowns" : "brief";
    }
    if (page.items.some((item) => item.t === "guide" || item.t === "copy")) return "lock";
    if (has("copy_email", "anything")) return "envelope"; // the closing chapter: last details before sending
    if (has("deadline")) return "calendar";
    if (has("treatments")) return "roller";
    if (has("couple")) return "toast";
    if (has("likes", "dislikes")) return "style";
    if (has("goal")) return "goals";
    if (has("concerns", "routines")) return "finder";
    return "website";
  }
  const picture = (name) => el("img", { className: "art", src: `icons/${name}.webp?v=8`, alt: "", decoding: "async" });

  // ── Small helpers ──

  // Where a client can write to the studio. A channel with no address is not shown;
  // with one channel the button opens it, with several it opens a small menu, as in the portal.
  const CHANNELS = [
    ["mail", "mailto:hello@mothe.studio"],
    ["Telegram", "https://t.me/kseniiavz"],
    ["WhatsApp", "https://wa.me/447858325966"],
  ];
  const CHAT = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 3h14v10H8l-3.5 3v-3H2z"/></svg>';
  const NEXT = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.500"/></svg>';

  function contactButton() {
    const open = CHANNELS.filter(([, href]) => href);
    const icon = el("i");
    icon.innerHTML = CHAT;
    const text = el("span", {}, el("b", {}, ui().write), el("small", {}, ui().reply));
    if (open.length < 2) return el("a", { className: "mail", href: open[0][1] }, icon, text);

    const menu = el("ul", { className: "channels", role: "menu", hidden: true },
      el("li", { role: "presentation" }, ui().where),
      open.map(([name, href]) => {
        const go = el("i");
        go.innerHTML = NEXT;
        return el("li", { role: "presentation" }, el("a", { role: "menuitem", href, target: href.startsWith("mailto:") ? undefined : "_blank", rel: "noopener" }, el("span", {}, name === "mail" ? ui().mailWord : name), go));
      }));
    const button = el("button", { type: "button", className: "mail", "aria-haspopup": "menu", "aria-expanded": "false" }, icon, text);
    const show = (on) => {
      menu.hidden = !on;
      button.setAttribute("aria-expanded", String(on));
      if (on) menu.querySelector("a").focus({ preventScroll: true });
    };
    button.addEventListener("click", (event) => { event.stopPropagation(); show(menu.hidden); });
    menu.addEventListener("click", (event) => { if (event.target.closest("a")) show(false); });
    document.addEventListener("click", (event) => { if (!menu.hidden && !menu.contains(event.target)) show(false); });
    menu.addEventListener("keydown", (event) => { if (event.key === "Escape") { show(false); button.focus(); } });
    return el("div", { className: "reach" }, menu, button);
  }

  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(props)) {
      if (value === undefined || value === null || value === false) continue;
      if (name.startsWith("on")) node.addEventListener(name.slice(2), value);
      else if (name in node && typeof value !== "string") node[name] = value;
      else node.setAttribute(name === "className" ? "class" : name, value === true ? "" : value);
    }
    node.append(...children.flat().filter((child) => child !== null && child !== undefined));
    return node;
  }

  // Supports paragraphs, numbered lists, **bold** and [text](https://link).
  function rich(text, className = "rich") {
    const box = el("div", { className });
    for (const part of text.split("\n\n")) {
      const lines = part.split("\n");
      if (lines.every((line) => /^\d+\. /.test(line))) {
        box.append(el("ol", {}, lines.map((line) => el("li", {}, inline(line.replace(/^\d+\. /, ""))))));
      } else {
        // A paragraph that is only a bold line is a subheading.
        box.append(el("p", { className: /^\*\*[^*]+\*\*$/.test(part) ? "sub" : undefined }, inline(part)));
      }
    }
    return box;
  }

  function inline(text) {
    return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(https:\/\/[^)\s]+\))/).map((piece) => {
      const bold = /^\*\*(.+)\*\*$/.exec(piece);
      if (bold) return el("b", {}, bold[1]);
      const link = /^\[(.+)\]\((https:.+)\)$/.exec(piece);
      if (link) return el("a", { href: link[2], target: "_blank", rel: "noopener noreferrer" }, link[1]);
      // The studio address is always a mail link.
      const mail = "hello@mothe.studio";
      if (piece.includes(mail)) {
        return piece.split(mail).flatMap((part, i) => (i ? [el("a", { href: "mailto:" + mail }, mail), part] : [part]));
      }
      return piece;
    }).flat();
  }

  function randomId() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  // A plain-text body keeps this a simple request, which Apps Script requires.
  async function call(action, data = {}, options = {}) {
    const response = await fetch(endpoint, { method: "POST", ...options, body: JSON.stringify({ action, key, ...data }) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = await response.json();
    if (!result.ok) throw Object.assign(new Error(result.error), { code: result.error });
    return result;
  }

  // ── Draft ──

  function newState() {
    return { draft: randomId(), page: 0, seen: [0], tried: false, answers: {}, other: {} };
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      canSave = true;
      savedAt = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
      app.querySelectorAll(".saved").forEach((note) => { note.textContent = ui().draftAt(savedAt); });
    } catch {
      canSave = false;
    }
  }

  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && /^[a-f0-9]{32}$/.test(saved.draft) && saved.answers && saved.other) {
        const last = config.brief.pages.length - 1;
        saved.page = Math.min(Math.max(saved.page | 0, 0), last);
        saved.seen = [...new Set([...(Array.isArray(saved.seen) ? saved.seen : []), saved.page])].filter((page) => Number.isInteger(page) && page >= 0 && page <= last);
        saved.tried = saved.tried === true;
        return saved;
      }
    } catch {}
    return newState();
  }

  function pickLanguage() {
    let saved = null;
    try { saved = localStorage.getItem("mothe-brief-lang"); } catch {}
    const asked = new URLSearchParams(location.search).get("lang");
    const known = [asked, saved, navigator.language].map((code) => (code || "").toLowerCase().slice(0, 2));
    return known.find((code) => languages().includes(code)) || languages()[0];
  }

  // ── Questions ──

  const questionsOf = (page) => page.items.filter((item) => item.id);

  // A long chapter is shown a few questions at a time, so no screen runs on for six phone heights.
  // The chapter itself stays whole: its light, its count and its check cover every part.
  // A part never starts with a question that depends on the one before it, and a note or a guide stays with the question it leads to.
  function partsOf(page) {
    if (page.parts) return page.parts;
    const own = (item) => item.id && !item.inside;
    const asked = page.items.filter(own).length;
    const count = asked > 9 ? Math.ceil(asked / 7) : 1;
    const parts = [];
    let from = 0, done = 0;
    for (let index = 1; index < page.items.length && parts.length < count - 1; index += 1) {
      const before = page.items[index - 1], item = page.items[index];
      if (own(before)) done += 1;
      if (done >= (asked / count) * (parts.length + 1) && before.id && !item.inside && !item.showIf) {
        parts.push(page.items.slice(from, index));
        from = index;
      }
    }
    parts.push(page.items.slice(from));
    return page.parts = parts;
  }
  const partNow = () => Math.min(Math.max(state.part | 0, 0), partsOf(config.brief.pages[state.page]).length - 1);
  const partWith = (page, question) => Math.max(0, partsOf(page).findIndex((part) => part.some((item) => item.id === (question.inside || question.id))));

  function isVisible(question) {
    if (!question.showIf) return true;
    return question.showIf.is.includes(state.answers[question.showIf.q]);
  }

  function problem(question) {
    const value = state.answers[question.id];
    const empty = Array.isArray(value) ? !value.length : !String(value || "").trim();
    if (empty) {
      if (!question.req) return "";
      return question.t === "one" || question.t === "many" ? ui().requiredChoice : ui().required;
    }
    if (question.other && [].concat(value).includes("other") && !(state.other[question.id] || "").trim()) return ui().otherEmpty;
    if (question.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())) return ui().email;
    if (question.t === "link") {
      try {
        if (!/^https?:$/.test(new URL(value.trim()).protocol)) return ui().link;
      } catch {
        return ui().link;
      }
    }
    return "";
  }

  function setError(box, message) {
    box.querySelector(".err")?.remove();
    const controls = box.querySelectorAll(".field, .options input");
    controls.forEach((control) => {
      control.toggleAttribute("aria-invalid", false);
      if (message) control.setAttribute("aria-invalid", "true");
      const ids = (control.getAttribute("aria-describedby") || "").split(" ").filter((id) => id && !id.endsWith("-err"));
      if (message) ids.push(`${box.dataset.q}-err`);
      if (ids.length) control.setAttribute("aria-describedby", ids.join(" "));
      else control.removeAttribute("aria-describedby");
    });
    if (message) box.append(el("p", { className: "err", id: `${box.dataset.q}-err` }, message));
  }

  function answer(question, value) {
    state.answers[question.id] = value;
    save();
    const box = app.querySelector(`[data-q="${question.id}"]`);
    if (box?.querySelector(".err") && !problem(question)) setError(box, "");
    lights();
    for (const item of questionsOf(config.brief.pages[state.page])) {
      const dependent = item.showIf?.q === question.id && app.querySelector(`[data-q="${item.id}"]`);
      if (dependent) dependent.hidden = !isVisible(item);
    }
  }

  // The question and, on the right, "Required" until there is an answer and a tick after it.
  function title(question) {
    const ok = el("span", { className: "ok" });
    ok.innerHTML = TICK;
    return el("span", { className: "q-head" },
      el("span", {}, tr(question.q), question.req ? null : el("span", { className: "sr" }, ` (${ui().optional})`)),
      el("span", { className: "mark", "aria-hidden": "true" }, question.req ? el("span", { className: "need" }, ui().needed) : null, ok));
  }

  function isAnswered(question) {
    const value = state.answers[question.id];
    return Boolean(Array.isArray(value) ? value.length : String(value || "").trim()) && !problem(question);
  }

  function hint(question) {
    if (!question.hint) return null;
    const box = rich(tr(question.hint), "rich hint");
    box.id = `${question.id}-hint`;
    return box;
  }

  // A long answer starts as one line, the same height as a short one, and grows with the text.
  function grow(field) {
    field.style.height = "auto";
    field.style.height = `${field.scrollHeight + 1}px`;
  }

  function textQuestion(question) {
    const long = question.t === "long";
    const field = el(long ? "textarea" : "input", {
      className: long && question.big ? "field tall" : "field",
      id: `f-${question.id}`,
      name: question.id,
      type: long ? undefined : question.email ? "email" : { short: "text", link: "url" }[question.t],
      rows: long ? 1 : undefined,
      maxLength: 5000,
      placeholder: question.t === "link" ? "https://" : undefined,
      autocomplete: question.id === "name" ? "name" : question.email ? "email" : "off",
      "aria-describedby": question.hint ? `${question.id}-hint` : undefined,
      "aria-required": question.req ? "true" : undefined,
      oninput: () => { answer(question, field.value); if (long) grow(field); },
    });
    field.value = state.answers[question.id] || "";
    return el("div", { className: "q", "data-q": question.id }, el("label", { for: field.id }, title(question)), hint(question), field);
  }

  // The browser's own calendar can't be styled, so the brief draws its own. Days are ISO strings, counted in UTC.
  function dateQuestion(question) {
    const locale = LOCALES[lang];
    const format = (iso, options) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(iso));
    // Intl gives Greek months in the genitive, which only suits a full date.
    const monthName = (iso) => lang === "el"
      ? ["Ιανουάριος", "Φεβρουάριος", "Μάρτιος", "Απρίλιος", "Μάιος", "Ιούνιος", "Ιούλιος", "Αύγουστος", "Σεπτέμβριος", "Οκτώβριος", "Νοέμβριος", "Δεκέμβριος"][Number(iso.slice(5, 7)) - 1]
      : format(iso, { month: "long" });
    const shift = (iso, days) => {
      const date = new Date(iso);
      date.setUTCDate(date.getUTCDate() + days);
      return date.toISOString().slice(0, 10);
    };
    // The same day in another month, or that month's last day.
    const shiftMonth = (iso, months) => {
      const [year, month, day] = iso.split("-").map(Number);
      const last = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
      return new Date(Date.UTC(year, month - 1 + months, Math.min(day, last))).toISOString().slice(0, 10);
    };
    const now = new Date();
    const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())).toISOString().slice(0, 10);
    const value = () => state.answers[question.id] || "";
    const full = { day: "numeric", month: "long", year: "numeric" };
    let current = today;
    let calendar = null;

    const text = el("span", { id: `${question.id}-value` });
    const field = el("button", {
      type: "button",
      className: "field date",
      id: `f-${question.id}`,
      "aria-haspopup": "dialog",
      "aria-expanded": "false",
      "aria-labelledby": `${question.id}-label ${question.id}-value`,
      "aria-describedby": question.hint ? `${question.id}-hint` : undefined,
      onclick: () => calendar ? close() : open(),
    }, text);
    const wrap = el("div", {
      className: "date-wrap",
      onfocusout: (event) => { if (calendar && event.relatedTarget && !wrap.contains(event.relatedTarget)) close(false); },
    }, field);

    function show() {
      text.textContent = value() ? format(value(), full) : ui().pickDate;
      field.toggleAttribute("data-empty", !value());
    }

    function outside(event) {
      if (!wrap.contains(event.target)) close(false);
    }

    function open() {
      current = value() > today ? value() : today;
      calendar = el("div", { className: "cal", role: "dialog", "aria-label": ui().pickDate, onkeydown: keys });
      wrap.append(calendar);
      field.setAttribute("aria-expanded", "true");
      document.addEventListener("pointerdown", outside);
      draw(true);
      calendar.scrollIntoView({ block: "nearest" });
    }

    function close(refocus = true) {
      calendar?.remove();
      calendar = null;
      field.setAttribute("aria-expanded", "false");
      document.removeEventListener("pointerdown", outside);
      if (refocus) field.focus({ preventScroll: true });
    }

    function choose(iso) {
      answer(question, iso);
      show();
      close();
    }

    function move(iso, focus = "day") {
      current = iso < today ? today : iso;
      draw(focus === "day", focus);
    }

    function keys(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        return close();
      }
      if (!event.target.matches(".cal-days button")) return;
      const weekday = (new Date(current).getUTCDay() + 6) % 7;
      const next = {
        ArrowLeft: () => shift(current, -1),
        ArrowRight: () => shift(current, 1),
        ArrowUp: () => shift(current, -7),
        ArrowDown: () => shift(current, 7),
        Home: () => shift(current, -weekday),
        End: () => shift(current, 6 - weekday),
        PageUp: () => shiftMonth(current, -1),
        PageDown: () => shiftMonth(current, 1),
      }[event.key];
      if (!next) return;
      event.preventDefault();
      move(next());
    }

    function draw(focusDay, focus) {
      const month = current.slice(0, 7);
      const first = `${month}-01`;
      const start = shift(first, -((new Date(first).getUTCDay() + 6) % 7));
      const week = [0, 1, 2, 3, 4, 5, 6].map((day) => shift(start, day));
      const length = Number(shift(shiftMonth(first, 1), -1).slice(8));
      const days = Array.from({ length }, (_, index) => shift(first, index));
      const step = (months, label, name) => el("button", {
        type: "button",
        className: `cal-step ${name}`,
        "aria-label": label,
        disabled: months < 0 && month <= today.slice(0, 7),
        onclick: () => move(shiftMonth(current, months), name),
      });
      calendar.replaceChildren(
        el("div", { className: "cal-head" },
          el("p", { "aria-live": "polite" }, `${monthName(first)} ${month.slice(0, 4)}`),
          step(-1, ui().prevMonth, "prev"), step(1, ui().nextMonth, "next")),
        el("div", { className: "cal-week", "aria-hidden": "true" }, week.map((iso) => el("span", {}, format(iso, { weekday: "short" })))),
        el("div", { className: "cal-days" }, days.map((iso, index) => {
          const day = el("button", {
            type: "button",
            "aria-label": format(iso, { weekday: "long", ...full }),
            "aria-pressed": String(iso === value()),
            "aria-current": iso === today ? "date" : undefined,
            tabindex: iso === current ? "0" : "-1",
            disabled: iso < today,
            onclick: () => choose(iso),
          }, String(index + 1));
          if (!index) day.style.gridColumnStart = week.indexOf(first) + 1;
          return day;
        })),
        value() ? el("button", { type: "button", className: "text-btn cal-clear", onclick: () => choose("") }, el("span", {}, ui().clearDate)) : "");
      const target = focusDay ? ".cal-days [tabindex='0']" : `.cal-step.${focus}:not(:disabled), .cal-days [tabindex='0']`;
      calendar.querySelector(target).focus({ preventScroll: true });
    }

    show();
    return el("div", { className: "q", "data-q": question.id }, el("label", { for: field.id, id: `${question.id}-label` }, title(question)), hint(question), wrap);
  }

  const SOLO = ["unsure", "later", "ask", "none"];

  function choiceQuestion(question) {
    const many = question.t === "many";
    const picked = () => [].concat(state.answers[question.id] || []);
    const options = question.options.map(([id, ...label]) => [id, tr(label)]);
    if (question.other) options.push(["other", tr(question.other)]);

    const otherField = question.other && el("input", {
      className: "field",
      type: "text",
      maxLength: 5000,
      autocomplete: "off",
      "aria-label": `${tr(question.other)}: ${ui().other}`,
      placeholder: ui().other,
      hidden: !picked().includes("other"),
      oninput: () => {
        state.other[question.id] = otherField.value;
        answer(question, state.answers[question.id]);
      },
    });
    if (otherField) otherField.value = state.other[question.id] || "";

    const list = el("div", { className: "options" }, options.map(([id, label]) => el("label", { className: "option" },
      el("input", {
        type: many ? "checkbox" : "radio",
        name: question.id,
        value: id,
        checked: picked().includes(id),
        "aria-describedby": question.hint ? `${question.id}-hint` : undefined,
        onchange: (event) => {
          if (many) {
            const chosen = picked().filter((item) => item !== id);
            if (event.target.checked) chosen.push(id);
            // "Not sure yet" and "none yet" can't stand beside a real choice.
            const kept = event.target.checked && SOLO.includes(id) ? [id] : chosen.filter((item) => !SOLO.includes(item) || item === id);
            answer(question, options.map(([item]) => item).filter((item) => kept.includes(item)));
            list.querySelectorAll("input[type=checkbox]").forEach((input) => { input.checked = picked().includes(input.value); });
          } else {
            answer(question, id);
          }
          limit();
          if (otherField) {
            otherField.hidden = !picked().includes("other");
            if (id === "other" && event.target.checked) otherField.focus();
          }
        },
      }),
      el("span", {}, el("span", {}, label)),
    )), otherField);

    function limit() {
      if (!question.max) return;
      const full = picked().length >= question.max;
      list.querySelectorAll("input[type=checkbox]").forEach((input) => { input.disabled = full && !input.checked; });
    }
    limit();
    return el("fieldset", { className: "q", "data-q": question.id }, el("legend", {}, title(question)), hint(question), list);
  }

  function fileQuestion(question) {
    const megabytes = Math.round(config.maxFileBytes / 1024 / 1024);
    const types = question.types || config.fileTypes;
    const files = () => state.answers[question.id] || [];
    const pending = [];
    const list = el("ul", { className: "files" });
    const message = el("p", { className: "status bad", role: "alert", hidden: true });
    const rules = el("p", { className: "hint", id: `${question.id}-rules` },
      ui().fileRules(types.map((type) => type.toUpperCase()).join(", "), megabytes, config.maxFiles));
    const input = el("input", {
      type: "file",
      id: `f-${question.id}`,
      multiple: true,
      accept: types.map((type) => `.${type}`).join(","),
      "aria-describedby": `${question.id}-rules`,
      onchange: () => add([...input.files]),
    });

    function say(lines) {
      message.textContent = lines.join(" ");
      message.hidden = !lines.length;
    }

    function draw() {
      list.replaceChildren(
        ...files().map((file) => el("li", {}, el("span", {}, file.name),
          el("button", { type: "button", className: "text-btn", "aria-label": ui().removeFile(file.name), onclick: () => remove(file) }, el("span", {}, ui().remove)))),
        ...pending.map((name) => el("li", {}, el("span", {}, name), el("span", { className: "state" }, ui().uploading))),
      );
      list.hidden = !list.children.length;
    }

    function remove(file) {
      answer(question, files().filter((item) => item.id !== file.id));
      draw();
      input.focus();
      call("remove", { draft: state.draft, file: file.id }).catch(() => {});
    }

    async function add(chosen) {
      input.value = "";
      const problems = [];
      const queue = [];
      for (const file of chosen) {
        if (files().length + pending.length + queue.length >= config.maxFiles) {
          problems.push(ui().badCount(config.maxFiles));
          break;
        }
        if (!types.includes(file.name.split(".").pop().toLowerCase())) problems.push(ui().badType(file.name));
        else if (file.size > config.maxFileBytes) problems.push(ui().badSize(file.name, megabytes));
        else if (!file.size) problems.push(ui().badUpload(file.name));
        else queue.push(file);
      }
      say(problems);
      pending.push(...queue.map((file) => file.name));
      uploads += queue.length;
      draw();
      for (const file of queue) {
        try {
          const data = await toBase64(file);
          const result = await call("upload", { draft: state.draft, question: question.id, name: file.name, data });
          answer(question, [...files(), result.file]);
        } catch {
          problems.push(ui().badUpload(file.name));
          say(problems);
        }
        uploads -= 1;
        pending.splice(pending.indexOf(file.name), 1);
        draw();
      }
    }

    // A link question marked as living inside this one is drawn beside the button, not as a question of its own.
    const extra = config.brief.pages.flatMap(questionsOf).find((item) => item.inside === question.id);
    let link = null;
    if (extra) {
      const field = el("input", {
        className: "field",
        id: `f-${extra.id}`,
        name: extra.id,
        type: "url",
        maxLength: 5000,
        placeholder: "https://",
        autocomplete: "off",
        oninput: () => answer(extra, field.value),
      });
      field.value = state.answers[extra.id] || "";
      link = el("div", { className: "or", "data-q": extra.id }, el("label", { for: field.id }, ui().orLink), field);
    }

    draw();
    return el("div", { className: "q", "data-q": question.id }, el("label", { for: input.id }, title(question)), hint(question), rules, list,
      el("div", { className: "pick-row" },
        el("div", { className: "pick" }, el("span", { className: "btn", "aria-hidden": "true" }, ui().addFiles), input), link), message);
  }

  function toBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(",") + 1));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  function copyBlock(item) {
    const button = el("button", {
      type: "button",
      className: "text-btn",
      onclick: async () => {
        try {
          await navigator.clipboard.writeText(item.value);
          button.firstChild.textContent = ui().copied;
          setTimeout(() => { button.firstChild.textContent = ui().copy; }, 2000);
        } catch {
          getSelection().selectAllChildren(value);
        }
      },
    }, el("span", {}, ui().copy));
    const value = el("strong", {}, item.value);
    return el("div", { className: "copy" }, el("div", {}, el("small", {}, tr(item.label)), value), button);
  }

  function drawItems(items) {
    const box = el("div", { className: "items" });
    let guides = null;
    for (const item of items) {
      if (item.t === "guide") {
        if (!guides) box.append(guides = el("div", { className: "guides" }));
        guides.append(el("details", {}, el("summary", {}, tr(item.title)), rich(tr(item.text))));
        continue;
      }
      guides = null;
      if (item.t === "text") box.append(rich(tr(item.text)));
      else if (item.t === "copy") box.append(copyBlock(item));
      else if (item.inside) continue;
      else {
        const build = item.t === "file" ? fileQuestion : item.options ? choiceQuestion : item.t === "date" ? dateQuestion : textQuestion;
        const question = build(item);
        question.hidden = !isVisible(item);
        box.append(question);
      }
    }
    return box;
  }

  // ── Moving between pages ──

  function goTo(page, part = 0) {
    if (uploads) return status(ui().wait);
    state.page = page;
    state.part = part;
    if (!state.seen.includes(page)) state.seen.push(page);
    save();
    render(true);
    if (state.tried) checkPage(true);
  }

  // How many answers a chapter still needs before the brief can be sent.
  function missing(page) {
    return questionsOf(page).filter((question) => isVisible(question) && problem(question)).length;
  }

  // A chapter's light is on once it has been opened and nothing in it is missing.
  function lights() {
    const items = questionsOf(config.brief.pages[state.page]);
    for (const question of items.filter((item) => !item.inside)) {
      const link = items.find((item) => item.inside === question.id);
      app.querySelector(`[data-q="${question.id}"]`)?.toggleAttribute("data-done", isAnswered(question) || Boolean(link && isAnswered(link)));
    }
    app.querySelectorAll(".steps ol li").forEach((item, index) => {
      const left = missing(config.brief.pages[index]);
      const on = state.seen.includes(index) && !left;
      const light = item.querySelector(".light");
      light.toggleAttribute("data-on", on);
      const count = item.querySelector(".left");
      count.textContent = left || "";
      item.querySelector(".sr").textContent = on ? `, ${ui().complete}` : left ? `, ${ui().left(left)}` : "";
    });
    const all = config.brief.pages.reduce((sum, page) => sum + missing(page), 0);
    app.querySelectorAll(".togo").forEach((line) => {
      line.textContent = all ? ui().toGo(all) : ui().allSet;
      line.toggleAttribute("data-ready", !all);
    });
  }

  function status(text, bad = true) {
    const line = app.querySelector("#form-status");
    line.textContent = text;
    line.classList.toggle("bad", bad);
  }

  // Marks every unanswered required question on the open page. Nothing is checked
  // until the visitor tries to send, so every chapter can be read first.
  function checkPage(quiet = false) {
    let first = null, away = null;
    for (const question of questionsOf(config.brief.pages[state.page])) {
      const box = app.querySelector(`[data-q="${question.id}"]`);
      const message = isVisible(question) ? problem(question) : "";
      if (box) setError(box, message);
      if (message && !first && !away) { if (box) first = box; else away = question; }
    }
    if (!first && !away) return true;
    if (quiet) return false;
    // The first unanswered question is in another part of this chapter: open that part and mark it there.
    if (away) {
      goTo(state.page, partWith(config.brief.pages[state.page], away));
      return checkPage();
    }
    status(ui().check);
    first.scrollIntoView({ block: "start" });
    (first.querySelector(".options .field[aria-invalid]:not([hidden])") && problemIsOther(first) ? first.querySelector(".options .field") : first.querySelector("input, textarea, button")).focus({ preventScroll: true });
    return false;
  }

  function problemIsOther(box) {
    return [...box.querySelectorAll("input[value=other]")].some((input) => input.checked);
  }

  // The answers are saved by now. The document and the emails follow while the thank-you screen is up;
  // keepalive lets the request outlive a closed page. Whatever is lost here is finished on the next visit.
  async function finish(draft) {
    for (const wait of [0, 3000, 10000]) {
      await new Promise((done) => setTimeout(done, wait));
      try { return await call("finish", { draft }, { keepalive: true }); } catch {}
    }
  }

  async function submit() {
    // Someone can return to an early page, clear an answer and jump ahead.
    const broken = config.brief.pages.findIndex((page) => questionsOf(page).some((question) => isVisible(question) && problem(question)));
    if (broken >= 0) {
      state.tried = true;
      if (broken !== state.page) goTo(broken);
      else save();
      lights();
      checkPage();
      return;
    }
    const answers = {};
    for (const question of config.brief.pages.flatMap(questionsOf)) {
      if (isVisible(question) && state.answers[question.id] !== undefined) answers[question.id] = state.answers[question.id];
    }
    sending = true;
    setBusy(true);
    status(ui().sending, false);
    try {
      const { draft } = state;
      const result = await call("submit", { draft, lang, answers, other: state.other, website: trap.value, later: true });
      if (result.finish) finish(draft);
      try {
        localStorage.removeItem(storageKey);
        localStorage.setItem(sentKey(), new Date().toISOString());
      } catch {}
      sending = false;
      view = { name: "thanks" };
      render(true);
    } catch {
      sending = false;
      setBusy(false);
      status(ui().sendFailed);
    }
  }

  function setBusy(busy) {
    app.querySelectorAll("button, input, textarea").forEach((control) => {
      if (busy) {
        control.dataset.was = control.disabled ? "1" : "";
        control.disabled = true;
      } else {
        control.disabled = control.dataset.was === "1";
      }
    });
    document.querySelectorAll(".langs button").forEach((button) => { button.disabled = busy; });
  }

  // ── Drawing ──

  const headline = (text) => el("h1", { tabindex: "-1" }, text);

  function notice(heading, text, ...more) {
    return el("div", { className: "notice" }, picture(view.name === "noKey" ? "lock" : "website"), headline(heading), text ? rich(text) : null, more);
  }

  // After sending: what happens next, and the way from the brief to the client's own portal.
  const sentKey = () => `mothe-brief-sent:${config.id}`;

  function drawSent() {
    // On a later visit: when it was sent, and a way to start over.
    const back = view.sentAt && el("p", { className: "again" },
      ui().sentOn(new Intl.DateTimeFormat(LOCALES[lang], { day: "numeric", month: "long", year: "numeric" }).format(new Date(view.sentAt)).replace(/\s*г\.$/, "")), " ",
      el("button", { type: "button", className: "link", onclick: () => {
        try { localStorage.removeItem(sentKey()); } catch {}
        view = { name: "form" };
        render(true);
      } }, ui().again));
    const icons = ["brief", "contract", "lock", "style"]; // all four face left, like the chapter icons
    const done = el("span", { className: "done", "aria-hidden": "true" }); // the brief itself is behind them
    done.innerHTML = TICK;
    return el("div", { className: "sent" },
      el("div", { className: "hello" }, el("p", { className: "pill" }, config.brief.name), headline(ui().thanks), rich(tr(config.brief.thanks)), rich(ui().change, "rich change"), back),
      el("figure", { className: "frame" }, el("img", { src: photo, alt: ui().photo, width: 1200, height: 1490, decoding: "async" })),
      el("section", { className: "path" }, el("h2", {}, ui().path), el("ol", {}, ui().stages.map(([name, text], index) => el("li", {},
        el("span", { className: "ic" }, picture(icons[index]), index ? null : done),
        el("span", {}, el("b", {}, name), el("small", {}, text)))))));
  }

  function drawForm() {
    const { pages } = config.brief;
    const page = pages[state.page];
    const parts = partsOf(page), part = partNow();
    const last = state.page === pages.length - 1 && part === parts.length - 1;
    if (last) new Image().src = photo;
    // Robots fill in every field they find. People never see this one.
    trap = el("input", { type: "text", name: "website", tabindex: "-1", autocomplete: "off" });

    const light = () => {
      const node = el("span", { className: "light", "aria-hidden": "true" });
      node.innerHTML = TICK;
      return node;
    };
    const contact = contactButton();
    const steps = el("nav", { className: "steps", "aria-label": ui().steps },
      el("div", { className: "who" }, el("p", { className: "client" }, config.brief.name), el("p", { className: "what" }, tr(config.brief.title)), el("p", { className: "togo" })),
      el("p", { className: "now", "aria-hidden": "true" }, el("b", {}, config.brief.name), el("span", { className: "togo" })),
      el("ol", {}, pages.map((item, index) => el("li", {}, el("button", {
        type: "button",
        "aria-current": index === state.page ? "step" : undefined,
        onclick: () => { if (index !== state.page) goTo(index); },
      },
        el("span", { className: "t" }, tr(item.title)),
        el("span", { className: "left", "aria-hidden": "true" }),
        light(),
        el("span", { className: "sr" }))))),
      contact);

    const form = el("form", {
      noValidate: true,
      // Enter in a one-line field must not jump to the next chapter or send the brief.
      onkeydown: (event) => { if (event.key === "Enter" && event.target.matches("input")) event.preventDefault(); },
      onsubmit: (event) => {
        event.preventDefault();
        if (sending) return;
        if (uploads) status(ui().wait);
        else if (last) submit();
        else if (part < parts.length - 1) goTo(state.page, part + 1);
        else goTo(state.page + 1);
      },
    },
      el("div", { className: state.page ? "hero" : "hero first" },
        el("div", {}, el("p", { className: "pill" }, ui().chapterOf(state.page + 1, pages.length) + (parts.length > 1 ? ` · ${part + 1}/${parts.length}` : "")),
          headline(tr(page.title)),
          state.page ? null : rich(tr(config.brief.intro), "rich lead")),
        picture(iconOf(page, state.page))),
      drawItems(parts[part]),
      el("div", { className: "more-info", "aria-hidden": "true" }, el("label", {}, "Website", trap)),
      el("div", { className: "nav" },
        state.page || part ? el("button", { type: "button", className: "btn", onclick: () => (part ? goTo(state.page, part - 1) : goTo(state.page - 1, partsOf(pages[state.page - 1]).length - 1)) }, ui().back) : null,
        el("button", { type: "submit", className: "btn main" }, last ? ui().send : ui().next)),
      el("p", { className: "status", id: "form-status", role: "status" }),
      el("p", { className: "saved" }, !canSave ? ui().notSaved : savedAt ? ui().draftAt(savedAt) : ui().saved));

    return el("div", { className: "layout" }, steps, el("div", { className: "panel" }, form));
  }

  function drawLanguages() {
    const box = document.querySelector(".langs");
    if (Array.from(box.querySelectorAll("button"), (button) => button.dataset.lang).join() !== languages().join()) {
      box.replaceChildren(...languages().flatMap((code, index) => [
        el("button", { type: "button", "data-lang": code, lang: code, "aria-label": NAMES[code][1] }, NAMES[code][0]),
      ]));
    }
    box.querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.lang === lang)));
  }

  function render(moved = false) {
    // Without a personal link the page is English only and has no language switch.
    const bare = view.name === "noKey";
    root.classList.toggle("no-key", bare);
    // On a first visit the languages aren't known before the brief arrives.
    root.classList.toggle("no-langs", view.name === "loading" && !known);
    root.lang = bare ? "en" : lang;
    const policy = document.getElementById("foot-privacy");
    if (policy) policy.textContent = { el: "Πολιτική απορρήτου", ru: "Ваши данные" }[bare ? "en" : lang] || "Privacy policy";
    drawLanguages();
    document.title = config && !bare ? `${tr(config.brief.title)} · ${config.brief.name} | mothe` : "Brief | mothe";
    let content;
    // Until the brief arrives: its outline, in the shape of the page to come.
    if (view.name === "loading") {
      content = el("div", { className: "layout wait" },
        el("div", { className: "steps", "aria-hidden": "true" },
          el("div", { className: "who" }, known?.name ? el("p", { className: "client" }, known.name) : el("i", { className: "bone", style: "width:150px" }), el("i", { className: "bone", style: "width:110px;margin-top:10px" })),
          el("p", { className: "now" }, known?.name ? el("b", {}, known.name) : el("i", { className: "bone", style: "width:120px" })),
          el("ol", {}, Array.from({ length: known?.chapters || 5 }, () => el("li", {}, el("span", { className: "light" }))))),
        el("div", { className: "panel" }, el("div", { className: "frame-w" },
          el("div", { className: "hero" }, el("div", {}, el("p", { className: "pill", role: "status" }, ui().loading), el("i", { className: "bone big" }), el("i", { className: "bone", style: "width:min(420px,80%)" }))),
          el("div", { className: "items" }, [0, 1, 2].map(() => el("div", { className: "q" }, el("i", { className: "bone", style: "width:min(300px,60%)" }), el("i", { className: "bone field-b" })))))));
    }
    else if (view.name === "noKey") content = notice(...UI.en.noKey);
    else if (view.name === "failed") content = notice(...ui().failed, el("button", { type: "button", className: "btn main", onclick: start }, ui().retry));
    else if (view.name === "thanks") content = drawSent();
    else content = drawForm();
    document.body.classList.toggle("form", view.name === "form" || view.name === "loading");
    app.classList.toggle("moved", moved);
    app.replaceChildren(content);
    if (view.name === "form") {
      app.querySelectorAll("textarea.field").forEach(grow);
      lights();
    }
    if (moved) {
      toTop();
      app.querySelector("h1")?.focus({ preventScroll: true });
    }
    stick();
  }

  // Safari on a phone can ignore one scroll call while its bars move or the page is still
  // gliding, so the page is sent to the top again over the next moments, until a finger lands.
  function toTop() {
    const go = () => {
      window.scrollTo(0, 0);
      if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
    };
    const timers = [0, 60, 180, 360].map((wait) => setTimeout(go, wait));
    const stop = () => timers.forEach(clearTimeout);
    window.addEventListener("touchstart", stop, { once: true, passive: true });
    window.addEventListener("wheel", stop, { once: true, passive: true });
    go();
    requestAnimationFrame(go);
  }

  // Marks the chapter bar while it is stuck to the top of a phone screen.
  function stick() {
    const bar = app.querySelector(".steps");
    if (bar) bar.classList.toggle("stuck", window.scrollY > 4 && bar.getBoundingClientRect().top <= 0);
  }
  window.addEventListener("scroll", stick, { passive: true });

  // The logo's selection runs to the end of the word, rests on "moth" and returns to the m.
  const wordmark = document.querySelector(".wordmark");
  let running = false;
  function runLogo() {
    if (running || calm || !wordmark) return;
    running = true;
    const ends = [164.67, 277, 340.83, 438.5, 438.5, 546.5, 438.5, 340.83, 277, 164.67];
    ends.forEach((end, index) => setTimeout(() => {
      wordmark.querySelectorAll("[data-sel]").forEach((block) => block.setAttribute("width", String(end - 4.83)));
      if (index === ends.length - 1) running = false;
    }, (index + 1) * 120));
  }
  document.querySelector(".logo")?.addEventListener("pointerenter", runLogo);
  setTimeout(runLogo, 600);

  document.querySelector(".langs").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (uploads && view.name === "form") return status(ui().wait);
    lang = button.dataset.lang;
    try { localStorage.setItem("mothe-brief-lang", lang); } catch {}
    const at = window.scrollY; // the page is drawn again, the reader stays where they were
    render();
    window.scrollTo(0, at);
  });

  // A different personal link in the same tab must not reuse this one's answers.
  window.addEventListener("hashchange", () => location.reload());

  async function start() {
    if (!key) {
      view = { name: "noKey" };
      return render();
    }
    view = { name: "loading" };
    render();
    try {
      if (!endpoint) throw new Error("The form is not connected yet");
      config = await call("load");
      try { localStorage.setItem(metaKey, JSON.stringify({ langs: languages(), name: config.brief.name, chapters: config.brief.pages.length })); } catch {}
      lang = pickLanguage();
      storageKey = `mothe-brief:${config.id}`;
      state = restore();
      save();
      let sentAt = null;
      try { sentAt = localStorage.getItem(sentKey()); } catch {}
      view = sentAt && !Number.isNaN(Date.parse(sentAt)) ? { name: "thanks", sentAt } : { name: "form" };
      if (config.unfinished) finish();
    } catch (error) {
      view = { name: error.code === "key" ? "noKey" : "failed" };
    }
    render();
  }

  lang = pickLanguage();
  start();
})();
