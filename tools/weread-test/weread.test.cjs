const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { chromium } = require('playwright-core');

let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

const bar = '<div class="readerTopBar"><button class="readerTopBar_addToShelf">+</button><div class="readerTopBar_right"><a href="/web/shelf">我的书架</a><span>头像</span></div></div>';
const tools = '<div class="readerControls"><button class="catalog">目录</button><div class="wr_tooltip_container"><span class="wr_tooltip_item">AI 问书</span></div></div>';
const reader = `<body class="wr_page_reader wr_whiteTheme">
  <style>.readerControls{bottom:48px}</style><main style="height:5000px"></main>${bar}${tools}
  <aside class="readerCatalog" style="display:none">
    <div class="readerCatalog_bookInfo"></div>
    <div class="readerCatalog_list_scroll_area"><ul class="readerCatalog_list">
      ${Array.from({length: 1000}, (_, i) => `<li style="height:32px">第${i}章</li>`).join('')}
    </ul></div>
  </aside></body>`;
const nav = `<div class="navBar"><div class="navBar_inner">
  <a href="/"><h1 class="navBar_logo">首页</h1></a>
  <input class="navBar_input" placeholder="搜索">
  <button class="navBar_link_Upload">传书到手机</button>
  <div class="menu_container"></div></div></div>`;

async function load(t, body = reader, path = 'reader/sample') {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(async () => { await page.close(); assert.deepEqual(errors, []); });
  page.setDefaultTimeout(3000);
  await page.route('**/*', route => route.request().isNavigationRequest()
    ? route.fulfill({ contentType: 'text/html; charset=utf-8', body: '<!doctype html>' + body })
    : route.abort());
  await page.addInitScript({ path: resolve(__dirname, '../../weread/weread-plain.user.js') });
  await page.goto('https://fixture.test/web/' + path);
  return page;
}

test('catalog stress: scrolling, rapid changes and unrelated content updates', async t => {
  const page = await load(t);
  const result = await page.evaluate(async () => {
    const button = document.querySelector('.catalog');
    const rows = document.querySelectorAll('li');
    const box = document.querySelector('.readerCatalog_list_scroll_area');
    const tick = () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    scrollTo(0, 500);
    for (let i = 0; i < 201; i++) button.click();
    await tick();
    let scans = 0;
    const query = document.querySelector.bind(document);
    document.querySelector = selector => {
      if (selector === '.readerTopBar_addToShelf') scans++;
      return query(selector);
    };
    let prev = rows[0], visible = 0;
    for (let i = 1; i <= 40; i++) {
      prev.classList.remove('readerCatalog_list_item_selected');
      prev = rows[(i * 173) % rows.length];
      prev.classList.add('readerCatalog_list_item_selected');
      await tick();
      const r = prev.getBoundingClientRect(), b = box.getBoundingClientRect();
      if (r.top >= b.top && r.bottom <= b.bottom) visible++;
    }
    box.scrollTop = 600;
    const main = query('main');
    for (let i = 0; i < 5000; i++) main.textContent = String(i);
    await tick();
    return { visible, scans, scroll: scrollY, catalogScroll: box.scrollTop };
  });
  assert.deepEqual(result, { visible: 40, scans: 0, scroll: 500, catalogScroll: 600 });
});

test('reopening the same detached catalog restores the active chapter', async t => {
  const page = await load(t);
  await page.locator('.catalog').click();
  const visible = await page.evaluate(async () => {
    const catalog = document.querySelector('.readerCatalog');
    const row = catalog.querySelector('li:last-child');
    const box = row.closest('.readerCatalog_list_scroll_area');
    const tick = () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    row.classList.add('readerCatalog_list_item_selected');
    await tick();
    box.scrollTop = 0;
    catalog.remove();
    await tick();
    document.body.append(catalog);
    await tick();
    return row.getBoundingClientRect().bottom <= box.getBoundingClientRect().bottom;
  });
  assert.equal(visible, true);
});

test('reader replaces its toolbar and book controls without a reload', async t => {
  const page = await load(t);
  await page.locator('.catalog').click();
  await page.locator('.wp-shelf').waitFor();
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  await page.locator('.readerTopBar').evaluate(el => el.remove());
  await page.evaluate(html => document.body.insertAdjacentHTML('afterbegin', html), bar);
  await page.getByRole('button', {name: '加到书架'}).waitFor();
  await page.locator('.readerTopBar_addToShelf').evaluate(el => {
    el.onclick = () => { el.outerHTML = '<a class="readerTopBar_addToShelf">已收藏</a>'; };
  });
  await page.locator('.wp-shelf').click();
  await page.getByRole('button', {name: '已在书架，查看书架'}).waitFor();
  for (const width of [390, 1440, 720, 1000]) {
    await page.setViewportSize({ width, height: 800 });
    const parent = width < 1000 ? '.readerCatalog_bookInfo' : '.readerTopBar_right';
    await page.locator(parent + ' > .wp-shelf').waitFor({ state: 'attached' });
    assert.equal(await page.locator('.wp-shelf').count(), 1);
  }
});

test('AI stays hidden after replacing the toolbar', async t => {
  const page = await load(t);
  const ai = page.locator('.wr_tooltip_container');
  assert.equal(await ai.isVisible(), false);
  await page.locator('.readerControls').evaluate((el, html) => { el.outerHTML = html; }, tools);
  assert.equal(await ai.isVisible(), false);
  assert.equal(await page.locator('.catalog').isVisible(), true);
});

test('shelf: repeated search and avatar menu after navigation replacement', async t => {
  const page = await load(t, `<body class="wr_page_shelf wr_whiteTheme">${nav}
    <div class="shelf_container"><div class="shelf_header"><div class="shelf_title">测试</div>
    <span class="shelf_accountDetail">会员</span></div></div></body>`, 'shelf');
  for (const width of [1440, 390, 960]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => {
      window.hits = 0;
      document.querySelector('.navBar_input').onfocus = () => window.hits++;
    });
    const button = page.locator('.wp-search');
    await button.click();
    await button.press('Enter');
    assert.equal(await page.evaluate(() => window.hits), 2);
    assert.equal(await page.locator('.navBar_link_Upload').textContent(), '传书');
    await page.locator('.menu_container').evaluate(el => { el.innerHTML = '<ul class="menu_option_list"></ul>'; });
    assert.equal(await page.locator('.wp-account').textContent(), '测试会员');
    await page.locator('.navBar').evaluate((el, html) => { el.outerHTML = html; }, nav);
  }
});
