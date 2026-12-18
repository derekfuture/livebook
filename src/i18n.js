/**
 * Lightweight bilingual layer for Livebook.
 *
 * Chinese remains the source language. English translations are applied to
 * interface text at runtime so the original content can always be restored.
 * Lesson-specific copy is being migrated in dedicated batches; untranslated
 * lesson text is intentionally left intact rather than machine-garbled.
 */
const STORAGE_KEY = 'livebook.language';
const translations = {
  '活页课本': 'Livebook',
  '数学': 'Mathematics',
  '地理': 'Geography',
  '物理': 'Physics',
  '化学': 'Chemistry',
  '英语': 'English',
  '语文': 'Chinese Language',
  '历史': 'History',
  '音乐': 'Music',
  '美术': 'Art',
  '‹ 全部科目': '‹ All subjects',
  '纸上得来，不再浅': 'Go beyond what is written on the page',
  '活页总览': 'Lesson overview',
  '继续上次': 'Pick up where you left off',
  '接着学': 'Continue learning',
  '从这里开始': 'Start here',
  '打开个人微信好友二维码': 'Open personal WeChat QR code',
  '联系我': 'Contact me',
  '联网下载新版': 'Download the latest version',
  '展开山河人间': 'Explore the world of landscapes and people',
  '课本': 'Textbook',
  '翻阅': 'Browse',
  '翻书': 'Turn the page',
  '翻书未能打开': 'The book could not be opened',
  '重试翻书': 'Try opening the book again',
  '点一下 · 进入地理世界': 'Click to enter the geography world',
  '点一下 · 展开课本': 'Click to open the textbook',
  '点一下 · 打开课本': 'Click to open the textbook',
  '活页': 'Lesson',
  '长卷': 'Scroll',
  '山河人间': 'Landscapes and People',
  '学科': 'Subject',
  '山河人间 · 全卷关系': 'Landscapes and People · Overview',
  '查看目录': 'View contents',
  '没有找到。试试换个词。': 'No results found. Try another search term.',
  '科目': 'Subject',
  '册次': 'Volume',
  '初中': 'Middle school',
  '高中': 'High school',
  '已做': 'Completed',
  '合上': 'Close',
  '作者与项目': 'About the author and project',
  '加入交流群的微信二维码': 'QR code to join the discussion group',
  '交流群': 'Discussion group',
  '希望这里聚集的是': 'This community is for people who',
  '愿意主动学习 AI、探索教学新方式，': 'are eager to learn about AI and explore new ways of teaching,',
  '并乐于分享真实实践与思考的朋友。': 'and are happy to share practical experience and ideas.',
  '添加微信时，请简单介绍一下自己。': 'When adding me on WeChat, please briefly introduce yourself.',
  '身份': 'Role',
  '教师': 'Teacher',
  '学段、学科': 'School level and subject',
  '高中物理': 'High-school physics',
  'AI 使用程度': 'AI experience',
  '日常使用': 'Regular user',
  '感兴趣的交流方向': 'Topics of interest',
  'AI 辅助教学、互动课件制作、AI 编程、教学创新等': 'AI-assisted teaching, interactive learning materials, AI programming, teaching innovation, and more',
  '公众号二维码': 'Official account QR code',
  '德里克的 AI 教学实验室 公众号二维码': 'Derek’s AI Teaching Lab official account QR code',
  '分享新活页和 AI 教学实践，一起探索未来教育。': 'Share new lessons and AI teaching practices as we explore the future of education.',
  '微信扫一扫，或在微信里长按识别': 'Scan with WeChat, or press and hold the image in WeChat',
  '德里克的 AI 教学实验室': 'Derek’s AI Teaching Lab',
  '用 AI 做真实的教学实践，一起探索未来教育': 'Putting AI into real teaching practice and exploring the future of education',
  '封面': 'Front cover',
  '封底': 'Back cover',
  '前言·目录': 'Preface · Contents',
  '接着往下翻': 'Continue turning pages',
  '目录': 'Contents',
  '书架': 'Bookshelf',
  '年级': 'Grade',
  '全一册': 'Complete volume',
  '这本书的活页': 'Lessons in this book',
  '放大（滚轮 / 双指捏合）': 'Zoom in (mouse wheel / pinch)',
  '缩小': 'Zoom out',
  '复位视角（双击空白处）': 'Reset view (double-click an empty area)',
  '回到全景': 'Return to overview',
  '加载失败：': 'Loading failed: ',
  '课本原文': 'Textbook passage',
  '放回书里 ↩': 'Return to book ↩',
  '想一想': 'Think',
  '动手看': 'Explore',
  '对照课本': 'Compare with the textbook',
  '预测': 'Predict',
  '实验': 'Experiment',
  '结论': 'Conclusion',
  '不猜了，直接动手 →': 'Skip the prediction and explore →',
  '开始动手 →': 'Start exploring →',
  '先猜一猜再做，印象更深；不想猜也可以直接动手。': 'Making a prediction before exploring can help you remember. You can also skip it and start exploring.',
  '怎么操作（说明）': 'How to use (instructions)',
  '对照课本原文 →': 'Compare with the textbook →',
  '去看结论 →': 'View the conclusion →',
  '已记下': 'Saved',
  '先猜一下（可以不猜）': 'Make a prediction (optional)',
  '动手试': 'Try it',
  '数据': 'Data',
  '观察': 'Observation',
  '🔒 先动手看看': '🔒 Explore first',
  '🔒 做完实验再掀开': '🔒 Complete the experiment to unlock',
  '课本上的结论': 'Textbook conclusion',
  '收起': 'Collapse',
  '动手试一试 →': 'Try it yourself →',
  '可以对照课本原文了。': 'You can now compare your work with the textbook.',
  '实验做完了，可以去看结论。': 'The experiment is complete. You can now view the conclusion.',
  '掀开看结论': 'Reveal the conclusion',
  '点一下纸片': 'Click the card',
  '上次你的预测': 'Your previous prediction',
  '你的预测': 'Your prediction',
  '这次没有先预测。': 'No prediction was made this time.',
  '实验里看到的': 'What you observed',
  '本轮尚未完成比较。': 'The comparison is not complete yet.',
  '比如：拖动仪器时没有反应，或希望增加一个实验……': 'For example: an instrument does not respond when dragged, or you would like another experiment added…',
  '请输入微信号': 'Enter your WeChat ID',
  '联系方式类型': 'Contact method',
  '微信': 'WeChat',
  '请输入 QQ 号': 'Enter your QQ number',
  '关闭图片': 'Close image',
  '查看图片': 'View image',
  '请选择 PNG、JPG、WebP 或 GIF 图片。': 'Please select a PNG, JPG, WebP, or GIF image.',
  '最多添加 6 张图片。': 'You can add up to 6 images.',
  '单张图片请小于 10 MB。': 'Each image must be smaller than 10 MB.',
  '粘贴的图片': 'Pasted image',
  '图片读取失败，请重新添加。': 'The image could not be read. Please add it again.',
  '当前实验场景': 'Current experiment scene',
  '截图失败，请重试。': 'Screenshot failed. Please try again.',
  '截取当前实验': 'Capture current experiment',
  '先写一点具体的问题或建议吧。': 'Please enter a specific question or suggestion.',
  '图片正在读取，请稍等。': 'The image is still loading. Please wait.',
  '正在提交…': 'Submitting…',
  '活页课本首页': 'Livebook home',
  '图片总大小请控制在 20 MB 内。': 'The total image size must not exceed 20 MB.',
  '提交失败，内容已保留，请稍后重试。': 'Submission failed. Your content has been saved; please try again later.',
  '回到实验': 'Return to experiment',
  '回到首页': 'Return to home',
  '谢谢你，让活页更好一点': 'Thank you for helping make Livebook better',
  '反馈已收到。': 'Your feedback has been received.',
  '网络连接失败，内容已保留，请重试。': 'Network connection failed. Your content has been saved; please try again.',
  '提交反馈': 'Submit feedback',
  '哪里可以更好？': 'What could be improved?',
  '添加图片': 'Add image',
  '怎么称呼你': 'What should we call you?',
  '联系方式': 'Contact details',
  '如果愿意进一步交流，可以留下微信或 QQ。': 'If you would like to continue the conversation, you can leave your WeChat ID or QQ number.',
  '公众号': 'Official account',
  '查看公众号二维码': 'View official account QR code',
  '关闭反馈': 'Close feedback',
  '活页课本 / 反馈与建议': 'Livebook / Feedback and suggestions',
  '让下一次使用，更顺手。': 'Help make the next visit smoother.',
  '遇到的问题、想要的实验，都可以告诉我。': 'Tell me about any issues you encounter or experiments you would like to see.',
  '这条反馈来自': 'This feedback is from',
  '书架与教材浏览': 'Bookshelf and textbook browsing',
  '页面信息已自动带上': 'Page information has been attached automatically',
  '单指拖空白处转视角，按住器材就能拿。双指平移，捏合缩放。': 'Drag with one finger on an empty area to rotate the view. Press and hold an object to move it. Use two fingers to pan and pinch to zoom.',
  '怎么用': 'How to use',
  '退出全屏': 'Exit full screen',
  '全屏': 'Full screen',
  '电脑上使用更佳': 'Best experienced on a computer',
  '关上': 'Close',
  '翻书': 'Turn pages',
  '放映': 'Present',
  '原书页': 'Original textbook pages',
  '有问题': 'Need help?',
  '哪里不对、不好用，点这里告诉我，可以带截图': 'Found something wrong or difficult to use? Let me know here. You can include a screenshot.',
  '看看网络通不通，再点“刷新再试”。还是不行的话：': 'Check your internet connection, then select “Refresh and try again”. If it still does not work:',
  '在微信里：点右上角“···”，选“在浏览器打开”。': 'In WeChat: tap “···” in the top-right corner and choose “Open in browser”.',
  '刷新再试': 'Refresh and try again',
  '告诉我': 'Send feedback',
  '没能打开': 'Could not open',
  '有些内容没能打开': 'Some content could not be opened',
  '还在打开…': 'Still loading…',
  '这个浏览器打不开活页课本的 3D 画面。': 'This browser cannot display Livebook’s 3D scene.',
  '这个浏览器版本太旧，打不开活页课本。': 'This browser version is too old to open Livebook.',
  '有些文件没下载下来，可能是网络不太好。': 'Some files could not be downloaded. Your internet connection may be unstable.',
  '加载得有点久，可能是网络不太好，还在继续。': 'Loading is taking longer than expected. Your connection may be slow; loading will continue.',
  '活页课本没能打开。': 'Livebook could not be opened.',
  '把压缩包解压到电脑上，用新版的 Chrome 或 Edge 打开里面的“活页课本.html”，不要在聊天软件里直接预览。': 'Extract the archive on your computer, then open “Livebook.html” with an up-to-date version of Chrome or Edge. Do not preview it inside a messaging app.',
  '电脑上使用更佳：用新版的 Chrome 或 Edge 打开 livebook.derekfuture.club。': 'For the best experience, use an up-to-date version of Chrome or Edge on a computer and visit livebook.derekfuture.club.',
  'iPhone、iPad：系统升级到 iOS 15 以上，用 Safari 或 Chrome。': 'iPhone and iPad: update to iOS 15 or later and use Safari or Chrome.',
  '安卓手机：用 Chrome 或手机自带的浏览器。': 'Android: use Chrome or your phone’s built-in browser.',
  '回到书桌，换一本书': 'Return to the bookshelf and choose another book',
  '地球目录：这本书的活页都在地球上': 'Globe index: all lessons in this book are on the globe',
  '目录 (T)': 'Contents (T)',
  '这本书的活页': 'Lessons in this book',
  '上一页 (←)': 'Previous page (←)',
  '下一页 (→)': 'Next page (→)',
  '上一页': 'Previous page',
  '下一页': 'Next page',
  '3D 课本': '3D textbook',
  '点击或拖动书页翻页 · 发光的图是一张活页，点一下翻开': 'Click or drag a page to turn it · Select a glowing illustration to open its lesson',
  '课本页面来自本地教材文件，仅供个人学习使用': 'Textbook pages are loaded from local files for personal study only',
  '请将文件下载到电脑，用新版 Chrome 或 Edge 打开。聊天软件的文件预览无法运行实验。': 'Download the files to your computer and open them with an up-to-date version of Chrome or Edge. Messaging-app previews cannot run the experiments.',
  '正在翻开书本…': 'Opening the book…',
  '书桌': 'Bookshelf',
  '地球': 'Globe',

  '语文 · 历史 · 音乐 · 美术': 'Chinese · History · Music · Art',
  '搜一节课或一张活页，比如“凸透镜”“电解水”': 'Search for a lesson, e.g. “convex lens” or “electrolysis of water”',
  '作者与项目': 'About the author and project',
  '身份': 'Role',
  '教师': 'Teacher',
  '学段、学科': 'School level and subject',
  '高中物理': 'High-school physics',
  'AI 使用程度': 'AI experience',
  '日常使用': 'Regular user',
  '感兴趣的交流方向': 'Topics of interest',
  'AI 辅助教学、互动课件制作、AI 编程、教学创新等': 'AI-assisted teaching, interactive learning materials, AI programming, and teaching innovation',
  '打开个人微信好友二维码': 'Open personal WeChat QR code',
  '加入交流群的微信二维码': 'QR code to join the discussion group',
  '查看公众号二维码': 'View official account QR code',
  '分享新活页和 AI 教学实践，一起探索未来教育。': 'Share new lessons and AI teaching practices as we explore the future of education.',
  '微信扫一扫，或在微信里长按识别': 'Scan with WeChat, or press and hold the image in WeChat',
  '点一下 · 进入地理世界': 'Click to enter the geography world',
  '点一下 · 展开课本': 'Click to open the textbook',
  '点一下 · 打开课本': 'Click to open the textbook',
  '查看目录': 'View contents',
  '搜一节课或一张活页': 'Search for a lesson',
  '没有找到。试试换个词。': 'No results found. Try another search term.',
  '章节': 'Chapters',
  '已盖章': 'Completed',
  '继续': 'Continue',
  '返回': 'Back',
  '取消': 'Cancel',
  '确定': 'Confirm',
  '下载': 'Download',
  '导入课本': 'Import textbook',
  '选择文件': 'Choose file',
  '文件': 'File',
  '正在加载…': 'Loading…',
  '加载中…': 'Loading…',
  '请稍候…': 'Please wait…',
  '失败': 'Failed',
  '成功': 'Success',
  '网络': 'Network',
  '教材': 'Textbook',
  '人民教育出版社': 'People’s Education Press',
  '根据 2022 年版课程标准修订': 'Revised in accordance with the 2022 curriculum standards',
  '依据《普通高中物理课程标准（2017 年版）》编写': 'Based on the 2017 Physics Curriculum Standards for Senior High Schools',
  '依据《普通高中化学课程标准（2017 年版）》编写': 'Based on the 2017 Chemistry Curriculum Standards for Senior High Schools',
  '依据《普通高中地理课程标准（2017 年版）》编写': 'Based on the 2017 Geography Curriculum Standards for Senior High Schools',
  '2024 年新版': '2024 edition',
  '2025 年新版': '2025 edition',
  '2019 年版': '2019 edition',
  '人教版': 'PEP edition',
  '义务教育教科书': 'Compulsory Education Textbook',
  '普通高中教科书': 'Senior High School Textbook',
  '选择性必修': 'Optional Compulsory',
  '必修': 'Compulsory',
  '上册': 'Volume 1',
  '下册': 'Volume 2',
  '第一册': 'Book 1',
  '第二册': 'Book 2',
  '第三册': 'Book 3',
  '自然地理基础': 'Fundamentals of Physical Geography',
  '区域发展': 'Regional Development',
  '化学反应原理': 'Principles of Chemical Reactions',
  '物质结构与性质': 'Structure and Properties of Matter',
  '有机化学基础': 'Fundamentals of Organic Chemistry',
};

