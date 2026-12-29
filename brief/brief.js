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
      loading: "Loading your brief…",
      noKey: ["This brief opens from a personal link", "Please use the full link we sent you. If it doesn’t work, write to hello@mothe.studio."],
      failed: ["The brief didn’t load", "Please check your connection and try again. If it still doesn’t work, write to hello@mothe.studio."],
      retry: "Try again",
      step: (n, all) => `Step ${n} of ${all}`,
      steps: "Steps",
      optional: "optional",
      next: "Next",
      back: "Back",
      send: "Send the brief",
      sending: "Sending…",
      saved: "Your answers are saved as a draft in this browser. You can close the page and come back later.",
      notSaved: "This browser doesn’t save drafts. Please finish the brief without closing the page.",
      privacy: ["We use your answers only to prepare your project. ", "Privacy policy"],
      required: "Please answer this question.",
      requiredChoice: "Please choose an answer.",
      otherEmpty: "Please write your own answer.",
      link: "Please paste a full link, for example https://drive.google.com/…",
      date: "Please enter a full date.",
      other: "Your answer",
      addFiles: "Choose files",
      uploading: "Uploading…",
      remove: "Remove",
      removeFile: (name) => `Remove ${name}`,
      fileRules: (types, mb, count) => `${types}. Up to ${mb} MB each, ${count} files at most.`,
      badType: (name) => `${name}: this file type isn’t accepted.`,
      badSize: (name, mb) => `${name}: the file is larger than ${mb} MB.`,
      badCount: (count) => `You can add up to ${count} files here.`,
      badUpload: (name) => `${name} didn’t upload. Please try again.`,
      wait: "Please wait until the files have uploaded.",
      copy: "Copy",
      copied: "Copied",
      check: "Some answers are missing. Please check the marked questions.",
      sendFailed: "The brief wasn’t sent. Your answers are still here. Please try again.",
      thanks: "Thank you!",
    },
    el: {
      loading: "Φορτώνουμε το ερωτηματολόγιό σας…",
      noKey: ["Το ερωτηματολόγιο ανοίγει από προσωπικό σύνδεσμο", "Χρησιμοποιήστε ολόκληρο τον σύνδεσμο που σας στείλαμε. Αν δεν λειτουργεί, γράψτε μας στο hello@mothe.studio."],
      failed: ["Το ερωτηματολόγιο δεν φορτώθηκε", "Ελέγξτε τη σύνδεσή σας και δοκιμάστε ξανά. Αν το πρόβλημα συνεχίζεται, γράψτε μας στο hello@mothe.studio."],
      retry: "Δοκιμάστε ξανά",
      step: (n, all) => `Βήμα ${n} από ${all}`,
      steps: "Βήματα",
      optional: "προαιρετικό",
      next: "Επόμενο",
      back: "Πίσω",
      send: "Αποστολή",
      sending: "Αποστολή…",
      saved: "Οι απαντήσεις σας αποθηκεύονται ως πρόχειρο σε αυτόν τον browser. Μπορείτε να κλείσετε τη σελίδα και να συνεχίσετε αργότερα.",
      notSaved: "Αυτός ο browser δεν αποθηκεύει πρόχειρα. Ολοκληρώστε το ερωτηματολόγιο χωρίς να κλείσετε τη σελίδα.",
      privacy: ["Χρησιμοποιούμε τις απαντήσεις σας μόνο για να ετοιμάσουμε το έργο σας. ", "Πολιτική απορρήτου (στα αγγλικά)"],
      required: "Απαντήστε σε αυτή την ερώτηση.",
      requiredChoice: "Επιλέξτε μια απάντηση.",
      otherEmpty: "Γράψτε τη δική σας απάντηση.",
      link: "Επικολλήστε ολόκληρο τον σύνδεσμο, για παράδειγμα https://drive.google.com/…",
      date: "Συμπληρώστε ολόκληρη την ημερομηνία.",
      other: "Η απάντησή σας",
      addFiles: "Επιλογή αρχείων",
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
      check: "Λείπουν κάποιες απαντήσεις. Ελέγξτε τις ερωτήσεις που έχουν σημειωθεί.",
      sendFailed: "Το ερωτηματολόγιο δεν στάλθηκε. Οι απαντήσεις σας είναι ακόμη εδώ. Δοκιμάστε ξανά.",
      thanks: "Σας ευχαριστούμε!",
    },
  };

  let lang = "en";
  let view = { name: "loading" };
  let config = null;
  let state = null;
  let storageKey = "";
  let canSave = true;
  let uploads = 0;
  let sending = false;
  let trap = null;

  const ui = () => UI[lang];
  const tr = (pair) => pair[lang === "el" ? 1 : 0] || pair[0];

  // ── Small helpers ──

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
        box.append(el("p", {}, inline(part)));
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
      return piece;
    });
  }

  function randomId() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  // A plain-text body keeps this a simple request, which Apps Script requires.
  async function call(action, data = {}) {
    const response = await fetch(endpoint, { method: "POST", body: JSON.stringify({ action, key, ...data }) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = await response.json();
    if (!result.ok) throw Object.assign(new Error(result.error), { code: result.error });
    return result;
  }

  // ── Draft ──

  function newState() {
    return { draft: randomId(), page: 0, reached: 0, answers: {}, other: {} };
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      canSave = true;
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
        saved.reached = Math.min(Math.max(saved.reached | 0, saved.page), last);
        return saved;
      }
    } catch {}
    return newState();
  }

  function pickLanguage() {
    let saved = null;
    try { saved = localStorage.getItem("mothe-brief-lang"); } catch {}
    const asked = new URLSearchParams(location.search).get("lang");
    const wanted = asked || saved || navigator.language || "en";
    return wanted.toLowerCase().startsWith("el") ? "el" : "en";
  }

  // ── Questions ──

  const questionsOf = (page) => page.items.filter((item) => item.id);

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
    for (const item of questionsOf(config.brief.pages[state.page])) {
      if (item.showIf?.q === question.id) app.querySelector(`[data-q="${item.id}"]`).hidden = !isVisible(item);
    }
  }

  function title(question) {
    const nodes = [tr(question.q)];
    if (!question.req) nodes.push(" ", el("span", { className: "opt-note" }, `(${ui().optional})`));
    return nodes;
  }

  function hint(question) {
    if (!question.hint) return null;
    const box = rich(tr(question.hint), "rich hint");
    box.id = `${question.id}-hint`;
    return box;
  }

  function textQuestion(question) {
    const long = question.t === "long";
    const field = el(long ? "textarea" : "input", {
      className: "field",
      id: `f-${question.id}`,
      name: question.id,
      type: long ? undefined : { short: "text", link: "url", date: "date" }[question.t],
      rows: long ? 3 : undefined,
      maxLength: question.t === "date" ? undefined : 5000,
      max: question.t === "date" ? "9999-12-31" : undefined,
      placeholder: question.t === "link" ? "https://" : undefined,
      autocomplete: question.id === "name" ? "name" : "off",
      "aria-describedby": question.hint ? `${question.id}-hint` : undefined,
      "aria-required": question.req ? "true" : undefined,
      oninput: () => answer(question, field.value),
    });
    field.value = state.answers[question.id] || "";
    return el("div", { className: "q", "data-q": question.id }, el("label", { for: field.id }, title(question)), hint(question), field);
  }

  function choiceQuestion(question) {
    const many = question.t === "many";
    const picked = () => [].concat(state.answers[question.id] || []);
    const options = question.options.map(([id, en, greek]) => [id, tr([en, greek])]);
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
            answer(question, options.map(([item]) => item).filter((item) => chosen.includes(item)));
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
    const files = () => state.answers[question.id] || [];
    const pending = [];
    const list = el("ul", { className: "files" });
    const message = el("p", { className: "status bad", role: "alert", hidden: true });
    const rules = el("p", { className: "hint", id: `${question.id}-rules` },
      ui().fileRules(config.fileTypes.map((type) => type.toUpperCase()).join(", "), megabytes, config.maxFiles));
    const input = el("input", {
      type: "file",
      id: `f-${question.id}`,
      multiple: true,
      accept: config.fileTypes.map((type) => `.${type}`).join(","),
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
          el("button", { type: "button", className: "text-btn", "aria-label": ui().removeFile(file.name), onclick: () => remove(file) }, ui().remove))),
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
        if (!config.fileTypes.includes(file.name.split(".").pop().toLowerCase())) problems.push(ui().badType(file.name));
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

    draw();
    return el("div", { className: "q", "data-q": question.id }, el("label", { for: input.id }, title(question)), hint(question), rules, list,
      el("div", { className: "pick" }, el("span", { className: "btn", "aria-hidden": "true" }, ui().addFiles), input), message);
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
          button.textContent = ui().copied;
          setTimeout(() => { button.textContent = ui().copy; }, 2000);
        } catch {
          getSelection().selectAllChildren(value);
        }
      },
    }, ui().copy);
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
      else {
        const build = item.t === "file" ? fileQuestion : item.options ? choiceQuestion : textQuestion;
        const question = build(item);
        question.hidden = !isVisible(item);
        box.append(question);
      }
    }
    return box;
  }

  // ── Moving between pages ──

  function goTo(page) {
    if (uploads) return status(ui().wait);
    state.page = page;
    state.reached = Math.max(state.reached, page);
    save();
    render(true);
  }

  function status(text, bad = true) {
    const line = app.querySelector("#form-status");
    line.textContent = text;
    line.classList.toggle("bad", bad);
  }

  // Marks every unanswered required question on the open page.
  function checkPage() {
    let first = null;
    for (const question of questionsOf(config.brief.pages[state.page])) {
      const box = app.querySelector(`[data-q="${question.id}"]`);
      const badDate = box.querySelector("input[type=date]")?.validity.badInput;
      const message = isVisible(question) ? (badDate ? ui().date : problem(question)) : "";
      setError(box, message);
      if (message && !first) first = box;
    }
    if (!first) return true;
    status(ui().check);
    first.scrollIntoView({ block: "start" });
    (first.querySelector(".options .field[aria-invalid]:not([hidden])") && problemIsOther(first) ? first.querySelector(".options .field") : first.querySelector("input, textarea")).focus({ preventScroll: true });
    return false;
  }

  function problemIsOther(box) {
    return [...box.querySelectorAll("input[value=other]")].some((input) => input.checked);
  }

  async function submit() {
    // Someone can return to an early page, clear an answer and jump ahead.
    const broken = config.brief.pages.findIndex((page) => questionsOf(page).some((question) => isVisible(question) && problem(question)));
    if (broken >= 0) {
      if (broken !== state.page) goTo(broken);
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
      await call("submit", { draft: state.draft, lang, answers, other: state.other, website: trap.value });
      try { localStorage.removeItem(storageKey); } catch {}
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

  function notice(heading, text, button) {
    return el("div", { className: "notice" }, el("h1", { tabindex: "-1" }, heading), text ? rich(text) : null, button);
  }

  function drawForm() {
    const { pages } = config.brief;
    const page = pages[state.page];
    const last = state.page === pages.length - 1;
    // Robots fill in every field they find. People never see this one.
    trap = el("input", { type: "text", name: "website", tabindex: "-1", autocomplete: "off" });

    const steps = el("nav", { className: "steps", "aria-label": ui().steps },
      el("p", {}, config.brief.name),
      el("p", {}, tr(config.brief.title)),
      el("p", { className: "count" }, ui().step(state.page + 1, pages.length)),
      el("ol", {}, pages.map((item, index) => el("li", {}, el("button", {
        type: "button",
        "data-n": String(index + 1),
        disabled: index > state.reached,
        "aria-current": index === state.page ? "step" : undefined,
        onclick: () => {
          if (index > state.page && !checkPage()) return;
          if (index !== state.page) goTo(index);
        },
      }, tr(item.title))))));

    const form = el("form", {
      noValidate: true,
      onsubmit: (event) => {
        event.preventDefault();
        if (sending || !checkPage()) return;
        if (uploads) status(ui().wait);
        else if (last) submit();
        else goTo(state.page + 1);
      },
    },
      el("h1", { tabindex: "-1" }, tr(page.title)),
      state.page === 0 ? rich(tr(config.brief.intro), "rich lead") : null,
      drawItems(page.items),
      el("div", { className: "more-info", "aria-hidden": "true" }, el("label", {}, "Website", trap)),
      el("div", { className: "nav" },
        el("button", { type: "submit", className: "btn main" }, last ? ui().send : ui().next),
        state.page ? el("button", { type: "button", className: "btn", onclick: () => goTo(state.page - 1) }, ui().back) : null),
      el("p", { className: "status", id: "form-status", role: "status" }),
      el("p", { className: "saved" }, canSave ? ui().saved : ui().notSaved),
      el("p", { className: "privacy" }, ui().privacy[0], el("a", { href: "../privacy.html", target: "_blank", rel: "noopener" }, ui().privacy[1])));

    return el("div", { className: "layout" }, steps, form);
  }

  function render(moved = false) {
    root.lang = lang;
    document.querySelectorAll(".langs button").forEach((button) => {
      button.disabled = false;
      button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
    });
    let content;
    if (view.name === "loading") content = el("p", { role: "status" }, ui().loading);
    else if (view.name === "noKey") content = notice(...ui().noKey);
    else if (view.name === "failed") content = notice(...ui().failed, el("button", { type: "button", className: "btn main", onclick: start }, ui().retry));
    else if (view.name === "thanks") content = notice(ui().thanks, tr(config.brief.thanks));
    else content = drawForm();
    app.replaceChildren(content);
    if (moved) {
      window.scrollTo(0, 0);
      app.querySelector("h1")?.focus({ preventScroll: true });
    }
  }

  document.querySelectorAll(".langs button").forEach((button) => {
    button.addEventListener("click", () => {
      if (uploads && view.name === "form") return status(ui().wait);
      lang = button.dataset.lang;
      try { localStorage.setItem("mothe-brief-lang", lang); } catch {}
      render();
    });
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
      storageKey = `mothe-brief:${config.id}`;
      state = restore();
      save();
      view = { name: "form" };
    } catch (error) {
      view = { name: error.code === "key" ? "noKey" : "failed" };
    }
    render();
  }

  lang = pickLanguage();
  start();
})();
