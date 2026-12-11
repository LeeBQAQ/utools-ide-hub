"use strict";
(() => {
  // src/ui/index.ts
  function el(id) {
    const node = document.getElementById(id);
    if (!node) throw Error("Missing UI element: " + id);
    return node;
  }
  function make(tag, value, cls) {
    const node = document.createElement(tag);
    if (value !== void 0) node.textContent = value;
    if (cls) node.className = cls;
    return node;
  }
  function btn(label, fn, disabled = false, cls) {
    const b = make("button", label, cls);
    b.type = "button";
    b.disabled = disabled;
    b.addEventListener("click", fn);
    return b;
  }
  function option(value, label) {
    const o = make("option", label);
    o.value = value;
    return o;
  }
  var bridge = window.ideHub;
  var products = bridge?.products() ?? [];
  var name = (id) => products.find((p) => p.id === id)?.name ?? id;
  var version = (v) => v === "unknown" ? "\u7248\u672C\u672A\u77E5" : v.major + "." + v.minor + "." + v.patch + (v.channel === "eap" ? " EAP" : "");
  var date = (v) => v == null || !Number.isFinite(v) || v > 864e13 ? "\u65F6\u95F4\u672A\u77E5" : new Date(v).toLocaleString("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  var copy = (v) => JSON.parse(JSON.stringify(v));
  var q = el("query");
  var productFilter = el("product-filter");
  var hideMissing = el("hide-missing");
  var list = el("project-list");
  var dialog = el("modal");
  var lifecycle = { active: false, feature: "openProjects", session: 0, ready: false };
  var page = "projects";
  var snapshot;
  var selectedId;
  var limit = 100;
  var renderKey = "";
  var settingsKey = "";
  var current;
  var draft;
  var dirty = false;
  var busy = false;
  var sources = [];
  var installations = [];
  var discardedDraft = false;
  var poll;
  var queryTimer;
  var modalResolve;
  var errorText = {
    HOST_UNAVAILABLE: "\u5BBF\u4E3B\u4E0D\u53EF\u7528\uFF0C\u8BF7\u901A\u8FC7 uTools \u5F00\u53D1\u8005\u5DE5\u5177\u8FDB\u5165\u3002",
    HOST_INITIALIZATION_FAILED: "\u5BBF\u4E3B\u521D\u59CB\u5316\u5931\u8D25\u3002",
    REFRESH_FAILED: "\u626B\u63CF\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002",
    INVALID_ARGUMENT: "\u53C2\u6570\u65E0\u6548\u3002",
    UNSUPPORTED_PATH: "\u4E0D\u652F\u6301\u7684\u672C\u5730\u8DEF\u5F84\u3002",
    STALE_SELECTION: "\u5F53\u524D\u9009\u62E9\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u3002",
    STALE_SETTINGS: "\u8BBE\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u3002",
    BUSY: "\u53E6\u4E00\u9879\u64CD\u4F5C\u6B63\u5728\u8FDB\u884C\u3002",
    SETTINGS_READ_ONLY: "\u8BBE\u7F6E\u5904\u4E8E\u53EA\u8BFB\u4FDD\u62A4\u72B6\u6001\u3002",
    SETTINGS_CORRUPT: "\u8BBE\u7F6E\u6587\u4EF6\u635F\u574F\uFF0C\u8BF7\u786E\u8BA4\u662F\u5426\u6E05\u7406\u3002",
    SETTINGS_VERSION_UNSUPPORTED: "\u8BBE\u7F6E\u7248\u672C\u4E0D\u53D7\u652F\u6301\uFF0C\u7981\u6B62\u8986\u76D6\u3002",
    SETTINGS_CONFLICT: "\u8BBE\u7F6E\u88AB\u5176\u4ED6\u8FDB\u7A0B\u4FEE\u6539\uFF0C\u8BF7\u91CD\u65B0\u8FDB\u5165\u63D2\u4EF6\u3002",
    SETTINGS_SAVE_UNCERTAIN: "\u4FDD\u5B58\u7ED3\u679C\u4E0D\u786E\u5B9A\uFF0C\u5DF2\u505C\u6B62\u540E\u7EED\u5199\u5165\u3002",
    SETTINGS_SAVE_FAILED: "\u4FDD\u5B58\u5931\u8D25\uFF0C\u539F\u8BBE\u7F6E\u4FDD\u7559\u3002",
    SETTINGS_SCHEMA_UNDETERMINED: "\u65E0\u6CD5\u8BC6\u522B\u914D\u7F6E\u7248\u672C\uFF1B\u8BF7\u5728\u63D2\u4EF6\u5916\u5907\u4EFD\u540E\u5904\u7406\uFF0C\u4E0D\u5141\u8BB8\u8986\u76D6\u3002",
    SETTINGS_ENCODING_INVALID: "\u8BBE\u7F6E\u7F16\u7801\u65E0\u6548\uFF0C\u7981\u6B62\u8986\u76D6\u3002",
    SETTINGS_ROOT_CHANGED: "\u8BBE\u7F6E\u76EE\u5F55\u8EAB\u4EFD\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5173\u95ED\u5E76\u91CD\u65B0\u6253\u5F00\u63D2\u4EF6\u5B9E\u4F8B\u3002",
    SETTINGS_RECOVERY_PENDING: "\u4E0A\u4E00\u5199\u5165\u64CD\u4F5C\u5C1A\u672A\u7ED3\u675F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u65B0\u8FDB\u5165\u3002",
    PROJECT_IDENTITY_CHANGED: "\u9879\u76EE\u76EE\u5F55\u8EAB\u4EFD\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u65B0\u9009\u62E9\u3002",
    UNSUPPORTED_LAUNCH_VOLUME: "\u5F53\u524D\u542F\u52A8\u4EC5\u652F\u6301\u5DF2\u9A8C\u8BC1\u7684\u56FA\u5B9A NTFS \u5377\u3002",
    LAUNCH_ACCEPTANCE_UNKNOWN: "\u542F\u52A8\u7ED3\u679C\u4E0D\u786E\u5B9A\uFF0C\u8BF7\u68C0\u67E5 IDE \u540E\u518D\u91CD\u8BD5\u3002",
    IO_TERMINATION_UNCONFIRMED: "\u7CFB\u7EDF\u67E5\u8BE2\u8FDB\u7A0B\u672A\u786E\u8BA4\u7ED3\u675F\uFF0C\u8BF7\u91CD\u65B0\u8FDB\u5165\u6216\u91CD\u542F\u5BBF\u4E3B\u3002",
    SOURCE_SELECTION_REQUIRED: "\u8BF7\u901A\u8FC7\u6587\u4EF6\u5BF9\u8BDD\u6846\u9009\u62E9\u5386\u53F2\u6587\u4EF6\u3002",
    SOURCE_DUPLICATE: "\u5386\u53F2\u6765\u6E90\u91CD\u590D\u3002",
    INSTALL_RECONFIRM_REQUIRED: "\u5B89\u88C5\u8EAB\u4EFD\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u786E\u8BA4\u3002",
    INSTALLATION_UNAVAILABLE: "\u6CA1\u6709\u53EF\u7528\u7684\u5DF2\u786E\u8BA4\u5B89\u88C5\u3002",
    INSTALL_INVALID: "\u6240\u9009\u76EE\u5F55\u4E0D\u662F\u6709\u6548\u7684 IDE \u5B89\u88C5\u3002",
    PROJECT_UNAVAILABLE: "\u9879\u76EE\u76EE\u5F55\u4E0D\u53EF\u7528\u3002",
    LAUNCH_REVIEW_REQUIRED: "\u771F\u5B9E IDE \u542F\u52A8\u5F85\u8054\u5408\u5B89\u5168\u5BA1\u67E5\u4E0E\u9694\u79BB\u9A8C\u8BC1\u3002",
    LAUNCH_FAILED: "\u542F\u52A8\u8BF7\u6C42\u5931\u8D25\u3002"
  };
  function message(text, isError = false) {
    const p = el("message");
    p.textContent = text;
    p.classList.toggle("error", isError);
    p.hidden = !text;
  }
  function cleanupNote(value) {
    return value.includes("[SETTINGS_TEMP_CLEANUP_FAILED]") ? "\uFF1B\u4E34\u65F6\u6587\u4EF6\u6E05\u7406\u5931\u8D25\uFF0C\u8BF7\u52FF\u81EA\u52A8\u5220\u9664\u5176\u4ED6\u6587\u4EF6\u3002" : "";
  }
  function report(result) {
    if (result.ok) return true;
    message((errorText[result.error.code] ?? "\u64CD\u4F5C\u672A\u5B8C\u6210\u3002") + " [" + result.error.code + "]" + cleanupNote(result.error.message), true);
    return false;
  }
  function active(session = lifecycle.session) {
    return lifecycle.active && lifecycle.ready && lifecycle.session === session;
  }
  function stopPolling() {
    if (poll !== void 0) {
      window.clearInterval(poll);
      poll = void 0;
    }
    if (queryTimer !== void 0) {
      window.clearTimeout(queryTimer);
      queryTimer = void 0;
    }
  }
  function startPolling() {
    if (!active() || poll !== void 0) return;
    poll = window.setInterval(() => tick(), 400);
  }
  function switchPage(next) {
    page = next;
    el("projects-page").hidden = next !== "projects";
    el("settings-page").hidden = next !== "settings";
    for (const [id, on] of [["nav-projects", next === "projects"], ["nav-settings", next === "settings"]]) {
      const node = el(id);
      if (on) node.setAttribute("aria-current", "page");
      else node.removeAttribute("aria-current");
    }
    if (next === "projects") {
      renderKey = "";
      readSearch();
      q.focus();
    } else {
      settingsKey = "";
      loadSettings(false);
      renderSettings(true);
    }
  }
  function setBusy(value) {
    busy = value;
    updateButtons();
  }
  async function task(fn, onSuccess) {
    if (busy || !active()) return;
    const session = lifecycle.session;
    setBusy(true);
    message("");
    try {
      const result = await fn();
      if (!active(session)) return;
      if (result.ok) onSuccess(result.value);
      else {
        report(result);
        if (result.error.code === "SETTINGS_CONFLICT" || result.error.code === "SETTINGS_SAVE_UNCERTAIN" || result.error.code === "STALE_SETTINGS") loadSettings(true);
      }
    } catch {
      if (active(session)) message("\u64CD\u4F5C\u5931\u8D25\u3002", true);
    } finally {
      if (lifecycle.session === session) {
        setBusy(false);
        renderSettings(true);
        renderSelection();
      }
    }
  }
  function scanText(s) {
    const p = s.progress;
    return (p.status === "scanning" ? "\u6B63\u5728\u626B\u63CF\u2026" : p.status === "completed" ? "\u626B\u63CF\u5B8C\u6210" : p.status === "failed" ? "\u626B\u63CF\u5B58\u5728\u5931\u8D25\u6216\u90E8\u5206\u7ED3\u679C" : "\u7B49\u5F85\u626B\u63CF") + " \xB7 \u6210\u529F " + p.succeeded + " / \u5931\u8D25 " + p.failed + " / \u5F85\u5904\u7406 " + p.pending + " \xB7 \u5B89\u88C5\u53D1\u73B0 " + { complete: "\u5B8C\u6210", partial: "\u90E8\u5206\u6210\u529F", failed: "\u5931\u8D25", cancelled: "\u53D6\u6D88", pending: "\u7B49\u5F85" }[s.installationStatus] + " \xB7 \u5C55\u793A\u5FEB\u7167\u5B89\u88C5 " + { complete: "\u5B8C\u6210", partial: "\u90E8\u5206\u6210\u529F", failed: "\u5931\u8D25", cancelled: "\u53D6\u6D88", pending: "\u7B49\u5F85" }[s.snapshotInstallationStatus] + (s.stale ? " \xB7 \u65E7\u5FEB\u7167\uFF0C\u4EC5\u4F9B\u67E5\u770B" : "");
  }
  function readSearch() {
    if (!bridge || !active()) return;
    const result = bridge.search(q.value, { hideMissing: hideMissing.checked, ...productFilter.value ? { productId: productFilter.value } : {} });
    if (!result.ok) {
      report(result);
      return;
    }
    snapshot = result.value;
    const status = scanText(snapshot);
    el("scan-status").textContent = status;
    el("settings-progress").textContent = status;
    if (page === "projects") renderProjects();
    if (page === "settings") renderDiagnostics();
  }
  function selected() {
    return snapshot?.projects.find((p) => p.id === selectedId);
  }
  function availability(p) {
    return p.availability === "exists" ? "\u76EE\u5F55\u53EF\u7528" : p.availability === "missing" ? "\u76EE\u5F55\u5DF2\u7F3A\u5931" : "\u72B6\u6001\u672A\u77E5" + (p.availabilityReason ? " \xB7 " + p.availabilityReason : "");
  }
  function launchReason(p) {
    if (snapshot?.stale) return "\u5FEB\u7167\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u626B\u63CF\u3002";
    if (p.availabilityReason === "PATH_IDENTITY_COLLISION") return "\u8DEF\u5F84\u53D8\u4F53\u8EAB\u4EFD\u51B2\u7A81\uFF0C\u7981\u6B62\u542F\u52A8\uFF1A" + (p.pathVariants ?? []).join("\uFF1B");
    if (p.availability !== "exists") return availability(p);
    if (!p.installationIds.length) return "\u65E0\u5DF2\u786E\u8BA4\u5B89\u88C5\uFF0C\u8BF7\u524D\u5F80\u8BBE\u7F6E\u3002";
    if (p.unavailablePreferenceIds?.length) return "\u539F\u5B89\u88C5\u504F\u597D\u5DF2\u5931\u6548\uFF0C\u8BF7\u68C0\u67E5\u9009\u62E9\u3002";
    if (!p.defaultInstallationId) return p.installationChoice === "conflict" ? "\u6765\u6E90\u914D\u5BF9\u51B2\u7A81\uFF0C\u8BF7\u9009\u62E9\u5B89\u88C5\u3002" : "\u8BF7\u9009\u62E9\u542F\u52A8\u5668\u3002";
    return bridge?.info().launchEnabled ? "\u5DF2\u5339\u914D\u9ED8\u8BA4\u5B89\u88C5\u3002" : "\u5DF2\u5339\u914D\u9ED8\u8BA4\u5B89\u88C5\uFF1B\u771F\u5B9E\u542F\u52A8\u5F85\u8054\u5408 Review\u3002";
  }
  function renderProjects() {
    if (!snapshot) return;
    const projects = snapshot.projects;
    if (!projects.some((p) => p.id === selectedId)) selectedId = projects[0]?.id;
    let idx = projects.findIndex((p) => p.id === selectedId);
    if (idx >= limit) limit = Math.ceil((idx + 1) / 100) * 100;
    const visible = projects.slice(0, limit);
    const key = JSON.stringify([snapshot.generation, snapshot.stale, visible]);
    el("project-count").textContent = projects.length + " \u4E2A\u9879\u76EE";
    el("more").hidden = visible.length >= projects.length;
    const empty = el("empty-projects");
    empty.hidden = projects.length > 0;
    empty.textContent = snapshot.progress.status === "scanning" ? "\u6B63\u5728\u8BFB\u53D6\u5386\u53F2\u6765\u6E90\u2026" : snapshot.stale ? "\u6682\u65E0\u53EF\u7528\u7ED3\u679C\uFF0C\u8BF7\u91CD\u8BD5\u626B\u63CF\u3002" : "\u672A\u627E\u5230\u5339\u914D\u9879\u76EE\u3002\u53EF\u8C03\u6574\u7B5B\u9009\u6216\u5728\u8BBE\u7F6E\u4E2D\u6DFB\u52A0\u6765\u6E90\u3002";
    if (key !== renderKey) {
      renderKey = key;
      const focused = list.contains(document.activeElement);
      const scroll = list.scrollTop;
      const existing = new Map(Array.from(list.children).flatMap((row) => {
        const button = row.querySelector("button[data-project]");
        return button?.dataset.project ? [[button.dataset.project, { row, button }]] : [];
      }));
      let position = 0;
      for (const p of visible) {
        const previous = existing.get(p.id);
        const row = previous?.row ?? make("li"), button = previous?.button ?? make("button", void 0, "project-row");
        button.type = "button";
        button.dataset.project = p.id;
        button.tabIndex = p.id === selectedId ? 0 : -1;
        button.setAttribute("aria-pressed", String(p.id === selectedId));
        const body = make("span");
        body.append(make("span", p.displayName, "project-title"), make("span", p.displayPath, "project-path"));
        const meta = make("span", void 0, "project-meta");
        meta.append(make("span", name(p.productId)), make("span", date(p.lastActivityAt)), make("span", availability(p), p.availability === "exists" ? "status-ok" : p.availability === "missing" ? "status-error" : "status-warn"));
        button.replaceChildren(body, meta);
        if (!previous) {
          button.addEventListener("click", () => {
            selectedId = p.id;
            renderProjects();
            focusSelected();
          });
          button.addEventListener("dblclick", () => {
            selectedId = p.id;
            void openSelected();
          });
          row.append(button);
        }
        existing.delete(p.id);
        if (list.children[position] !== row) list.insertBefore(row, list.children[position] ?? null);
        position++;
      }
      for (const { row } of existing.values()) row.remove();
      list.scrollTop = scroll;
      if (focused) focusSelected();
    }
    for (const b of Array.from(list.querySelectorAll("button[data-project]"))) {
      const on = b.dataset.project === selectedId;
      b.tabIndex = on ? 0 : -1;
      b.setAttribute("aria-pressed", String(on));
    }
    renderSelection();
  }
  function focusSelected() {
    const b = Array.from(list.querySelectorAll("button[data-project]")).find((x) => x.dataset.project === selectedId);
    b?.focus({ preventScroll: true });
    b?.scrollIntoView({ block: "nearest" });
  }
  function move(delta) {
    if (!snapshot?.projects.length) return;
    const i = snapshot.projects.findIndex((p) => p.id === selectedId), n = Math.max(0, Math.min(snapshot.projects.length - 1, i + delta));
    selectedId = snapshot.projects[n]?.id;
    renderProjects();
    const b = Array.from(list.querySelectorAll("button[data-project]")).find((x) => x.dataset.project === selectedId);
    b?.scrollIntoView({ block: "nearest" });
    if (list.contains(document.activeElement)) b?.focus({ preventScroll: true });
  }
  function renderSelection() {
    const p = selected();
    el("selection").hidden = !p;
    if (!p) return;
    el("selection-name").textContent = p.displayName;
    el("selection-reason").textContent = launchReason(p);
    const launch = el("launch"), choose = el("choose-launch");
    launch.disabled = busy || !active() || !!snapshot?.stale || p.availability !== "exists" || !!p.installationIds.length && !bridge?.info().launchEnabled;
    launch.textContent = !p.installationIds.length ? "\u914D\u7F6E\u5B89\u88C5" : !bridge?.info().launchEnabled ? "\u542F\u52A8\u5F85\u5BA1\u67E5" : !p.defaultInstallationId ? "\u9009\u62E9\u5E76\u6253\u5F00" : "\u6253\u5F00\u9879\u76EE";
    choose.disabled = busy || !active() || !!snapshot?.stale || p.availability !== "exists" || !p.installationIds.length;
  }
  function modal(title, body, confirmLabel = "\u786E\u8BA4", value = () => "yes") {
    if (dialog.open) return Promise.resolve(null);
    el("modal-title").textContent = title;
    el("modal-body").replaceChildren(body);
    return new Promise((resolve) => {
      modalResolve = resolve;
      el("modal-actions").replaceChildren(btn("\u53D6\u6D88", () => dialog.close()), btn(confirmLabel, () => dialog.close(value()), false, "primary"));
      dialog.returnValue = "";
      dialog.showModal();
    });
  }
  dialog.addEventListener("close", () => {
    const resolve = modalResolve;
    modalResolve = void 0;
    resolve?.(dialog.returnValue || null);
  });
  async function confirm(title, text) {
    return await modal(title, make("p", text)) === "yes";
  }
  async function chooseProduct(title) {
    const body = make("div"), select = make("select");
    select.setAttribute("aria-label", "IDE \u4EA7\u54C1");
    for (const p of products) select.append(option(p.id, p.name));
    body.append(make("p", "\u8BF7\u9009\u62E9\u5BF9\u5E94 IDE \u4EA7\u54C1\u3002"), select);
    return modal(title, body, "\u7EE7\u7EED", () => select.value);
  }
  async function openSelected(explicit = false) {
    if (!bridge || busy || !active() || dialog.open) return;
    const p = selected(), s = snapshot, session = lifecycle.session;
    if (!p || !s) return;
    if (s.stale || p.availability !== "exists") {
      message(launchReason(p), true);
      return;
    }
    if (!p.installationIds.length) {
      switchPage("settings");
      message("\u8BF7\u5148\u786E\u8BA4\u6216\u6DFB\u52A0\u76F8\u5E94 IDE \u5B89\u88C5\u3002");
      return;
    }
    if (!bridge.info().launchEnabled && !explicit) {
      message("\u771F\u5B9E IDE \u542F\u52A8\u5F85\u8054\u5408\u5B89\u5168\u5BA1\u67E5\u4E0E\u9694\u79BB\u9A8C\u8BC1\u3002");
      return;
    }
    let id;
    if (explicit || !p.defaultInstallationId) {
      const response = bridge.listSnapshotInstallations(s.generation);
      if (!response.ok) {
        report(response);
        return;
      }
      const candidates = response.value.filter((i) => p.installationIds.includes(i.id) && i.productId === p.productId && i.validationStatus === "verified");
      if (!candidates.length) {
        message("\u5B89\u88C5\u5019\u9009\u5DF2\u5931\u6548\uFF0C\u8BF7\u5237\u65B0\u3002", true);
        return;
      }
      const body = make("div"), select = make("select");
      select.setAttribute("aria-label", "\u9009\u62E9\u542F\u52A8\u5668");
      for (const i of candidates) select.append(option(i.id, name(i.productId) + " " + version(i.version) + " \xB7 " + i.installRoot));
      body.append(make("p", "\u9009\u62E9\u7528\u4E8E\u6253\u5F00 " + p.displayName + " \u7684\u5B89\u88C5\u3002"), select);
      const result = await modal("\u9009\u62E9\u5B89\u88C5", body, bridge.info().launchEnabled ? "\u6253\u5F00" : "\u786E\u8BA4\u9009\u62E9", () => select.value);
      if (!result || !active(session)) return;
      id = result;
      if (!bridge.info().launchEnabled) {
        message("\u5DF2\u9009\u62E9\u5019\u9009\uFF0C\u771F\u5B9E\u542F\u52A8\u5F85\u8054\u5408 Review\u3002");
        return;
      }
    }
    await task(() => bridge.launch(s.generation, p.id, id), () => {
      message("\u7CFB\u7EDF\u5DF2\u63A5\u53D7\u542F\u52A8\u8BF7\u6C42\u3002");
    });
  }
  function loadSettings(force) {
    if (!bridge || !active()) return;
    const result = bridge.getSettings();
    if (!result.ok) {
      report(result);
      return;
    }
    if (force || !current || !dirty) {
      const first = !current;
      current = result.value;
      draft = copy(current.settings);
      dirty = false;
      if (first) hideMissing.checked = current.settings.hideMissing;
    } else if (current.revision !== result.value.revision) {
      message("\u8BBE\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u653E\u5F03\u8349\u7A3F\u5E76\u91CD\u65B0\u52A0\u8F7D\u3002", true);
    }
    const src = bridge.listSources(), ins = bridge.listInstallations();
    if (src.ok) sources = src.value;
    if (ins.ok) installations = ins.value;
  }
  function mark(next) {
    draft = next;
    dirty = true;
    settingsKey = "";
    renderSettings(true);
  }
  function sourceRows() {
    const rows = /* @__PURE__ */ new Map();
    for (const r of sources) {
      if (r.source.origin === "manual" && draft && !draft.manualSources.some((s) => s.id === r.source.id)) continue;
      rows.set(r.source.id, { source: r.source, report: r });
    }
    for (const source of draft?.manualSources ?? []) {
      const previous = rows.get(source.id);
      rows.set(source.id, { source, ...previous?.report ? { report: previous.report } : {} });
    }
    return [...rows.values()].sort((a, b) => name(a.source.productId).localeCompare(name(b.source.productId)) || a.source.xmlPath.localeCompare(b.source.xmlPath));
  }
  function setSource(source, enabled, preferred) {
    if (!draft) return;
    const disabled = new Set(draft.disabledSourceIds);
    if (enabled) disabled.delete(source.id);
    else disabled.add(source.id);
    let manual = draft.manualSources.filter((s) => s.id !== source.id);
    if (source.origin === "manual" || preferred) {
      const { preferredInstallationId: _previous, ...rest } = source;
      manual = [...manual, { ...rest, origin: "manual", enabled, ...preferred ? { preferredInstallationId: preferred } : {} }];
    }
    mark({ ...draft, manualSources: manual, disabledSourceIds: [...disabled] });
  }
  function chooseOptions(productId, selectedValue) {
    const select = make("select");
    select.append(option("", "\u81EA\u52A8\u5339\u914D"));
    const eligible = installations.filter((i) => i.productId === productId && i.validationStatus === "verified");
    for (const i of eligible) select.append(option(i.id, version(i.version) + " \xB7 " + i.installRoot));
    if (selectedValue && !eligible.some((i) => i.id === selectedValue)) select.append(option(selectedValue, "\u539F\u504F\u597D\u5DF2\u5931\u6548\uFF08\u4FDD\u7559\u6216\u91CD\u65B0\u9009\u62E9\uFF09"));
    select.value = selectedValue ?? "";
    return select;
  }
  function diagnosticLine(d) {
    return make("p", (errorText[d.code] ?? d.sanitizedMessage) + " [" + d.code + "]" + (d.count === void 0 ? "" : " \xD7" + d.count) + cleanupNote(d.sanitizedMessage), "muted");
  }
  function renderDiagnostics() {
    if (page !== "settings") return;
    const box = el("diagnostics"), fragment = document.createDocumentFragment();
    for (const d of snapshot?.diagnostics ?? []) fragment.append(diagnosticLine(d));
    if (!fragment.childNodes.length) fragment.append(make("p", "\u5F53\u524D\u65E0\u5168\u5C40\u8BCA\u65AD\u3002", "muted"));
    box.replaceChildren(fragment);
  }
  function renderSettings(force = false) {
    if (page !== "settings" || !draft || !current) return;
    const key = JSON.stringify([current.revision, current.writable, current.resettable, draft, sources, installations, busy, snapshot?.installationStatus]);
    if (!force && (key === settingsKey || el("settings-page").contains(document.activeElement) && document.activeElement instanceof HTMLSelectElement)) return;
    settingsKey = key;
    const enabled = current.writable && !busy && active();
    el("dirty-state").textContent = dirty ? "\u6709\u672A\u4FDD\u5B58\u4FEE\u6539" : "\u5DF2\u4FDD\u5B58";
    el("settings-status").textContent = current.diagnostic ? (errorText[current.diagnostic.code] ?? current.diagnostic.sanitizedMessage) + " [" + current.diagnostic.code + "]" : current.writable ? "\u8BBE\u7F6E\u4FDD\u5B58\u5728\u63D2\u4EF6\u4E13\u5C5E\u672C\u5730\u76EE\u5F55\u3002" : "\u8BBE\u7F6E\u53EA\u8BFB\u3002";
    const srcBox = el("sources"), srcFrag = document.createDocumentFragment();
    for (const { source, report: r } of sourceRows()) {
      const row = make("article", void 0, "setting-item");
      row.append(make("strong", name(source.productId) + " \xB7 " + version(source.version) + " \xB7 " + (source.origin === "manual" ? "\u624B\u5DE5" : "\u81EA\u52A8")), make("p", source.xmlPath, "muted"));
      const state = r ? { pending: "\u7B49\u5F85", succeeded: "\u6210\u529F", failed: "\u5931\u8D25", disabled: "\u7981\u7528", absent: "\u4E0D\u5B58\u5728" }[r.status] + " \xB7 " + r.records + " \u6761" + (r.scannedAt ? " \xB7 " + date(r.scannedAt) : "") : "\u5F85\u626B\u63CF";
      row.append(make("p", state, "muted"));
      for (const d of r?.diagnostics ?? []) row.append(diagnosticLine(d));
      const actions = make("div", void 0, "item-actions"), label = make("label", void 0, "check"), check = make("input");
      check.type = "checkbox";
      check.checked = (source.origin === "auto" || source.enabled) && !draft.disabledSourceIds.includes(source.id);
      check.disabled = !enabled;
      label.append(check, document.createTextNode("\u542F\u7528"));
      const pair = chooseOptions(source.productId, source.preferredInstallationId);
      pair.setAttribute("aria-label", "\u6765\u6E90\u542F\u52A8\u5668\u914D\u5BF9");
      pair.disabled = !enabled;
      check.addEventListener("change", () => setSource(source, check.checked, pair.value || void 0));
      pair.addEventListener("change", () => setSource(source, check.checked, pair.value || void 0));
      actions.append(label, pair);
      if (source.origin === "manual") actions.append(btn("\u79FB\u9664\u624B\u5DE5\u6765\u6E90", () => {
        if (!draft) return;
        mark({ ...draft, manualSources: draft.manualSources.filter((s) => s.id !== source.id), disabledSourceIds: draft.disabledSourceIds.filter((id) => id !== source.id) });
      }, !enabled));
      row.append(actions);
      srcFrag.append(row);
    }
    if (!srcFrag.childNodes.length) srcFrag.append(make("p", "\u6682\u65E0\u5386\u53F2\u6765\u6E90\u3002", "muted"));
    srcBox.replaceChildren(srcFrag);
    const instBox = el("installations"), instFrag = document.createDocumentFragment();
    if (snapshot?.installationStatus === "pending") instFrag.append(make("p", "\u5B89\u88C5\u53D1\u73B0\u5C1A\u672A\u5B8C\u6210\uFF0C\u53EF\u80FD\u663E\u793A\u65E7\u5FEB\u7167\u5019\u9009\uFF0C\u4EC5\u4F9B\u67E5\u770B\u3002", "muted"));
    for (const i of installations) {
      const row = make("article", void 0, "setting-item"), status = i.validationStatus === "verified" ? "\u5DF2\u786E\u8BA4" : i.validationStatus === "needsConfirmation" ? "\u5F85\u786E\u8BA4" : "\u65E0\u6548";
      row.append(make("strong", name(i.productId) + " \xB7 " + version(i.version)), make("p", status + " \xB7 " + i.discoverySource, i.validationStatus === "verified" ? "status-ok" : "status-warn"), make("p", i.installRoot, "muted"), make("p", i.launcherPath, "muted"));
      const actions = make("div", void 0, "item-actions");
      if (i.validationStatus === "needsConfirmation") actions.append(btn("\u67E5\u770B\u5E76\u786E\u8BA4", () => void previewCandidate(i.id), !enabled || dirty));
      row.append(actions);
      instFrag.append(row);
    }
    for (const binding of draft.manualInstallations) {
      const row = make("article", void 0, "setting-item");
      row.append(make("strong", "\u5DF2\u4FDD\u5B58\u786E\u8BA4 \xB7 " + name(binding.productId)), make("p", binding.installRoot, "muted"), btn("\u64A4\u9500\u786E\u8BA4", () => {
        if (!draft) return;
        mark({ ...draft, manualInstallations: draft.manualInstallations.filter((i) => i.productId !== binding.productId || i.installRoot !== binding.installRoot) });
      }, !enabled));
      instFrag.append(row);
    }
    if (!instFrag.childNodes.length) instFrag.append(make("p", "\u6682\u65E0\u5B89\u88C5\u5019\u9009\u3002", "muted"));
    instBox.replaceChildren(instFrag);
    const defaults = el("defaults"), defFrag = document.createDocumentFragment();
    for (const p of products) {
      if (!installations.some((i) => i.productId === p.id) && !draft.preferencesByProduct[p.id]) continue;
      const row = make("label", void 0, "default-row"), select = chooseOptions(p.id, draft.preferencesByProduct[p.id]);
      select.disabled = !enabled;
      select.addEventListener("change", () => {
        if (!draft) return;
        const pref = { ...draft.preferencesByProduct };
        if (select.value) pref[p.id] = select.value;
        else delete pref[p.id];
        mark({ ...draft, preferencesByProduct: pref });
      });
      row.append(make("span", p.name), select);
      defFrag.append(row);
    }
    if (!defFrag.childNodes.length) defFrag.append(make("p", "\u786E\u8BA4\u5B89\u88C5\u540E\u53EF\u8BBE\u7F6E\u9ED8\u8BA4\u542F\u52A8\u5668\u3002", "muted"));
    defaults.replaceChildren(defFrag);
    const hide = el("default-hide-missing");
    hide.checked = draft.hideMissing;
    hide.disabled = !enabled;
    renderDiagnostics();
    updateButtons();
  }
  function updateButtons() {
    const writable = !!current?.writable && active() && !busy;
    el("refresh").disabled = !active() || busy || snapshot?.progress.status === "scanning";
    for (const id of ["add-source", "save", "discard", "add-installation"]) el(id).disabled = id === "discard" ? !dirty || busy : !writable || id === "save" && !dirty || id === "add-installation" && dirty;
    el("reset").disabled = !bridge?.info().settingsWriteEnabled || !active() || busy || !current?.resettable;
    renderSelection();
  }
  async function confirmPreview(preview, session) {
    if (!bridge || !current || !active(session)) return;
    const i = preview.installation, body = make("div");
    body.append(make("p", "\u786E\u8BA4\u540E\uFF0C\u6B64\u5B89\u88C5\u53EF\u4EE5\u6210\u4E3A\u9879\u76EE\u542F\u52A8\u5019\u9009\u3002\u4EC5\u786E\u8BA4\u4F60\u4FE1\u4EFB\u7684 IDE \u5B89\u88C5\u3002"), make("strong", name(i.productId) + " " + version(i.version)), make("p", i.installRoot), make("p", i.launcherPath));
    if (await modal("\u786E\u8BA4 IDE \u5B89\u88C5", body, "\u786E\u8BA4\u5B89\u88C5") !== "yes" || !active(session)) return;
    const revision = current.revision;
    await task(() => bridge.confirmInstallation(preview.token, true, revision), () => {
      loadSettings(true);
      message("\u5B89\u88C5\u786E\u8BA4\u5DF2\u4FDD\u5B58\uFF0C\u6B63\u5728\u91CD\u65B0\u626B\u63CF\u3002");
      startPolling();
    });
  }
  async function previewCandidate(id) {
    if (!bridge || dirty || busy) return;
    const session = lifecycle.session;
    let preview;
    await task(() => bridge.previewCandidate(id), (value) => {
      preview = value;
    });
    if (preview && active(session)) await confirmPreview(preview, session);
  }
  async function addInstallation() {
    if (!bridge || dirty || busy) return;
    const session = lifecycle.session, product = await chooseProduct("\u6DFB\u52A0 IDE \u5B89\u88C5");
    if (!product || !active(session)) return;
    let preview = null;
    await task(() => bridge.chooseInstallation(product), (value) => {
      preview = value;
    });
    if (preview && active(session)) await confirmPreview(preview, session);
  }
  async function addSource() {
    if (!bridge || !draft || busy) return;
    const session = lifecycle.session, product = await chooseProduct("\u6DFB\u52A0\u5386\u53F2\u6765\u6E90");
    if (!product || !active(session)) return;
    const result = bridge.chooseHistory(product);
    if (!result.ok) {
      report(result);
      return;
    }
    if (!result.value || !draft) return;
    const source = result.value;
    mark({ ...draft, manualSources: [...draft.manualSources.filter((s) => s.id !== source.id), source], disabledSourceIds: draft.disabledSourceIds.filter((id) => id !== source.id) });
  }
  function tick() {
    if (!active()) {
      stopPolling();
      return;
    }
    readSearch();
    if (page === "settings") {
      loadSettings(false);
      renderSettings();
    }
    updateButtons();
    if (snapshot && snapshot.progress.status !== "scanning") stopPolling();
  }
  async function refresh() {
    if (!bridge || !active() || busy) return;
    const session = lifecycle.session;
    message("");
    startPolling();
    try {
      const result = await bridge.refresh();
      if (active(session)) {
        report(result);
        tick();
      }
    } catch {
      if (active(session)) message("\u626B\u63CF\u5931\u8D25\u3002", true);
    }
  }
  for (const p of products) productFilter.append(option(p.id, p.name));
  el("settings-page").addEventListener("focusout", () => {
    const session = lifecycle.session;
    queueMicrotask(() => {
      if (active(session) && page === "settings" && !(document.activeElement instanceof HTMLSelectElement)) renderSettings();
    });
  });
  el("nav-projects").addEventListener("click", () => switchPage("projects"));
  el("nav-settings").addEventListener("click", () => switchPage("settings"));
  el("refresh").addEventListener("click", () => void refresh());
  q.addEventListener("input", () => {
    limit = 100;
    if (queryTimer !== void 0) window.clearTimeout(queryTimer);
    queryTimer = window.setTimeout(() => {
      queryTimer = void 0;
      readSearch();
    }, 100);
  });
  productFilter.addEventListener("change", () => {
    limit = 100;
    readSearch();
  });
  hideMissing.addEventListener("change", () => {
    limit = 100;
    readSearch();
  });
  el("more").addEventListener("click", () => {
    limit += 100;
    renderProjects();
  });
  el("launch").addEventListener("click", () => void openSelected());
  el("choose-launch").addEventListener("click", () => void openSelected(true));
  el("add-source").addEventListener("click", () => void addSource());
  el("add-installation").addEventListener("click", () => void addInstallation());
  el("default-hide-missing").addEventListener("change", () => {
    if (draft) mark({ ...draft, hideMissing: el("default-hide-missing").checked });
  });
  el("discard").addEventListener("click", () => {
    loadSettings(true);
    renderSettings(true);
    message("\u5DF2\u653E\u5F03\u672A\u4FDD\u5B58\u4FEE\u6539\u3002");
  });
  el("save").addEventListener("click", () => {
    if (!bridge || !draft || !current || !dirty) return;
    const payload = JSON.stringify(draft), revision = current.revision;
    void task(() => bridge.updateSettings(payload, revision), () => {
      loadSettings(true);
      message("\u8BBE\u7F6E\u5DF2\u4FDD\u5B58\uFF0C\u65E7\u5FEB\u7167\u5DF2\u5931\u6548\uFF0C\u6B63\u5728\u91CD\u65B0\u626B\u63CF\u3002");
      startPolling();
    });
  });
  el("reset").addEventListener("click", () => {
    void (async () => {
      if (!bridge || !current || busy) return;
      const session = lifecycle.session, revision = current.revision;
      if (await confirm("\u6E05\u7406\u8BBE\u7F6E", "\u8FD9\u4F1A\u5C06 IDE Hub \u7684\u672C\u5730\u8BBE\u7F6E\u6062\u590D\u4E3A\u9ED8\u8BA4\u503C\uFF0C\u79FB\u9664\u624B\u5DE5\u6765\u6E90\u3001\u5B89\u88C5\u786E\u8BA4\u548C\u504F\u597D\u3002\u4E0D\u4F1A\u4FEE\u6539 IDE \u5386\u53F2\u6587\u4EF6\u3002") && active(session)) await task(() => bridge.resetSettings(true, revision), () => {
        loadSettings(true);
        message("\u8BBE\u7F6E\u5DF2\u6E05\u7406\u3002");
        startPolling();
      });
    })();
  });
  document.addEventListener("keydown", (event) => {
    if (dialog.open || !active() || event.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      const session = lifecycle.session;
      void (async () => {
        if (dirty && !await confirm("\u79BB\u5F00\u8BBE\u7F6E", "\u672A\u4FDD\u5B58\u4FEE\u6539\u5C06\u88AB\u4E22\u5F03\uFF0C\u662F\u5426\u79BB\u5F00\uFF1F")) return;
        if (bridge && active(session)) report(bridge.exit());
      })();
      return;
    }
    if (page !== "projects" || !(event.target === q || list.contains(event.target))) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter" && !event.repeat) {
      event.preventDefault();
      if (queryTimer !== void 0) {
        window.clearTimeout(queryTimer);
        queryTimer = void 0;
        readSearch();
      }
      void openSelected();
    }
  });
  function onLifecycle(event) {
    if (dirty) discardedDraft = true;
    stopPolling();
    if (dialog.open) dialog.close();
    lifecycle = event;
    busy = false;
    dirty = false;
    current = void 0;
    draft = void 0;
    settingsKey = "";
    renderKey = "";
    message("");
    const host = el("host-state");
    host.textContent = event.error ? errorText[event.error] ?? event.error : !event.active ? "\u7B49\u5F85\u8FDB\u5165 uTools \u63D2\u4EF6\u2026" : !event.ready ? "\u6B63\u5728\u521D\u59CB\u5316\u672C\u5730\u8BBE\u7F6E\u2026" : "\u5DE5\u7A0B\u9884\u89C8 \xB7 " + (!bridge?.info().settingsWriteEnabled ? "\u8BBE\u7F6E\u53EA\u8BFB \xB7 " : "") + (bridge?.info().launchEnabled ? "\u542F\u52A8\u53EF\u7528" : "\u771F\u5B9E\u542F\u52A8\u5F85\u8054\u5408 Review \u89E3\u9501");
    if (!event.active || !event.ready) {
      updateButtons();
      return;
    }
    loadSettings(true);
    switchPage(event.feature === "manageSources" ? "settings" : "projects");
    const info = bridge?.info();
    el("runtime").textContent = info ? "Node " + info.node + " \xB7 Electron " + info.electron + " \xB7 " + info.platform + "/" + info.arch : "";
    if (discardedDraft) {
      message("\u4E0A\u4E00\u4E2A\u5BBF\u4E3B\u4F1A\u8BDD\u7ED3\u675F\uFF0C\u672A\u4FDD\u5B58\u8349\u7A3F\u5DF2\u4E22\u5F03\u3002");
      discardedDraft = false;
    }
    startPolling();
    updateButtons();
  }
  if (bridge) {
    bridge.subscribe(onLifecycle);
  } else {
    el("host-state").textContent = "\u5F53\u524D\u662F\u666E\u901A\u6D4F\u89C8\u5668\u9884\u89C8\uFF0C\u672A\u8FDE\u63A5 uTools \u5BBF\u4E3B\u3002";
    updateButtons();
  }
})();