const originalText = new WeakMap();
const lastText = new WeakMap();
const originalAttrs = new WeakMap();
const lastAttrs = new WeakMap();
let language = 'zh-CN';
let observer;

function translateText(value) {
  if (language !== 'en') return value;
  if (Object.prototype.hasOwnProperty.call(translations, value)) return translations[value];
  let out = value;
  for (const [zh, en] of Object.entries(translations).sort((a, b) => b[0].length - a[0].length)) {
    if (out.includes(zh)) out = out.split(zh).join(en);
  }
  out = out.replace(/第\s*(\d+)\s*页/g, 'Page $1')
    .replace(/第\s*(\d+)\s*[–-]\s*(\d+)\s*页/g, 'Pages $1–$2')
    .replace(/活页\s*(\d+)\s*张/g, '$1 lessons')
    .replace(/已盖章\s*(\d+)/g, '$1 completed')
    .replace(/(\d+)\s*册/g, '$1 volumes')
    .replace(/(\d+)\s*张活页/g, '$1 lessons')
    .replace(/搜一节课或一张活页，比如[“"](.+?)[”"]/g, 'Search for a lesson, e.g. “$1”');
  return out;
}

function processText(node) {
  if (!node.nodeValue || !/[\u3400-\u9fff]/.test(node.nodeValue)) return;
  const parent = node.parentElement;
  if (parent?.closest('script,style,textarea,input,code,pre,.lb-language-switch')) return;
  let source = originalText.get(node);
  const current = node.nodeValue;
  if (source === undefined || current !== lastText.get(node)) {
    source = current;
    originalText.set(node, source);
  }
  const next = translateText(source);
  if (next !== current) {
    node.nodeValue = next;
    lastText.set(node, next);
  } else {
    lastText.set(node, current);
  }
}

