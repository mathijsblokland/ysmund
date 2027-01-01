// Your account, the screens: signing in with a code or with Apple, signing out and deleting it. The talking to the
// server stands in js/online.js.
//
// E is what the engine lends: E.S is the hero being played. See PART in js/engine.js.
(window.PARTS = window.PARTS || {}).accountView = function (E) {
  const {
    esc, NET, ui, $, parchment, title, renderMenu, load, openJournal, goldBtn, syncLine, SYNC, section, when, ui_,
    screen, TALLY, notice, tell
  } = E;

  // ---------- your account (js/online.js) ----------
  // Only there when the game knows a database (data/online.js). From the first screen or from the menu, and back there.
  const accRow = (id, icon, label, sub) => `<button class="menurow" id="${id}">${ico(icon, 18, '#F2C46E')}<span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:2px;text-align:left"><span>${esc(label)}</span>${sub ? `<span style="font-size:12px;color:#7D8C97;overflow-wrap:anywhere">${esc(sub)}</span>` : ''}</span>${ico('chev', 16, '#7D8C97')}</button>`;
  const accWho = () => NET.email ? ui('accountIn', { e: NET.email }) : ui('accInApple');
  const accLine = () => NET.user ? accWho() : ui('accountSub');
  // The privacy statement (data/privacy-en.js), here and in the menu; privacy.html shows the same on the web.
  const privacyText = () => { const P = window.PRIVACY, p = t => `<p style="margin:0;font-size:15px;line-height:1.5;overflow-wrap:anywhere">${t}</p>`;
    return parchment(`<span class="lab" style="color:#8A5A1A">${ui('privacyDate', { d: P.date })}</span>${p(P.intro)}`, 'padding:14px 16px 16px') + P.parts.map(x => parchment(`<h2 style="margin:0;font-family:var(--fell);font-weight:400;font-size:20px;line-height:1.15;color:#2B2118">${x.title}</h2>${x.items.map(p).join('')}`, 'padding:14px 16px 16px')).join(''); };
  // A question on top of the screen. The safe answer comes last, as everywhere.
  function askSure(head, text, yes, no, then) {
    const ov = $('#overlay'), close = () => { ov.classList.remove('on'); ov.innerHTML = ''; };
    ov.innerHTML = `<div class="dialog" role="alertdialog" aria-label="${esc(head)}">${parchment(`<span style="font-family:var(--fell);font-size:21px;line-height:1.15;color:#231A12">${esc(head)}</span><p style="margin:0;font-size:15px;line-height:1.5">${esc(text)}</p><div style="display:flex;gap:8px;margin-top:6px"><button class="btn-paper" id="sureyes">${esc(yes)}</button><button class="btn-dark" id="sureno" style="flex:1">${esc(no)}</button></div>`, 'padding:16px')}</div>`;
    ov.classList.add('on'); $('#sureno').onclick = close; $('#sureyes').onclick = () => { close(); then(); };
  }
  function openAccount(from) { E.ACC = { from, step: NET.user ? 'in' : 'email', email: NET.email, agree: false, busy: false, err: '' }; renderAccount(); }
  // Does something online and shows how it went; the player may have left the page in the meantime.
  async function accDo(work, then) {
    const a = E.ACC; if (a.busy) return; a.busy = true; a.err = a.code = ''; renderAccount();
    try { await work(); a.busy = false; then(a); } catch (e) { a.busy = false; a.err = e.kind === 'stopped' ? '' : e.kind || 'other'; a.code = e.kind === 'human' && e.code || ''; if (a.err === 'ended') a.step = 'email'; }
    if (E.ACC === a && E.SCREEN === 'account') renderAccount();
  }
  function renderAccount() {
    E.SCREEN = 'account'; const a = E.ACC, leave = () => { E.ACC = null; if (a.from !== 'menu' || !E.S) return title(); if (a.reopen == null) return renderMenu(); const h = load(a.reopen); h && (!h.passed || h.roams) ? openJournal(a.reopen) : title(); };
    const back = a.step === 'privacy' ? () => { a.step = 'keep'; renderAccount(); } : a.step === 'keep' || a.step === 'earlier' ? () => { a.step = NET.user ? 'in' : 'email'; renderAccount(); } : leave;
    const err = a.err ? `<p role="alert" style="margin:0;font-size:14.5px;line-height:1.45;color:#F0A592">${ui('accErr_' + a.err)}${a.code ? ` (${esc(a.code)})` : ''}</p>` : '', para = t => `<p style="margin:0;font-size:15.5px;line-height:1.5;color:#D7DEE3">${t}</p>`, go = (label, id) => goldBtn(a.busy ? ui('accBusy') : label, id);
    const field = `<label class="lab" for="accmail" style="color:#C9A56A">${ui('accEmail')}</label><input class="field" id="accmail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" value="${esc(a.email)}">`,
      agree = `<button class="menurow" id="accagree" role="switch" aria-checked="${a.agree}"><span style="flex-grow:1;display:flex;flex-direction:column;gap:2px;text-align:left"><span>${ui('accAgree')}</span><span style="font-size:12px;color:#7D8C97">${ui('accAgreeSub')}</span></span><span class="toggle ${a.agree ? 'on' : ''}"><span></span></span></button>`,
      keep = accRow('acckeep', 'scroll', ui('accKeep'));
    const body = {
      email: () => `${NET.ended ? para(ui('accEnded')) : ''}${parchment(`<span style="font-size:15.5px;line-height:1.5">${ui('accWhy')}</span>`, 'padding:14px 16px')}
      ${DEVICE.canApple ? `${agree}${keep}<button id="accapple" style="min-height:50px;border:0;border-radius:10px;background:#fff;color:#000;font:600 19px -apple-system,system-ui,sans-serif;cursor:pointer"><span aria-hidden="true">\uF8FF</span> ${ui('accApple')}</button><p style="margin:0;font-size:13.5px;text-align:center;color:#9FB0BC">${ui('accOr')}</p>${field}` : field + agree + keep}
      ${err}${go(ui('accSend'), 'accsend')}<p style="margin:0;font-size:13.5px;line-height:1.45;color:#9FB0BC">${ui('accYoung')}</p>`,
      code: () => `${para(ui('accCodeSent', { e: esc(a.email) }))}<label class="lab" for="acccode" style="color:#C9A56A">${ui('accCode')}</label><input class="field" id="acccode" inputmode="numeric" autocomplete="one-time-code" maxlength="12" style="font-size:24px;letter-spacing:6px;text-align:center">
      ${err}${go(ui('accGo'), 'accenter')}<button class="btn-line" id="accagain">${ui('accAgain')}</button><button class="btn-line" id="accother">${ui('accOther')}</button>`,
      in: () => `${para(NET.email ? ui('accountIn', { e: `<b>${esc(NET.email)}</b>` }) : ui('accInApple'))}${parchment(`<span role="status" style="font-size:15px;line-height:1.45">${esc(syncLine())}</span>`, 'padding:12px 16px')}${err}
      <div style="display:flex;flex-direction:column;gap:6px">${SYNC.state.asks.length ? accRow('synask', 'dice', ui('synAsk')) : ''}${accRow('synnow', 'check', ui('synNow'))}${accRow('synearlier', 'clock', ui('synEarlier'), ui('synEarlierSub'))}</div>
      ${SYNC.state.waiting.length ? section(ui('synWaiting'), `<div style="display:flex;flex-direction:column;gap:6px">${SYNC.state.waiting.map((w, i) => accRow('bring' + i, 'hero', `${w.name} · ${ui('lv')} ${w.level}`, ui('synW_' + w.why))).join('')}</div>`) : ''}
      ${section(ui('accSettings'), `<div style="display:flex;flex-direction:column;gap:6px">${accRow('acckeep', 'scroll', ui('accKeep'))}${accRow('accout', 'goback', ui('accOut'))}${accRow('accdel', 'close', ui('accDelete'))}</div>`)}`,
      earlier: () => `${err}${!a.list ? para(ui('accBusy')) : !a.list.length ? para(ui('synNone')) : `<div style="display:flex;flex-direction:column;gap:6px">${a.list.map((b, i) => `<button class="menurow" data-earlier="${i}"><span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:2px;text-align:left"><span>${esc(b.name)} · ${ui('synBrief', { l: b.level, d: b.day })}</span><span style="font-size:12px;color:#7D8C97">${when(b.created_at)} · ${ui(b.reason === 'daily' ? 'synDaily' : 'synChoice')}</span></span>${ico('chev', 16, '#7D8C97')}</button>`).join('')}</div>`}`,
      keep: () => parchment(ui_('accKeepText').map(t => `<p style="margin:0;font-size:15px;line-height:1.5">${t}</p>`).join(''), 'padding:14px 16px 16px') + accRow('accprivacy', 'scroll', ui('privacy'), ui('privacySub')),
      privacy: privacyText
    }[a.step]();
    $('#app').innerHTML = screen(`<main class="main" style="gap:14px;overflow-y:auto;padding-top:calc(var(--top) + 14px)">
    <div style="display:flex;align-items:center;gap:10px"><button class="hbtn" id="accback" aria-label="${esc(ui('back'))}">${ico('back', 18, '#C9D6DE')}</button><h1 class="h1" style="font-size:26px;color:#F3EBDA">${ui(a.step === 'keep' ? 'accKeep' : a.step === 'privacy' ? 'privacy' : a.step === 'earlier' ? 'synEarlier' : 'account')}</h1></div>
    ${body}<button class="btn-dark" id="accdone" style="margin-top:auto">${ui('back')}</button></main>`);
    $('#accback').onclick = back; $('#accdone').onclick = back;
    const press = (id, f) => { const b = $('#' + id); if (b) { b.onclick = f; if (a.busy) b.disabled = true; } };
    const send = () => { if (!a.agree) { a.err = 'agree'; return renderAccount(); } accDo(() => NET.sendCode(a.email, { title: ui('accHuman'), stop: ui('accHumanStop') }), () => { a.step = 'code'; }); };
    const inside = () => { a.step = 'in'; SYNC.sync(true).then(() => TALLY.send()); };
    const mail = $('#accmail'); if (mail) { mail.oninput = () => { a.email = mail.value.trim(); }; mail.onkeydown = e => { if (e.key === 'Enter') send(); }; }
    press('accagree', () => { a.agree = !a.agree; if (a.err === 'agree') a.err = ''; renderAccount(); });
    press('accapple', () => { if (!a.agree) { a.err = 'agree'; return renderAccount(); } accDo(() => NET.enterApple(a.agree), inside); });
    press('accsend', send); press('accagain', send);
    const code = $('#acccode'), enter = () => { const c = code.value; accDo(() => NET.enter(a.email, c, a.agree), inside); };
    if (code) code.onkeydown = e => { if (e.key === 'Enter') enter(); };
    press('accenter', enter); press('accother', () => { a.step = 'email'; a.err = ''; renderAccount(); });
    press('acckeep', () => { a.step = 'keep'; a.err = ''; renderAccount(); }); press('accprivacy', () => { a.step = 'privacy'; renderAccount(); });
    if (a.step === 'in') SYNC.state.waiting.forEach((w, i) => press('bring' + i, () => { let ok = false; accDo(async () => { ok = await SYNC.bring(w.id); }, () => { if (!ok) notice(ui('bringNoT', { h: w.name }), ui(SYNC.state.problem === 'offline' ? 'accErr_offline' : w.why === 'away' ? 'synW_room' : 'synW_' + w.why) + '.'.repeat(SYNC.state.problem === 'offline' ? 0 : 1)); }); }));
    press('synnow', () => SYNC.push().then(() => SYNC.sync(true))); press('synask', () => { SYNC.question(true); tell(); });
    const list = () => accDo(async () => { a.list = await SYNC.earlier(); }, () => {});
    press('synearlier', () => { a.step = 'earlier'; a.list = null; a.err = ''; list(); });
    document.querySelectorAll('[data-earlier]').forEach(el => { const b = a.list[+el.dataset.earlier]; el.disabled = a.busy; el.onclick = () => askSure(ui('synGoT'), ui('synGo', { h: b.name, l: b.level, d: b.day }), ui('synGoYes'), ui('no'), () =>
      accDo(() => SYNC.goBack(b), () => { a.step = 'in'; notice(ui('synDoneT', { d: b.day }), ui('synDone', { h: b.name })); })); });
    press('accout', () => askSure(ui('accOutT'), ui('accOutText'), ui('accYes'), ui('accNo'), () => { let left = []; const out = () => { a.step = 'email'; a.agree = false; };
      accDo(async () => { left = await SYNC.ready(); if (!left.length) await SYNC.leave(); }, () => { if (!left.length) return out(); askSure(ui('accStillT'), ui('accStill', { h: left.join(', ') }), ui('accStillYes'), ui('accNo'), () => accDo(() => SYNC.leave(), out)); }); }));
    press('accdel', () => { let left = false; askSure(ui('accDeleteT'), ui('accDeleteText'), ui('accDeleteYes'), ui('no'), () => accDo(async () => { left = await NET.remove(); }, () => { a.step = 'email'; a.email = ''; a.agree = false; notice(ui('accGoneT'), ui('accGone') + (left ? ui('accGoneApple') : '')); })); });
  }

  return {
    renderAccount, privacyText, askSure, accRow, accLine, openAccount
  };
};
