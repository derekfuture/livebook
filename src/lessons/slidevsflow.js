// 高中地理 必修第一册 第六章第二节 地质灾害 · 滑坡和泥石流的形成条件对比（课本第 108 页正文“滑坡和泥石流”）。
//
// 一个问题：滑坡和泥石流都发生在山区，形成的条件哪些一样、哪些不一样？
// 左边一面斜坡（坡脚修路挖掉了一块），右边一条沟谷，共用同一组条件。学生亲手做的：
//   1. 让同一场短时暴雨、同一场连绵小雨、同一次地震，一起落在两边，看哪边发生、哪边不发生。
//   2. 换地形（两边都陡、都平缓）、换岩土（岩体破碎、松散物质多；或岩体完整、松散物质少）再试。
//   3. 侧栏的“形成条件对照”做一样、填一行：地形、岩土、水、怎么动。
// 两边的画面和判断都借自滑坡、泥石流两页（landslide.js 左边那面坡、debrisflow.js 右边那条沟，模型在 kit/slide.js），三页说的一定一致。
import { small, smallPick } from './kit/smallpick.js';
import * as THREE from 'three';
import { seg, buttons, table } from './kit/ui.js';
import { airLabel, noteBadge } from './kit/labels.js';
import { h } from '../ui/Panel.js';
import landslide from './landslide.js';
import debrisflow from './debrisflow.js';

const ZB = -0.065, ZF = 0.065, XS = -0.102, XG = 0.102;
const KINDS = { storm: '短时暴雨', drizzle: '连绵小雨（下了很久）', quake: '地震（没有下雨）' };
const START = '左边一面<b>斜坡</b>，坡脚修路挖掉了一块；右边一条<b>沟谷</b>。两边都很陡，岩体破碎、松散物质多。让同一场<b>短时暴雨</b>落在两边，看各自发生什么。';
const ASK = ['先猜一下（可以不猜）：不下雨，来了一次地震，摇的当时——', ['滑坡、泥石流都会发生', '只会发生滑坡', '只会发生泥石流']];
// 形成条件对照：[哪一方面, 一样还是不一样, 滑坡, 泥石流, 还没填时提示做什么, 填这一行要做过哪几次]。做过的一次记成“地形岩土:什么事”，1 是陡、破碎松散
const ROWS = [
  ['怎么动', '不同', '岩体、土体沿滑动面<b>整体下滑</b>', '水裹着大量泥沙、石块，顺着沟谷<b>冲下来</b>', '下一场短时暴雨', ['11:storm']],
  ['水', '不同', '水<b>渗进去</b>、地下水涨起来，就可能引发；没有水，地震也能引发', '一定要短时间内有<b>大量水流</b>', '下一场连绵小雨，再来一次地震', ['11:drizzle', '11:quake']],
  ['地形', '都要陡', '陡的<b>斜坡</b>', '陡的<b>沟谷</b>，水往沟底汇', '和陡的比：换成平缓的，下一场短时暴雨', ['11:storm', '01:storm']],
  ['岩土', '破碎、松散都有利', '岩体<b>破碎</b>的更容易滑', '<b>必须</b>有丰富的松散物质', '和破碎松散的比：换成完整、松散物质少，下一场短时暴雨', ['11:storm', '10:storm']],
];