function processElement(el) {
  if (!(el instanceof Element) || el.matches('.lb-language-switch')) return;
  const names = ['title', 'aria-label', 'placeholder', 'alt'];
  let saved = originalAttrs.get(el);
  if (!saved) { saved = new Map(); originalAttrs.set(el, saved); }
  for (const name of names) {
    if (!el.hasAttribute(name)) continue;
    const current = el.getAttribute(name);
    let source = saved.get(name);
    const last = lastAttrs.get(el)?.get(name);
    if (source === undefined || current !== last) { source = current; saved.set(name, source); }
    const next = translateText(source);
    if (next !== current) {
      el.setAttribute(name, next);
      let applied = lastAttrs.get(el);
      if (!applied) { applied = new Map(); lastAttrs.set(el, applied); }
      applied.set(name, next);
    }
  }
  for (const node of el.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) processText(node);
    else if (node.nodeType === Node.ELEMENT_NODE) processElement(node);
  }
}

function refresh() {
  document.documentElement.lang = language === 'en' ? 'en' : 'zh-CN';
  document.title = translateText(originalTitle);
  processElement(document.documentElement);
  const select = document.querySelector('.lb-language-switch select');
  if (select) select.value = language;
}

let originalTitle = document.title;

export function initI18n() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en') language = 'en';
  } catch { /* Storage may be unavailable in private browsing. */ }

  const wrap = document.createElement('label');
  wrap.className = 'lb-language-switch';
  wrap.setAttribute('aria-label', 'Language');
  wrap.innerHTML = '<span>Language</span><select aria-label="Language"><option value="zh-CN">中文</option><option value="en">English</option></select>';
  wrap.querySelector('select').value = language;
  wrap.querySelector('select').addEventListener('change', (event) => {
    language = event.target.value;
    try { localStorage.setItem(STORAGE_KEY, language); } catch { /* Keep the choice for this page only. */ }
    refresh();
  });
  document.body.append(wrap);

  observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'characterData') processText(record.target);
      for (const node of record.addedNodes || []) {
        if (node.nodeType === Node.TEXT_NODE) processText(node);
        else if (node.nodeType === Node.ELEMENT_NODE) processElement(node);
      }
      if (record.type === 'attributes' && record.target instanceof Element) processElement(record.target);
    }
  });
  observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['title', 'aria-label', 'placeholder', 'alt'] });
  refresh();
}
