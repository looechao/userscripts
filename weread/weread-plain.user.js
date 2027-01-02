// ==UserScript==
// @name         WeRead Plain
// @namespace    local.weread.plain
// @version      1.48
// @updateURL   https://raw.githubusercontent.com/looechao/userscripts/main/weread/weread-plain.user.js
// @downloadURL https://raw.githubusercontent.com/looechao/userscripts/main/weread/weread-plain.user.js
// @match        https://weread.qq.com/web/reader/*
// @match        https://weread.qq.com/web/shelf*
// @match        https://weread.qq.com/web/upload*
// @match        https://weread.qq.com/web/category*
// @match        https://weread.qq.com/web/search/*
// @match        https://weread.qq.com/web/book/*
// @match        https://weread.qq.com/web/bookDetail/*
// @match        https://weread.qq.com/web/bookReview/*
// @match        https://weread.qq.com/web/review/*
// @match        https://weread.qq.com/web/user/*
// @grant        none
// @run-at       document-start
// ==/UserScript==
(function init() {
  'use strict';
  if (!document.documentElement) {
    const ready = new MutationObserver(() => {
      if (!document.documentElement) return;
      ready.disconnect();
      init();
    });
    ready.observe(document, { childList: true });
    return;
  }
  // Vue can replace a whole region. Once mounted, watch only its contents
  // and direct ancestor links, leaving the reading canvas out of the subtree.
  function watchRegion(selector, update, options = {}) {
    let region;
    const content = new MutationObserver(records => update(region, records));
    const mounts = new MutationObserver(records => {
      if (region) {
        if (!region.isConnected) bind();
        return;
      }
      // While waiting for a late mount, ignore text and unrelated page changes.
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType === 1 && (node.matches(selector) || node.querySelector(selector))) {
            return bind();
          }
        }
      }
    });
    function stop() {
      content.disconnect();
      mounts.disconnect();
    }
    function bind() {
      stop();
      region = document.querySelector(selector);
      if (!region) {
        mounts.observe(document.documentElement, { childList: true, subtree: true });
        return;
      }
      for (let parent = region.parentElement; parent; parent = parent.parentElement) {
        mounts.observe(parent, { childList: true });
      }
      content.observe(region, { childList: true, subtree: true, ...options });
      update(region);
    }
    bind();
    return stop;
  }

  const style = document.createElement('style');
  const navText = `
    font: 500 14px/20px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif;
    letter-spacing: normal;
    white-space: nowrap;
    text-align: center;
    color: inherit;
    opacity: .74;
    background: transparent;
    border: 0;
    cursor: pointer;
  `;
  if (!location.pathname.startsWith('/web/reader/')) {
    style.textContent = `
      @media (max-width: 720px) { .wr_page_shelf .wp-account { display: none; } }
      .wr_page_shelf .shelf_download_app,
      .navBar :is(.navBar_link_ink, .navBar_link_Phone, .navBar_separator) {
        display: none !important;
      }
      @media (min-width: 721px) {
        .wr_page_shelf:has(.navBar .menu_container) .shelf_header:has(.shelf_title) {
          display: none;
        }
        /* All three native wrappers cap the original two-item menu at 140px. */
        .navBar :is(.menu_option_container, .menu_option_containerBorder, .menu_option_containerInner) {
          max-height: calc(100dvh - 112px) !important;
          border-radius: 12px;
        }
        .navBar .menu_option_containerBorder {
          border: 0;
          box-shadow: 0 0 0 1px #80889429, 0 8px 24px #00000014;
        }
        .navBar .menu_option_containerBorder::after { display: none; }
        .navBar .menu_option_containerInner {
          box-shadow: none;
          overscroll-behavior: contain;
        }
        .navBar .menu_option_list {
          box-sizing: border-box;
          width: 200px;
          padding: 6px 6px 8px;
        }
        .navBar .wp-account {
          display: block;
          margin: 0 10px 6px;
          padding: 8px 0 12px;
          border-bottom: 1px solid #80889429;
          color: #eef0f4;
          font: 600 14px/20px system-ui, sans-serif;
          overflow-wrap: anywhere;
        }
        .wr_page_shelf.wr_whiteTheme .navBar .wp-account { color: #212832; }
        .wr_page_shelf .wp-account small:not(:empty) {
          display: block;
          margin-top: 2px;
          font: 400 12px/1.5 system-ui, sans-serif;
          opacity: .72;
        }
        .navBar .menu_option_list_link {
          padding: 0 10px;
          height: 36px;
          line-height: 36px;
          border-radius: 7px;
        }
      }
      .navBar .navBar_inner:has(> .navBar_input) {
        position: relative;
        justify-content: flex-end;
      }
      .navBar_inner > a:has(.navBar_logo) { margin-right: auto; }
      /* Match the server-rendered input to the final button before Vue mounts. */
      .navBar .navBar_inner > :is(.navBar_input, .wp-search, .navBar_link_Upload) {
        ${navText}
        box-sizing: border-box;
        flex: 0 0 44px;
        width: 44px;
        height: 36px;
        margin: 0 0 0 4px;
        padding: 0;
        color: #eef0f4;
        border-radius: 5px;
      }
      .wr_whiteTheme .navBar .navBar_inner > :is(.navBar_input, .wp-search, .navBar_link_Upload) {
        color: #212832;
      }
      .navBar .navBar_inner > :is(.navBar_input, .wp-search) { display: block; }
      .navBar .navBar_inner > .navBar_input::placeholder { color: inherit; opacity: 1; }
      .navBar .navBar_inner > .wp-search + .navBar_input { display: none; }
      .navBar .navBar_inner > .navBar_link_Upload:not([title]) { font-size: 0; }
      .navBar .navBar_link_Upload:not([title])::before { content: "传书"; font-size: 14px; }
      .navBar .navBar_inner > :is(.wp-search, .navBar_link_Upload):is(:hover, :focus-visible) { opacity: 1; }
      .navBar :is(.wp-search, .navBar_link_Upload):focus-visible {
        outline: 2px solid currentColor;
        outline-offset: 2px;
      }
      /* Keep the original home link and crop the wordmark off its background. */
      .navBar .navBar_logo {
        width: 32px;
        background-size: 117px 32px;
        background-position: left center;
        overflow: hidden;
      }
      .navBar_inner:has(a[href="/"] .navBar_logo) .navBar_link_Home {
        display: none;
      }
      @media (max-width: 720px) {
        .navBar .navBar_logo { display: block; }
        .navBar .navBar_inner > :is(.navBar_input, .wp-search) { height: 44px; }
      }
    `;
    document.documentElement.append(style);
    const syncNavbar = () => {
      const input = document.querySelector('.navBar_inner > input.navBar_input');
      const search = document.querySelector('.navBar .wp-search');
      if (search && search.nextElementSibling !== input) search.remove();
      if (input && !input.previousElementSibling?.matches('.wp-search')) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'navBar_link wp-search';
        button.textContent = '搜索';
        button.setAttribute('aria-haspopup', 'dialog');
        button.addEventListener('click', event => {
          event.stopPropagation();
          input.dispatchEvent(new FocusEvent('focus'));
        });
        input.tabIndex = -1;
        input.before(button);
      }
      const upload = document.querySelector('.navBar .navBar_link_Upload');
      if (upload && upload.textContent !== '传书') {
        upload.title = '传书到手机';
        upload.textContent = '传书';
      }
      const home = document.querySelector('.navBar_inner a[href="/"]:has(.navBar_logo)');
      if (home) home.setAttribute('aria-label', '首页');
      if (!document.body.classList.contains('wr_page_shelf')) return;
      // The site mounts a fresh list each time the avatar menu opens.
      const list = document.querySelector('.navBar .menu_container .menu_option_list');
      if (!list) return;
      const name = document.querySelector('.shelf_header .shelf_title')?.textContent.trim();
      const detail = document.querySelector('.shelf_header .shelf_accountDetail')?.textContent.trim();
      const current = list.querySelector('.wp-account');
      if (!name) return current?.remove();
      const account = current || document.createElement('li');
      if (!current) {
        account.className = 'wp-account';
        account.append(document.createElement('span'), document.createElement('small'));
        list.prepend(account);
      }
      const [username, membership] = account.children;
      if (username.textContent !== name) username.textContent = name;
      if (membership.textContent !== (detail || '')) membership.textContent = detail || '';
    };
    const watchNavbar = () => {
      watchRegion('.navBar', syncNavbar);
      if (document.body.classList.contains('wr_page_shelf')) {
        watchRegion('.shelf_container', syncNavbar, { characterData: true });
      }
    };
    // Inserting a sibling during Vue hydration breaks the native search binding.
    if (document.readyState !== 'complete') {
      window.addEventListener('load', watchNavbar, { once: true });
    } else {
      watchNavbar();
    }
    return;
  }
  style.textContent = `
    :root { --wp-bg: #fff; --wp-text: #111; --wp-border: #ddd; --wp-selected: #f1f2f2; --wp-arrow: #858c96; --wp-arrow-hover: #212832; }
    html:has(body.wr_page_reader:not(.wr_whiteTheme)) { --wp-bg: #1c1c1d; --wp-text: #b2b4b8; --wp-border: #363638; --wp-selected: #343436; --wp-arrow: #a7a9ad; --wp-arrow-hover: #eef0f4; }
    html, body, .app, .readerContent, .readerContent .app_content, .wr_horizontalReader .readerChapterContent { background: var(--wp-bg) !important; background-image: none !important; box-shadow: none !important; }
    .readerContent .app_content { border: 0 !important; border-radius: 0 !important; }
    .readerChapterContent, .readerChapterContent p { color: var(--wp-text) !important; }
    .readerTopBar, .readerControls { opacity: 1 !important; }
    .readerControls .wp-hide-ai { display: none !important; }
    /* Keep the native font picker legible when its shell retains the light theme. */
    body.wr_page_reader:not(.wr_whiteTheme) .reader-font-control-panel-wrapper {
      color-scheme: dark;
      .font-panel-content, .font-panel-content-inner, .font-panel-content-fonts-group {
        background-color: #262628 !important;
      }
      .font-panel-content-fonts-item:not(.selected) {
        background-color: #2e2e30 !important;
        color: #eef0f4 !important;
      }
      .font-panel-content-fonts-item:not(.selected):hover { background-color: #39393c !important; }
      .font-panel-content-fonts-item.selected { background-color: #383e45 !important; }
    }
    .readerCatalog .readerCatalog_bookInfo:has(> .wp-shelf) {
      display: flex !important;
      align-items: center;
      gap: 6px;
    }
    .readerCatalog_bookInfo:has(> .wp-shelf) .readerCatalog_bookInfo_right {
      flex: 0 1 auto !important;
      min-width: 0;
    }
    button.wp-shelf, .readerTopBar_right a.readerTopBar_link {
      ${navText}
      color: var(--wp-arrow-hover) !important;
      border-radius: 5px;
    }
    button.wp-shelf {
      display: grid;
      place-items: center;
      flex: none;
      width: auto;
      height: 28px;
      padding: 0;
    }
    :is(button.wp-shelf, .readerTopBar_right a.readerTopBar_link):is(:hover, :focus-visible) {
      opacity: 1;
    }
    @media (width < 1000px) {
      .readerCatalog .wp-shelf {
        height: 44px;
        padding-inline: 6px;
      }
    }
    @media (min-width: 1000px) {
      :root {
        --wp-catalog: clamp(260px, 19vw, 280px);
        /* WeRead leaves 100px on each side of the canvas on wide screens. */
        --wp-page: 900px;
      }
      body .readerTopBar, body .readerCatalog {
        width: var(--wp-catalog) !important;
        box-sizing: border-box !important;
        translate: -100% 0;
        visibility: hidden;
        transition: translate .16s ease-out, visibility 0s .16s;
      }
      html[data-wp-drawer] body :is(.readerTopBar, .readerCatalog) {
        translate: 0;
        visibility: visible;
        transition-delay: 0s;
      }
      @media (prefers-reduced-motion: reduce) {
        body :is(.readerTopBar, .readerCatalog) { transition: none; }
      }
      body .readerContent {
        margin-inline: 0 !important;
      }
      .readerContent .app_content {
        max-width: var(--wp-page) !important;
        margin-inline: auto !important;
      }
      body .readerControls { opacity: .65 !important; transition: opacity .15s; }
      .readerControls:is(:hover, :focus-within, :has(.reader-font-control-panel-mask.wr_mask_Show)) { opacity: 1 !important; }
      .readerMemberCardTipsNew {
        right: auto !important;
        max-width: 100% !important;
        margin-left: 0 !important;
        padding-inline: 24px !important;
        box-sizing: border-box !important;
        left: 50% !important;
        width: min(var(--wp-page), 100%) !important;
      }
    }
    /* The native reader reduces its horizontal inset to 72px on medium screens. */
    @media (1000px <= width < 1300px) {
      :root { --wp-page: 846px; }
    }
    @media (min-width: 1000px) {
      :root {
        --wp-label: #343532;
        --wp-muted: #757671;
        --wp-mark: #e3e4e0;
        --wp-inset: 18px;
      }
      html:has(body.wr_page_reader:not(.wr_whiteTheme)) {
        --wp-label: #dededb;
        --wp-muted: #979995;
        --wp-mark: #404143;
      }
      body :is(.readerTopBar, .readerCatalog) {
        position: fixed !important;
        left: 0 !important;
        right: auto !important;
        margin: 0 !important;
        background: var(--wp-bg) !important;
        border: 0 !important;
        box-shadow: none !important;
      }
      /* Separate the drawer only when it overlaps the reading column. */
      @media (width < 1240px) {
        body :is(.readerTopBar, .readerCatalog) { border-right: 1px solid var(--wp-border) !important; }
      }
      .readerTopBar { transform: none !important; padding: 0 !important; top: 0 !important; height: 52px !important; z-index: 101 !important; }
      .readerTopBar_inner {
        box-sizing: border-box !important;
        width: 100% !important;
        height: 52px !important;
        padding: 0 var(--wp-inset) !important;
      }
      .readerTopBar_right {
        float: none !important;
        display: flex !important;
        align-items: center;
        width: 100% !important;
        gap: 16px !important;
      }
      .readerTopBar_right > * { margin-inline: 0 !important; }
      .readerTopBar_right > :last-child { margin-left: auto !important; }
      .readerTopBar_link_sep, .readerTopBar_left,
      .readerCatalog_actions, .readerCatalog_bookInfo_cover,
      .readerCatalog_bookInfo_author, .readerCatalog_bookInfo_title_arrow,
      .readerControls_item.isNormalReader, .readerControls .wr_tooltip_container:has(.isNormalReader) {
        display: none !important;
      }
      .readerControls { position: fixed !important; left: auto !important; right: 16px !important; margin: 0 !important; }
      /* A transformed toolbar would make fixed popovers relative to the toolbar. */
      .wr_horizontalReader .readerControls {
        transform: none !important;
        top: auto !important;
        bottom: 48px !important;
      }
      .readerNotePanel, .readerControls .font-panel-content {
        position: fixed !important;
        inset: 24px 80px auto auto !important;
        margin: 0 !important;
        width: 440px !important;
        max-height: calc(100dvh - 48px) !important;
        box-sizing: border-box;
        border-radius: 16px;
      }
      .readerNotePanel { bottom: 24px !important; }
      .readerControls .font-panel-content-arrow { display: none !important; }
      .readerCatalog {
        display: flex !important;
        flex-direction: column !important;
        top: 52px !important;
        height: calc(100vh - 52px) !important;
        z-index: 100 !important;
        overscroll-behavior: contain;
      }
      .readerCatalog .readerCatalog_bookInfo {
        order: -1;
        flex: none;
        display: block !important;
        margin: 8px var(--wp-inset) 14px !important;
        padding: 0 !important;
        height: auto !important;
      }
      .readerCatalog_bookInfo_right, .readerCatalog_bookInfo_title {
        width: auto !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      .readerCatalog_bookInfo_title, .readerCatalog_bookInfo_title_txt {
        display: block !important;
        font: 600 16px/1.45 system-ui, sans-serif !important;
        color: var(--wp-label) !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }
      .readerCatalog .readerCatalog_searchBar {
        flex: none;
        width: auto !important;
        padding: 0 !important;
        margin: 0 var(--wp-inset) 14px !important;
        background: transparent !important;
      }
      .readerCatalog .readerCatalog_searchBar_inner {
        box-sizing: border-box !important;
        flex: 1;
        width: 100% !important;
        height: 34px !important;
        padding-inline: 9px !important;
        margin: 0 !important;
        border: 1px solid transparent !important;
        background: color-mix(in srgb, var(--wp-muted) 7%, var(--wp-bg)) !important;
        border-radius: 7px !important;
      }
      .readerCatalog_searchBar_inner:focus-within { border-color: var(--wp-muted) !important; }
      .readerCatalog_searchBar_inner input { min-width: 0; flex: 1; font-size: 13px !important; }
      body .readerCatalog .readerCatalog_list_scroll_area {
        flex: 1 1 0 !important;
        min-height: 0 !important;
        height: auto !important;
        width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow-y: auto !important;
        overscroll-behavior: contain;
        scrollbar-width: none !important;
      }
      /* WeRead also draws a separate Perfect Scrollbar rail. */
      .readerCatalog .readerCatalog_list_scroll_area > .ps__rail-y {
        display: none !important;
      }
      .readerCatalog_list {
        box-sizing: border-box !important;
        width: 100% !important;
        height: auto !important;
        overflow: visible !important;
        padding: 0 8px 28px !important;
        margin: 0 !important;
      }
      .readerCatalog .readerCatalog_list_item {
        box-sizing: border-box !important;
        width: 100% !important;
        border: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        background: transparent !important;
      }
      .readerCatalog_list_item_inner {
        --row-color: var(--wp-muted);
        --row-size: clamp(13px, 0.95vw, 14px);
        --row-mark: var(--wp-mark);
        --row-weight: 400;
      }
      body .readerCatalog .readerCatalog_list_item .readerCatalog_list_item_inner {
        box-sizing: border-box !important;
        width: 100% !important;
        min-height: 0 !important;
        height: auto !important;
        margin: 0 !important;
        position: relative !important;
        padding: 6px 10px 6px 30px !important;
        border: 0 !important;
        border-radius: 7px !important;
        background: transparent !important;
      }
      .readerCatalog_list_item::after, .readerCatalog_list_item_inner::after { display: none !important; }
      .readerCatalog .readerCatalog_list_item_inner::before {
        content: "" !important;
        display: block !important;
        position: absolute !important;
        inset: calc(6px + var(--row-size) * .75 - 2px) auto auto 10px !important;
        width: 12px !important;
        height: 4px !important;
        border-radius: 2px !important;
        background: var(--row-mark) !important;
        pointer-events: none;
      }
      .readerCatalog_list_item_info, .readerCatalog_list_item_title {
        min-width: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
      }
      .readerCatalog .readerCatalog_list_item :is(.readerCatalog_list_item_title, .readerCatalog_list_item_title_text) {
        font-size: var(--row-size) !important;
        font-weight: var(--row-weight) !important;
        line-height: 1.5 !important;
        color: var(--row-color) !important;
        display: block !important;
        white-space: normal !important;
        overflow: visible !important;
        overflow-wrap: anywhere;
        -webkit-line-clamp: unset !important;
      }
      /* Only treat parents as headings in books with nested chapters. */
      body .readerCatalog .readerCatalog_list_item:has(+ li .readerCatalog_list_item_level_2) .readerCatalog_list_item_level_1 {
        --row-size: 12px;
        --row-weight: 500;
        margin-top: 12px !important;
        padding-left: 10px !important;
      }
      body .readerCatalog .readerCatalog_list_item:has(+ li .readerCatalog_list_item_level_2) .readerCatalog_list_item_level_1::before {
        display: none !important;
      }
      .readerCatalog .readerCatalog_list_item:is(:hover, :focus-within, .readerCatalog_list_item_selected) .readerCatalog_list_item_inner {
        --row-color: var(--wp-label);
        --row-mark: var(--wp-muted);
      }
      .readerCatalog .readerCatalog_list_item_selected .readerCatalog_list_item_inner {
        --row-weight: 600;
      }
      .readerCatalog_list_item_meta { height: auto !important; margin: 3px 0 0 !important; padding: 0 !important; }
      .readerCatalog_list_item_meta_progress { margin: 0 !important; }
      .readerCatalog_list_item_meta_progress, .readerCatalog_list_item_meta_progress div {
        font-size: 11px !important;
        line-height: 16px !important;
        color: var(--wp-muted) !important;
      }
      .readerCatalog_list_item_meta_progress svg { display: none !important; }
    }
  `;
  (document.head || document.documentElement).appendChild(style);
  const desktop = matchMedia('(min-width: 1000px)');
  // The AI button has no dedicated class. Match its tooltip, not its position.
  watchRegion('.readerControls', controls => {
    for (const tool of controls.querySelectorAll('.wr_tooltip_container')) {
      const label = tool.querySelector('.wr_tooltip_item')?.textContent.trim();
      tool.classList.toggle('wp-hide-ai', /^ai\s*(问书|总结)/i.test(label));
    }
  });
  // WeRead keeps the catalog mounted. Opening its modal locks body scrolling.
  const toggle = '.readerControls button:is(.catalog, [title="目录"], [aria-label="目录"])';
  const drawer = 'data-wp-drawer';
  const root = document.documentElement;
  // Keep the choice through chapter navigations in this tab.
  const storageKey = 'weread-plain:catalog-open';
  try {
    if (sessionStorage.getItem(storageKey) === '1') root.setAttribute(drawer, '');
  } catch { /* Storage may be disabled. */ }

  document.addEventListener('click', (event) => {
    if (!desktop.matches || !event.target.closest?.(toggle)) return;
    if (document.querySelector('.readerCatalog')?.style.display !== 'none') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const open = root.toggleAttribute(drawer);
    try {
      sessionStorage.setItem(storageKey, open ? '1' : '0');
    } catch { /* Keep the in-page toggle working. */ }
    watchCatalog();
  }, true);

  // Leave the site's controls in place so its own shelf and login handlers still run.
  const shelfAction = '.readerTopBar_addToShelf';
  let source;
  function syncShelf() {
    const link = desktop.matches && [...document.querySelectorAll('.readerTopBar_right > a')]
      .find(a => a.textContent.trim() === '我的书架' || a.getAttribute('href') === '/web/shelf');
    const target = link ? link.parentElement : catalog?.querySelector('.readerCatalog_bookInfo');
    const action = document.querySelector(shelfAction);
    const current = document.querySelector('button.wp-shelf');
    if (action === source && current && current.parentElement === target &&
        (!link || link.nextElementSibling === current)) return;
    current?.remove();
    source = action;
    if (!action || !target) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'wp-shelf';
    const shelved = action.matches('a');
    button.textContent = shelved ? '已在书架' : '加到书架';
    button.title = shelved ? '已在书架，查看书架' : button.textContent;
    button.setAttribute('aria-label', button.title);
    button.addEventListener('click', event => {
      event.stopPropagation();
      document.querySelector(shelfAction)?.click();
    });
    if (link) link.after(button);
    else target.append(button);
  }

  let catalog, last, frame, shelfDirty;
  const sync = () => {
    frame = 0;
    if (shelfDirty) {
      shelfDirty = false;
      syncShelf();
    }
    if (!desktop.matches) return;
    const selected = catalog?.querySelector('.readerCatalog_list_item_selected');
    if (!selected || selected === last) return;
    const box = selected.closest('.readerCatalog_list_scroll_area');
    if (!box || !box.clientHeight) return;
    last = selected;
    const a = selected.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (a.top < b.top + 8 || a.bottom > b.bottom - 8) {
      box.scrollTop += a.top - b.top - (b.height - a.height) / 2;
    }
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(sync);
  };
  let stopCatalog, stopBar;
  function watchCatalog() {
    stopCatalog?.();
    stopBar?.();
    cancelAnimationFrame(frame);
    frame = 0;
    last = catalog = source = null;
    if (!document.body || (desktop.matches && !root.hasAttribute(drawer))) return;
    stopBar = watchRegion('.readerTopBar', () => {
      shelfDirty = true;
      schedule();
    });
    const options = desktop.matches ? { attributeFilter: ['class'] } : {};
    stopCatalog = watchRegion('.readerCatalog', (element, records) => {
      catalog = element;
      if (!records) last = null;
      // Highlight changes need chapter tracking, but not a shelf lookup.
      if (!records || records.some(record => record.type === 'childList')) shelfDirty = true;
      schedule();
    }, options);
  }
  desktop.addEventListener('change', watchCatalog);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', watchCatalog, { once: true });
  } else {
    watchCatalog();
  }
})();