export default {
  id: 'slidevsflow',
  fig: '正文',
  title: '滑坡和泥石流：形成条件有什么不同',
  flow: 'explore',
  ask: '滑坡和泥石流都发生在山区，下大雨时常常一起来。它们形成的条件，哪些一样，哪些不一样？',
  need: '让同一场短时暴雨、同一场连绵小雨、同一次地震落在斜坡和沟谷上，看哪边发生、哪边不发生；再换地形、换岩土各试一次，把形成条件对照表填完',
  conclusion: {
    page: 112,
    quote: '滑坡是山地斜坡上的岩体或土体，因河流冲刷、地下水活动、地震及人类活动等原因，在重力作用下，沿一定的滑动面整体下滑的现象。岩体比较破碎、地势起伏较大的山地丘陵区以及工程建设频繁的地区，滑坡多发。泥石流是山区沟谷中由暴雨或冰雪消融等激发的，含有大量泥沙、石块的特殊洪流。地形陡峻、具有丰富的松散物质以及短时间内有大量水流是发生泥石流的主要条件。',
    why: '一样的地方：都在地形陡的山区，重力让它们往低处去；岩土破碎、松散对两种灾害都有利；暴雨都能引发。不一样的地方：滑坡发生在斜坡上，是一整块岩体、土体沿着滑动面滑下来，水渗进坡里就可能引发，不需要形成大量水流，地震、河流冲刷坡脚、挖坡脚修路也能引发；泥石流发生在沟谷里，是水裹着泥沙、石块往下冲，本身就是一种特殊的洪流，所以必须有丰富的松散物质，短时间内必须有大量水流。两种灾害还会接着来：滑坡滑下来的、地震震松的土石堆进沟里，成了松散物质，再来一场暴雨，就容易冲成泥石流，所以课本说地震还会诱发滑坡、泥石流。',
    src: '课本第 108 页 · 第六章 第二节 地质灾害',
  },

  create({ tag }) {
    const group = new THREE.Group(), none = () => { const t = { el: document.createElement('div'), loc: () => t, text: () => t, show: () => t, at: () => t, follow: () => t, remove() {} }; return t; };          // 借来的两边不带自己的按钮：条件是两边共用的
    const slope = landslide.create({ tag: none, pair: { rock: 'broken', slope: 'steep', toe: 'road' } }), gully = debrisflow.create({ tag: none, pair: { steep: true, loose: true } }), A = slope.debug, B = gully.debug; group.add(slope.group, gully.group);
    const S = { steep: true, loose: true, run: null, phase: 'idle', done: new Set(), guess: null };
    let W = null;
    const patchA = () => ({ rock: S.loose ? 'broken' : 'intact', slope: S.steep ? 'steep' : 'gentle', toe: 'road' }), patchB = () => ({ steep: S.steep, loose: S.loose });
    const a0 = () => A.S.u[0], b0 = () => B.S.u[1], key = (kind) => `${+S.steep}${+S.loose}:${kind}`;

    const nA = airLabel(group, '斜坡', { h: 0.0115, color: '#2c3245', dim: 0 }), nB = airLabel(group, '沟谷', { h: 0.0115, color: '#2c3245', dim: 0 }), bot = airLabel(group, '沟底', { h: 0.009, color: '#2c3245', dim: 0 }), dry = airLabel(group, '没有水流，冲不下来', { h: 0.0098, color: '#2c5a34', dim: 0 });
    dry.userData.on = dry.userData.want = 0; dry.material.opacity = 0; dry.visible = false;
    const pills = Object.entries({ storm: '下一场短时暴雨', drizzle: '下一场连绵小雨', quake: '来一次地震' }).map(([k, t]) => tag(t, 'view', () => run(k)));
    const bSteep = tag('', 'view', () => change('steep')), bLoose = tag('', 'view', () => change('loose')), tScale = noteBadge(tag, '教学示意：右边是顺着沟底切开的半边沟谷。滑不滑，看下滑力和最大抗滑力谁大；冲不冲成泥石流，看课本的三个主要条件；水流只做了下雨，没有做冰雪消融。时间压缩了很多（暴雨几个小时，连绵的雨好几天），大小、快慢不成比例');
    const place = () => {
      nA.position.set(XS - 0.066, S.steep ? 0.126 : 0.1, ZB * 0.4); nB.position.set(XG - 0.05, S.steep ? 0.16 : 0.124, ZB); bot.position.set(XG - 0.026, S.steep ? 0.066 : 0.053, ZF); dry.position.set(XG + 0.05, 0.082, ZF - 0.03);
      pills.forEach((t, i) => t.loc(group, (i - 1) * 0.105, 0.2, ZB)); bSteep.loc(group, -0.062, 0.004, ZF + 0.032).text(`两边的地形：${S.steep ? '陡' : '平缓（坡缓、沟底缓）'} <i>换</i>`); bLoose.loc(group, 0.075, 0.004, ZF + 0.032).text(`两边的岩土：${S.loose ? '岩体破碎、松散物质多' : '岩体完整、松散物质少'} <i>换</i>`); tScale.loc(group, -0.19, -0.006, ZF + 0.012);
      [...pills, bSteep, bLoose].forEach((t) => (t.el.style.filter = S.phase === 'idle' ? '' : 'opacity(0.4)'));
    };

    // ---- 侧栏 ----
    const cond = () => `${S.steep ? '陡' : '平缓'}；${S.loose ? '岩体破碎、松散物质多' : '岩体完整、松散物质少'}`;
    const filled = (r) => r[5].every((k) => S.done.has(k));
    const draw = () => {
      if (!W) return;
      W.cmp.innerHTML = `<table class="data"><thead><tr><th></th><th>滑坡</th><th>泥石流</th></tr></thead><tbody>${ROWS.map((r) => `<tr><td>${r[0]}${filled(r) ? `<br><small>${r[1]}</small>` : ''}</td>${filled(r) ? `<td>${r[2]}</td><td>${r[3]}</td>` : `<td colspan="2"><small>还没填：${r[4]}</small></td>`}</tr>`).join('')}${ROWS.every(filled) ? '<tr><td>引发它的<br><small>暴雨都能</small></td><td>雨水和地下水、地震；课本还说到河流冲刷、人类活动（坡脚修路就是）</td><td>暴雨；课本还说到冰雪消融</td></tr>' : ''}</tbody></table>`;
      W.now.innerHTML = `两边的条件：<b>${cond()}</b>`;
      W.log.replaceChildren(...(S.guess != null && S.done.has('11:quake') ? [h('div', { class: 'tl-row' }, h('small', {}, `你猜：${ASK[1][S.guess]}　实际：当时只发生了滑坡，没有水流，冲不成泥石流`))] : []));
      if (ROWS.every(filled)) W.ui.unlock();
    };
    const next = () => {          // 对照表里还缺哪一次：按现在的条件说清楚先换什么、再做什么
      const k = ROWS.flatMap((r) => r[5]).find((x) => !S.done.has(x)); if (!k) return '对照表填完了，可以去<b>对照课本原文</b>了。';
      const steep = k[0] === '1', loose = k[1] === '1', sw = [steep === S.steep ? '' : `地形换成${steep ? '陡' : '平缓'}`, loose === S.loose ? '' : `岩土换成${loose ? '破碎、松散' : '完整、松散物质少'}`].filter(Boolean).join('，');
      return `接着可以试：${sw ? `${sw}，再` : ''}${{ storm: '下一场短时暴雨', drizzle: '下一场连绵小雨', quake: '来一次地震' }[k.slice(3)]}。`;
    };

    // ---- 换条件、下雨、地震 ----
    const wait = () => W?.ui.status('等这一次过去，再换条件、再来一次。');
    const change = (what) => { if (S.phase !== 'idle') return wait(); S[what] = !S[what]; dry.setOn(false); A.renew(patchA()); B.renew(patchB()); place(); draw(); W?.ui.status(`两边都换成了：${cond()}。再下一场雨，或者来一次地震。`); };
    const run = (kind) => {
      if (S.phase !== 'idle') return wait(); S.run = kind; S.phase = 'prep'; dry.setOn(false); A.renew(patchA()); B.renew(patchB()); place();
      W?.ui.status({ storm: '<b>短时暴雨</b>：雨下得又急又大。左边看渗进坡里的水和三支箭头，右边看沟里汇起来的水。', drizzle: '<b>连绵小雨</b>：下得慢，下得久。左边的水慢慢渗下去，地下水涨起来；右边的水一边下一边渗、一边流走。', quake: '<b>地震</b>，没有下雨。两边一起摇。' }[kind]);
    };
    const finish = () => {
      const k = S.run, slid = a0().slid, o = k === 'quake' ? null : b0().o, flow = o?.kind === 'debris', id = key(k); S.phase = 'idle'; S.done.add(id); if (k !== 'quake') A.setRain(false); else dry.setOn(true);
      W?.tb.add([`${cond()}<br>${KINDS[k]}`, slid ? '<b>滑坡</b>' : '没滑', flow ? '<b>泥石流</b>' : o ? o.name : '没有水流']);
      const left = slid ? (k === 'quake' ? '左边<b>滑坡</b>了：坡陡、岩体破碎、坡脚被挖，没有下雨，地震一晃也滑下来了' : '左边<b>滑坡</b>了：坡陡、岩体破碎、坡脚被挖，雨水再渗下去，地下水涨起来，坡体就沿滑动面整体滑下来') : `左边<b>没滑</b>：${[S.steep ? '' : '坡缓，重力分出来的下滑力小', S.loose ? '' : '岩体完整，抗滑力大'].filter(Boolean).join('；')}`;
      const right = o ? `右边是<b>${o.name}</b>：${o.why}` : `右边<b>没有泥石流</b>：没有水流${S.loose ? '，松散物质再多也冲不下来' : ''}`;
      const sum = id === '11:storm' ? '同一场暴雨，两种灾害都来了，动的样子却不同：一边是一整块往下滑，一边是水裹着泥沙、石块往下冲。' : id === '11:drizzle' ? '同一场雨，一边滑了，一边没有泥石流：滑坡要的是水<b>渗进去</b>，泥石流要的是短时间内有<b>大量水流</b>。' : id === '11:quake' ? '地震当时没有水流，冲不成泥石流；但震松的土石堆进沟里，再遇上暴雨就容易发生，所以课本说地震还会诱发泥石流。' : '';
      place(); draw(); W?.ui.status(`${left}。${right}。${sum}${next()}`);
    };
    const resetAll = () => { Object.assign(S, { steep: true, loose: true, run: null, phase: 'idle', guess: null }); S.done.clear(); dry.setOn(false); A.renew(patchA()); B.renew(patchB()); if (W) { W.tb.clear(); const g = seg(...ASK, (_, k) => { if (!S.done.has('11:quake')) S.guess = k; draw(); }, { value: -1 }); W.guess.el.replaceWith(g.el); W.guess = g; W.ui.relock?.(); } place(); draw(); };
    place();

    return {
      debug: { S, A, B, run, change, resetAll, qa: [
        { name: '短时暴雨（滑坡、泥石流都发生）', run: () => run('storm'), wait: 9 },
        { name: '连绵小雨（只有滑坡）', run: () => run('drizzle'), wait: 14 },
        { name: '地震（只有滑坡）', run: () => run('quake'), wait: 5 },
        { name: '换成平缓，再下暴雨（都不发生）', run: () => { change('steep'); run('storm'); }, wait: 11 },
        { name: '换回陡，岩土换成完整、松散物质少，再下暴雨（没滑、山洪）', run: () => { change('steep'); change('loose'); run('storm'); }, wait: 9 },
      ] },
      group,
      card: false,
      emerge: 'flat',
      size: { w: 0.4, d: 0.13, h: 0.16 },
      view: { elev: 22, azim: 2, lookY: 0.42, frameMargin: 1.03 },
      mount(ui) {
        const acts = buttons([{ text: '短时暴雨', onClick: () => run('storm') }, { text: '连绵小雨', ghost: true, onClick: () => run('drizzle') }, { text: '地震', ghost: true, onClick: () => run('quake') }, { text: '重来', ghost: true, onClick: () => { resetAll(); ui.status(START); } }]);
        const guess = seg(...ASK, (_, k) => { if (!S.done.has('11:quake')) S.guess = k; draw(); }, { value: -1 }), now = h('div', { class: 'read-out' }), cmp = h('div'), log = h('div', { class: 'timeline' }), tb = table(['条件', '斜坡', '沟谷']);
        const pick = smallPick([['', [bSteep, bLoose]]], pills); ui.controls.append(now, acts.el, pick.el, h('div', { class: 'bar-title' }, '形成条件对照'), cmp, guess.el);
        ui.data.append(h('div', { class: 'bar-title' }, '试过的几次'), tb.el, log);
        W = { ui, pick, now, cmp, guess, log, tb }; ui.status(START); draw();
      },
      update(dt) {
        [nA, nB, bot, dry].forEach((l) => l.tick(dt)); W?.pick.sync();
        slope.update(dt); gully.update(dt); gully.group.position.copy(A.block.position);
        if (S.phase === 'prep' && !a0().back) { S.phase = 'run'; if (S.run === 'quake') A.quake(); else { A.S.soak = S.run === 'drizzle' ? 9 : 5; A.setRain(true); B.rain(S.run); } }
        else if (S.phase === 'run') { const st = a0(), still = !st.slid || st.th >= 1; if (S.run === 'quake' ? A.S.quake === 0 && still : !B.S.rain && still && (st.slid || st.w >= 1)) finish(); }
      },
    };
  },
};
