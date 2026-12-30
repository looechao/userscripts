// ==UserScript==
// @name         WeRead Plain
// @namespace    local.weread.plain
// @version      1.23
// @updateURL   https://raw.githubusercontent.com/looechao/userscripts/main/weread/weread-plain.user.js
// @downloadURL https://raw.githubusercontent.com/looechao/userscripts/main/weread/weread-plain.user.js
// @match        https://weread.qq.com/web/reader/*
// @grant        none
// @run-at       document-start
// ==/UserScript==
(() => {
  'use strict';
  const style = document.createElement('style');
  style.textContent = `
    :root { --wp-bg: #fff; --wp-text: #111; --wp-border: #ddd; --wp-selected: #f1f2f2; --wp-arrow: #858c96; --wp-arrow-hover: #212832; }
    html:has(body.wr_page_reader:not(.wr_whiteTheme)) { --wp-bg: #1c1c1d; --wp-text: #b2b4b8; --wp-border: #363638; --wp-selected: #343436; --wp-arrow: #a7a9ad; --wp-arrow-hover: #eef0f4; }
    html, body, .app, .readerContent, .readerContent .app_content, .wr_horizontalReader .readerChapterContent { background: var(--wp-bg) !important; background-image: none !important; box-shadow: none !important; }
    .readerContent .app_content { border: 0 !important; border-radius: 0 !important; }
    .readerChapterContent, .readerChapterContent p { color: var(--wp-text) !important; }
    .readerTopBar, .readerControls { opacity: 1 !important; }
    @media (min-width: 1000px) {
      :root {
        --wp-catalog: clamp(240px, 17vw, 270px);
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
      .readerControls:is(:hover, :focus-within) { opacity: 1 !important; }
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
      .readerTopBar { position: fixed !important; top: 0 !important; left: 0 !important; height: 52px !important; margin: 0 !important; background: var(--wp-bg) !important; z-index: 101 !important; border-right: 1px solid var(--wp-border); }
      .readerTopBar_inner { width: auto !important; height: 52px !important; padding: 0 20px !important; }
      .readerTopBar_left { display: none !important; }
      .readerTopBar_right { float: none !important; display: flex !important; align-items: center; gap: 12px; }
      .readerCatalog { display: flex !important; flex-direction: column !important; position: fixed !important; top: 52px !important; left: 0 !important; right: auto !important; margin: 0 !important; height: calc(100vh - 52px) !important; background: var(--wp-bg) !important; border-right: 1px solid var(--wp-border) !important; box-shadow: none !important; z-index: 100 !important; overscroll-behavior: contain; }
      .readerCatalog_bookInfo_title, .readerCatalog_bookInfo_title_txt, .readerCatalog_list_item_title, .readerCatalog_list_item_title_text { white-space: normal !important; overflow: visible !important; text-overflow: clip !important; display: block !important; -webkit-line-clamp: unset !important; }
      .readerCatalog_list_scroll_area { flex: 1 1 0 !important; min-height: 0 !important; height: auto !important; overflow-y: auto !important; overscroll-behavior: contain !important; }
      .readerCatalog_list { height: auto !important; overflow: visible !important; padding: 0 16px 24px !important; }
      .readerControls { position: fixed !important; left: auto !important; right: 16px !important; margin: 0 !important; }
      .readerCatalog_bookInfo { margin: 8px 24px 16px !important; padding: 0 !important; }
      .readerCatalog_bookInfo_cover { display: none !important; }
      .readerCatalog_bookInfo_right { margin: 0 !important; width: auto !important; }
      .readerCatalog_bookInfo_title { font-size: 16px !important; line-height: 1.45 !important; }
      .readerCatalog_bookInfo_author { margin-top: 6px !important; }
      .readerCatalog_list_item { border: 0 !important; }
      .readerCatalog_list_item_inner { min-height: 0 !important; height: auto !important; padding: 9px 10px !important; line-height: 1.4 !important; border: 0 !important; }
      .readerCatalog_list_item_selected { background: var(--wp-selected) !important; }
    }
  `;
  (document.head || document.documentElement).appendChild(style);
  const desktop = matchMedia('(min-width: 1000px)');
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
    if (open) {
      last = null;
      sync();
    }
  }, true);
  let last = null;
  const sync = () => {
    if (!desktop.matches) return;
    const selected = document.querySelector('.readerCatalog_list_item_selected');
    if (!selected || selected === last) return;
    last = selected;
    const box = selected.closest('.readerCatalog_list_scroll_area');
    if (!box) return;
    const a = selected.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (a.top < b.top) box.scrollTop -= b.top - a.top;
    else if (a.bottom > b.bottom) box.scrollTop += a.bottom - b.bottom;
  };
  window.addEventListener('load', () => {
    desktop.addEventListener('change', () => {
      last = null;
      sync();
    });
    setTimeout(sync, 1500);
    new MutationObserver(sync).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  }, { once: true });
})();

(() => {
  const s = document.createElement('style');
  s.textContent = `
    @media (min-width: 1000px) {
      .readerControls_item.isNormalReader { display: none !important; }
      .readerCatalog_searchBar { margin: 12px 20px 8px !important; }
      .readerCatalog_bookInfo { margin: 8px 20px 12px !important; }
      .readerCatalog_list { padding: 0 12px 20px !important; }
      .readerCatalog_list_item_inner { padding: 6px 10px !important; }
      .readerCatalog_list_item_info, .readerCatalog_list_item_title { border: 0 !important; }
      .readerCatalog_list_item_selected { border-radius: 4px; }
    }
  `;
  (document.head || document.documentElement).appendChild(s);
})();

