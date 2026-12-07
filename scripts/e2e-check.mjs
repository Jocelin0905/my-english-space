/**
 * 核心链路自动验收脚本（Puppeteer 驱动真实 Chromium）
 *
 * 用法：
 *   1. 另开一个终端跑 `npm run dev`
 *   2. `npm run e2e`
 *
 * 验收的正是 PRD 里最关键的这条链路：
 *   添加一句新英语 → 自动拆分单词 → 点词查看翻译 → 标记单词
 *   → 在别的场景自动高亮 → 进入复习 → 刷新后数据仍在
 */
import puppeteer from 'puppeteer-core';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const BASE = process.env.E2E_BASE ?? 'http://127.0.0.1:5178';
const SHOT_DIR = path.resolve('.shots');

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Users/admin/.agent-browser/browsers/chrome-158.0.8127.107/chrome.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);

const executablePath = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!executablePath) {
  console.error('找不到 Chromium，请设置 CHROME_PATH 环境变量指向 chrome.exe');
  process.exit(1);
}
if (!existsSync(SHOT_DIR)) mkdirSync(SHOT_DIR, { recursive: true });

const results = [];
const errors = [];

function record(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`);
}

function assert(name, condition, detail = '') {
  record(name, !!condition, detail);
  if (!condition) throw new Error(`断言失败: ${name} ${detail}`);
}

async function clickByText(page, selector, text) {
  const ok = await page.evaluate(
    (sel, t) => {
      const el = [...document.querySelectorAll(sel)].find((e) =>
        (e.textContent ?? '').trim().includes(t),
      );
      if (!el) return false;
      el.click();
      return true;
    },
    selector,
    text,
  );
  if (!ok) throw new Error(`未找到可点击元素 ${selector} 包含「${text}」`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath,
    defaultViewport: { width: 1280, height: 900 },
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });

  const shot = async (name) => {
    await sleep(350);
    await page.screenshot({ path: path.join(SHOT_DIR, `${name}.png`), fullPage: true });
  };

  try {
    // 1. 首页
    await page.goto(BASE, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.hero__title', { timeout: 10000 });
    assert('首页渲染完成', true);
    await shot('01-home');

    // 2. 场景详情
    await page.goto(`${BASE}/scenarios/teacher/t-greeting`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.sentence');
    const sentenceCount = await page.$$eval('.sentence', (els) => els.length);
    assert('教师场景句子上屏', sentenceCount >= 10, `${sentenceCount} 条`);
    const tokCount = await page.$$eval('.tok', (els) => els.length);
    assert('英文句子逐词可点', tokCount > 30, `${tokCount} 个可点击单词`);
    await shot('02-scene');

    // 3. 点词 → 单词弹窗
    await clickByText(page, '.tok', 'again');
    await page.waitForSelector('.word-sheet', { timeout: 5000 });
    const sheetWord = await page.$eval('.word-sheet__word', (el) => el.textContent?.trim());
    assert('点击单词弹出详情', sheetWord === 'again', `单词=${sheetWord}`);
    const meaning = await page.$eval('.word-sheet__meaning p', (el) => el.textContent ?? '');
    assert('单词详情带中文释义', meaning.length > 0, meaning.slice(0, 20));
    await shot('03-word-sheet');

    // 4. 加入词汇库
    await clickByText(page, '.word-sheet button', '加入个人词汇库');
    await sleep(400);
    const markedChip = await page.$('.word-sheet__meta .chip--marked');
    assert('单词已加入个人词汇库', !!markedChip);
    await shot('04-word-marked');
    await page.keyboard.press('Escape');
    await sleep(300);

    // 5. 跨场景高亮：again 也出现在技术问题场景
    await page.goto(`${BASE}/scenarios/teacher/t-technical`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.sentence');
    const markedCount = await page.$$eval('.tok--marked', (els) => els.length);
    assert('跨场景自动高亮已标记单词', markedCount > 0, `${markedCount} 处高亮`);
    await shot('05-cross-scene-highlight');

    // 6. 添加句子
    await page.goto(`${BASE}/sentences/add?scene=t-teaching`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.textarea');
    await page.type('.textarea', 'Could you say that one more time?');
    const textareas = await page.$$('.textarea');
    await textareas[1].type('你能再说一遍吗？');
    const previewOk = await page.$('.preview-card');
    assert('添加页有逐词预览', !!previewOk);
    await shot('06-add-sentence');
    await clickByText(page, '.form-actions button', '保存句子');
    await page.waitForFunction(() => location.pathname.startsWith('/sentences/'), { timeout: 5000 });
    const detailText = await page.$eval('.sentence__en', (el) => el.textContent ?? '');
    assert('新句子保存并进入详情', detailText.includes('one more time'), detailText.slice(0, 30));
    await shot('07-sentence-detail');

    // 7. 词汇库
    await page.goto(`${BASE}/vocabulary`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.word-row');
    const wordRows = await page.$$eval('.word-row', (els) => els.length);
    assert('词汇库列出已标记单词', wordRows >= 1, `${wordRows} 个`);

    // 8. 复习
    await page.goto(`${BASE}/review`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.review-mode');
    await clickByText(page, '.review-mode', '今日复习');
    await page.waitForSelector('.review-card', { timeout: 5000 });
    await clickByText(page, '.review-card button', '显示答案');
    await sleep(300);
    const answerWord = await page.$eval('.review-answer__word strong', (el) => el.textContent ?? '');
    assert('复习卡片能显示答案', answerWord.length > 0, `答案=${answerWord}`);
    await shot('08-review');
    await clickByText(page, '.review-actions button', '记住了');
    await sleep(400);

    // 10. 导入 / 导出：构造一份备份文件，走真实的文件上传 + 合并导入
    const backupPath = path.join(SHOT_DIR, 'test-backup.json');
    writeFileSync(
      backupPath,
      JSON.stringify({
        app: 'my-english-space',
        schema: 1,
        exportedAt: new Date().toISOString(),
        data: {
          words: {
            patient: {
              id: 'patient',
              lemma: 'patient',
              display: 'patient',
              ipa: 'ˈpeɪʃnt',
              pos: 'adj.',
              baseZh: '有耐心的',
              state: 'marked',
              favorite: false,
              sceneIds: ['t-teaching'],
              createdAt: Date.now(),
              updatedAt: Date.now(),
              reviewCount: 0,
              correctStreak: 0,
            },
          },
          userSentences: [],
          userScenes: [],
        },
      }),
      'utf8',
    );
    await page.goto(`${BASE}/settings`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.setting-row');
    const fileInput = await page.$('input[type=file]');
    assert('设置页有导入入口', !!fileInput);
    await fileInput.uploadFile(backupPath);
    await page.waitForSelector('.import-option', { timeout: 5000 });
    const importTitle = await page.$eval('.sheet__title', (el) => el.textContent ?? '');
    assert('导入前校验并询问导入方式', importTitle.includes('导入'), importTitle);
    await clickByText(page, '.import-option', '合并导入');
    await sleep(600);
    await page.goto(`${BASE}/vocabulary`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.word-row');
    const wordsAfterImport = await page.$$eval('.word-row', (els) => els.length);
    assert('合并导入生效', wordsAfterImport >= 2, `${wordsAfterImport} 个单词`);
    await page.screenshot({ path: path.join(SHOT_DIR, '09b-after-import.png'), fullPage: true });

    // 11. 刷新后数据仍在（IndexedDB 持久化）
    await page.reload({ waitUntil: 'networkidle2' });
    await page.waitForSelector('.word-row');
    const wordsAfterReload = await page.$$eval('.word-row', (els) => els.length);
    assert('刷新页面后数据不丢失', wordsAfterReload >= 2, `${wordsAfterReload} 个单词`);
    await shot('09-vocabulary');

    // 12. 进度页真实统计
    await page.goto(`${BASE}/progress`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.stat-strip');
    const statsText = await page.$eval('.stat-strip', (el) => el.textContent ?? '');
    assert('进度页展示真实统计', statsText.includes('复习'), statsText.replace(/\s+/g, ' ').slice(0, 40));
    await shot('10-progress');

    // 11. 移动端布局
    const mobile = await browser.newPage();
    await mobile.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await mobile.goto(BASE, { waitUntil: 'networkidle2' });
    await mobile.waitForSelector('.hero__title');
    const bottomNavVisible = await mobile.$eval('.bottom-nav', (el) => {
      const rect = el.getBoundingClientRect();
      return rect.height > 0 && getComputedStyle(el).display !== 'none';
    });
    assert('移动端显示底部导航', bottomNavVisible);
    const overflow = await mobile.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    assert('移动端无横向溢出', overflow <= 1, `溢出 ${overflow}px`);
    await sleep(300);
    await mobile.screenshot({ path: path.join(SHOT_DIR, '11-mobile-home.png'), fullPage: true });
    await mobile.goto(`${BASE}/scenarios/teacher/t-greeting`, { waitUntil: 'networkidle2' });
    await mobile.waitForSelector('.sentence');
    await sleep(300);
    await mobile.screenshot({ path: path.join(SHOT_DIR, '12-mobile-scene.png'), fullPage: true });
    record('移动端截图完成', true);
  } catch (err) {
    record('流程中断', false, err.message);
  } finally {
    await browser.close();
  }

  const failed = results.filter((r) => !r.ok);
  console.log('\n──────────── 验收结果 ────────────');
  console.log(`通过 ${results.length - failed.length} / ${results.length}`);
  if (errors.length) {
    console.log('\n控制台错误:');
    [...new Set(errors)].slice(0, 10).forEach((e) => console.log(' -', e));
  } else {
    console.log('控制台无报错');
  }
  process.exit(failed.length ? 1 : 0);
}

void main();