(() => {
  const s = document.createElement('style');
  s.textContent = `
    @media (min-width: 1000px) {
      .readerCatalog_bookInfo { margin: 4px 20px 10px !important; }
      .readerCatalog_bookInfo_right { display: flex !important; align-items: baseline !important; gap: 8px !important; min-width: 0 !important; }
      .readerCatalog_bookInfo_title { flex: 1 1 auto !important; min-width: 0 !important; margin: 0 !important; font-size: 14px !important; line-height: 1.4 !important; overflow: hidden !important; }
      .readerCatalog_bookInfo_title_txt { display: block !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
      .readerCatalog_bookInfo_author { flex: 0 0 auto !important; max-width: 38% !important; margin: 0 !important; font-size: 12px !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
      .readerCatalog_searchBar { margin-bottom: 4px !important; }
    }
  `;
  (document.head || document.documentElement).appendChild(s);
})();
(() => { const s = document.createElement('style'); s.textContent = '@media (min-width:1000px){.readerCatalog_bookInfo_right{flex-direction:row !important;}}'; (document.head || document.documentElement).appendChild(s); })();
(() => { const s = document.createElement('style'); s.textContent = '@media (min-width:1000px){.readerCatalog_bookInfo_author{display:none !important}.readerCatalog_bookInfo_title{font-size:13px !important}}'; (document.head || document.documentElement).appendChild(s); })();

// Keep the catalog compact and remove the empty double-column control wrapper.
(() => {
  const style = document.createElement('style');
  style.textContent = `
    @media (min-width: 1000px) {
      .readerCatalog_bookInfo,
      .readerCatalog_actions,
      .readerControls .wr_tooltip_container:has(.isNormalReader) {
        display: none !important;
      }
    }
  `;
  (document.head || document.documentElement).appendChild(style);
})();

// Compact the catalog typography and navigation.
(() => { const s = document.createElement("style"); s.textContent = `@media (min-width: 1200px) { .readerCatalog_list_item_inner, .readerCatalog_list_item_title, .readerCatalog_list_item_title_text { font-size: 13px !important; line-height: 1.45 !important; } .readerTopBar_inner { padding: 0 8px !important; } .readerTopBar_right { gap: 4px !important; } .readerTopBar_right > * { margin-left: 0 !important; margin-right: 0 !important; } .readerTopBar_right a { font-size: 12px !important; } }`; (document.head || document.documentElement).appendChild(s); })();

// Use the available sidebar width for chapter titles.
(() => { const s = document.createElement("style"); s.textContent = `@media (min-width: 1200px) { .readerCatalog_list_scroll_area { width: 100% !important; margin: 0 !important; padding: 0 !important; } .readerCatalog_list { box-sizing: border-box !important; width: 100% !important; margin: 0 !important; padding: 0 12px 20px !important; } .readerCatalog_list_item { width: 100% !important; margin: 0 !important; padding: 0 !important; } .readerCatalog_list_item_inner { box-sizing: border-box !important; width: 100% !important; margin: 0 !important; padding: 6px 8px !important; } .readerCatalog_list_item_info, .readerCatalog_list_item_title { margin: 0 !important; padding: 0 !important; } .readerCatalog_searchBar { margin: 12px 16px 10px !important; } }`; (document.head || document.documentElement).appendChild(s); })();

// Align search and account navigation with the catalog.
(() => { const s = document.createElement("style"); s.textContent = `@media (min-width: 1200px) { .readerTopBar_inner { box-sizing: border-box !important; padding: 0 12px !important; } .readerTopBar_right { width: 100% !important; justify-content: space-between !important; } .readerCatalog_searchBar { box-sizing: border-box !important; align-self: stretch !important; width: auto !important; max-width: none !important; margin: 12px 12px 10px !important; } .readerCatalog_searchBar input { box-sizing: border-box !important; width: 100% !important; } }`; (document.head || document.documentElement).appendChild(s); })();

(() => { const s = document.createElement("style"); s.textContent = `@media (min-width: 1200px) { .readerCatalog_searchBar :is(div, label):has(input) { box-sizing: border-box !important; width: 100% !important; max-width: none !important; } }`; (document.head || document.documentElement).appendChild(s); })();

// Widen the catalog search field.
(() => { const s = document.createElement("style"); s.textContent = `@media (min-width: 1200px) { .readerCatalog :is(div, label):has(> input[placeholder="搜索"]) { box-sizing: border-box !important; width: calc(100% - 24px) !important; max-width: none !important; margin-left: auto !important; margin-right: auto !important; } .readerCatalog input[placeholder="搜索"] { box-sizing: border-box !important; width: 100% !important; max-width: none !important; } }`; (document.head || document.documentElement).appendChild(s); })();

// Remove the site's fixed search-area padding.
(() => { const s = document.createElement("style"); s.textContent = `@media (min-width: 1200px) { .readerCatalog .readerCatalog_searchBar { padding: 0 !important; } .readerCatalog .readerCatalog_searchBar .readerCatalog_searchBar_inner { flex: 1 1 0 !important; min-width: 0 !important; width: auto !important; margin: 0 !important; } .readerCatalog .readerCatalog_searchBar_inner input { flex: 1 1 0 !important; min-width: 0 !important; width: auto !important; } }`; (document.head || document.documentElement).appendChild(s); })();
