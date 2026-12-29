// Reads the stories as they are now: functions in data/*.js. Tells in words what a condition, an effect or a text does.
// The words are those of the new story files (docs/story-plan.md): "flag.coffin_open and gold >= 10".
// What cannot be said in words comes back as code, marked with ‹ ›.
//
// How: the debugger of Node knows for every function where it stands and which names it uses (also "k" in f('coffin_open')).
// With that we follow the little helpers of a story file down to what they really look at.
const { Session } = require('inspector');
const acorn = require('acorn');

function reader(win) {
  const ses = new Session(); ses.connect();
  const post = (m, p) => { let r; ses.post(m, p, (e, x) => { if (e) throw new Error(m + ': ' + e.message); r = x; }); return r; };
  const urls = {}; ses.on('Debugger.scriptParsed', m => { urls[m.params.scriptId] = m.params.url; }); post('Debugger.enable');

  // ---------- functions and the names they use ----------
  const known = new WeakMap(), byPlace = new Map();
  const handle = x => { globalThis.__storymap = x; const r = post('Runtime.evaluate', { expression: 'globalThis.__storymap' }).result; delete globalThis.__storymap; return r; };
  const fnOf = (id, src) => {
    const p = post('Runtime.getProperties', { objectId: id, ownProperties: true }), get = n => (p.internalProperties.find(i => i.name === n) || {}).value;
    const at = get('[[FunctionLocation]]'), scopes = get('[[Scopes]]'), vars = {};
    if (scopes) for (const s of post('Runtime.getProperties', { objectId: scopes.objectId, ownProperties: true }).result) {
      if (!s.value || !s.value.objectId || /^(Global|Script)/.test(s.value.description)) continue;
      for (const v of post('Runtime.getProperties', { objectId: s.value.objectId, ownProperties: true }).result) if (v.value && !(v.name in vars)) vars[v.name] = v.value;
    }
    const F = { src, file: at && urls[at.value.scriptId], line: at ? at.value.lineNumber + 1 : 0, vars, cache: {} };
    try { F.ast = acorn.parseExpressionAt('(' + src + ')', 0, { ecmaVersion: 2023 }); } catch (e) { try { F.ast = acorn.parseExpressionAt('({' + src + '})', 0, { ecmaVersion: 2023 }).properties[0].value; } catch (e2) { F.ast = null; } }
    return F;
  };
  const info = f => { if (!known.has(f)) known.set(f, fnOf(handle(f).objectId, String(f))); return known.get(f); };
  const valueOf = h => JSON.parse(post('Runtime.callFunctionOn', { objectId: h.objectId, functionDeclaration: 'function () { return JSON.stringify(this); }', returnByValue: true }).result.value || 'null');

  // ---------- names ----------
  // env: { name: { hero } | { val } | { fn, } | { node, env } }
  const fromVars = F => name => {
    if (name in F.cache) return F.cache[name]; const v = F.vars[name]; let r = null;
    if (v) { if (v.type === 'function') { const k = v.objectId; r = { fn: fnOf(k, v.description) }; } else if (v.type === 'object' && v.subtype !== 'null') { try { r = { val: valueOf(v) }; } catch (e) { r = null; } } else if ('value' in v) r = { val: v.value }; else if (v.type === 'undefined') r = { val: undefined }; }
    return (F.cache[name] = r);
  };
  const HERO = { hero: true };
  const open = (F, args) => { const own = {}; F.ast.params.forEach((p, i) => { const n = p.type === 'AssignmentPattern' ? p.left : p; if (n.type === 'Identifier') own[n.name] = args[i] || (p.type === 'AssignmentPattern' ? { node: p.right, env: () => null } : { val: undefined }); }); const up = fromVars(F); return n => n in own ? own[n] : up(n); };
  const add = (env, name, v) => n => n === name ? v : env(n);
  const src = (n, env) => { void env; return n._src || code(n); };

  let depth = 0, raw = 0;
  const deep = f => { if (depth > 40) return null; depth++; try { return f(); } finally { depth--; } };

  // A plain value, or undefined when it depends on the hero.
  const NOT = Symbol('not a plain value');
  const plain = (n, env) => {
    if (!n) return undefined;
    switch (n.type) {
      case 'Bound': return plain(n.node, n.env);
      case 'Literal': return n.value;
      case 'ArrayExpression': { const a = n.elements.map(e => plain(e, env)); return a.includes(NOT) ? NOT : a; }
      case 'ObjectExpression': { const o = {}; for (const p of n.properties) { if (p.type !== 'Property' || p.computed) return NOT; const v = plain(p.value, env); if (v === NOT) return NOT; o[p.key.name || p.key.value] = v; } return o; }
      case 'TemplateLiteral': { let s = ''; for (let i = 0; i < n.quasis.length; i++) { s += n.quasis[i].value.cooked; if (i < n.expressions.length) { const v = plain(n.expressions[i], env); if (v === NOT || typeof v === 'object') return NOT; s += v; } } return s; }
      case 'UnaryExpression': { if (n.operator === 'typeof') { const x = n.argument.type === 'Identifier' && env(n.argument.name); return !x ? NOT : x.fn ? 'function' : 'val' in x ? typeof x.val : x.node ? (/Function/.test(x.node.type) ? 'function' : 'string') : NOT; } const v = plain(n.argument, env); if (v === NOT) return NOT; return n.operator === '!' ? !v : n.operator === '-' ? -v : NOT; }
      case 'BinaryExpression': { const a = plain(n.left, env), b = plain(n.right, env); if (a === NOT || b === NOT) return NOT; return { '+': () => a + b, '-': () => a - b, '*': () => a * b, '===': () => a === b, '!==': () => a !== b, '>': () => a > b, '<': () => a < b, '>=': () => a >= b, '<=': () => a <= b }[n.operator]?.() ?? NOT; }
      case 'Identifier': { if (n.name === 'undefined') return undefined; const v = env(n.name); if (!v) return n.name === 'window' && win ? win : NOT; if ('val' in v) return v.val; if (v.node) return deep(() => plain(v.node, v.env)) ?? NOT; return NOT; }
      case 'MemberExpression': { const o = plain(n.object, env); if (o === NOT || o == null) return NOT; const k = key(n, env); return k === NOT ? NOT : typeof o[k] === 'function' ? NOT : k in Object(o) ? o[k] : NOT; }
      case 'ConditionalExpression': { const t = plain(n.test, env); return t === NOT ? NOT : plain(t ? n.consequent : n.alternate, env); }
      case 'LogicalExpression': { const a = plain(n.left, env); if (a === NOT) return NOT; return n.operator === '&&' ? (a ? plain(n.right, env) : a) : n.operator === '||' ? (a || plain(n.right, env)) : a ?? plain(n.right, env); }
    }
    return NOT;
  };
  const key = (n, env) => n.computed ? plain(n.property, env) : n.property.name;

  // The place on the hero: S.flags.x -> ['flags', 'x']. (S.flags.x || 0) is the same place.
  const place = (n, env) => {
    if (!n) return null;
    switch (n.type) {
      case 'Bound': return place(n.node, n.env);
      case 'ChainExpression': return place(n.expression, env);
      case 'Identifier': { const v = env(n.name); if (!v) return n.name === 'S' ? [] : null; if (v.hero) return []; return v.node ? deep(() => place(v.node, v.env)) : null; }
      case 'MemberExpression': { const o = place(n.object, env); if (!o) return null; const k = key(n, env); return k === NOT ? null : [...o, k]; }
      case 'LogicalExpression': if (n.operator !== '&&') { const r = plain(n.right, env); if (r === 0 || r === '' || r === null || r === false || (r && typeof r === 'object' && !Object.keys(r).length)) return place(n.left, env); } return null;
      case 'CallExpression': { const c = inline(n, env); return c ? deep(() => place(c.node, c.env)) : null; }
    }
    return null;
  };
  const TIME = ['morning', 'midday', 'evening', 'night'];
  const say = p => {
    const [a, ...r] = p, b = r.join('.');
    if (!p.length) return 'hero';
    if (a === 'flags') return r.length ? 'flag.' + b : 'flags'; if (a === 'quests') return 'quest.' + b; if (a === 'items') return 'item.' + b; if (a === 'mats') return 'material.' + b;
    if (a === 'rep') return 'rep.' + b; if (a === 'skills') return 'skill.' + b; if (a === 'recipes') return 'recipe.' + b; if (a === 'hp') return 'health'; if (a === 'baseHp') return 'max_health';
    if (a === 'stats' && b) return b; if (a === 'time' && b === 'phase') return 'time'; if (a === 'time' && b === 'day') return 'day'; if (a === 'cls') return 'class'; if (a === 'bg') return 'background';
    return p.join('.');
  };
  const heard = { reads: new Set(), sets: new Set() };
  const read = p => { if (p && p[0] === 'flags' && p.length > 1) heard.reads.add(p[1]); return p; };

  // A call to a helper of the story itself: its body, with the arguments filled in.
  const callee = (n, env) => {
    const c = n.callee; if (c.type === 'Identifier') { const v = env(c.name); if (v && v.fn) return v.fn; if (v && v.node && /Function/.test(v.node.type)) return { ast: v.node, vars: {}, cache: {}, env: v.env }; return null; }
    if (/Function/.test(c.type)) return { ast: c, vars: {}, cache: {}, env };
    if (c.type === 'CallExpression') { const x = inline(c, env); return x && /Function/.test(x.node.type) ? { ast: x.node, vars: {}, cache: {}, env: x.env } : null; }
    return null;
  };
  const argOf = (a, env) => { const p = a.type === 'Identifier' && (env(a.name) || (a.name === 'S' ? HERO : null)); return p || (/Function/.test(a.type) ? { node: a, env } : { node: a, env }); };
  const enter = (F, args) => F.env ? (() => { const own = {}; F.ast.params.forEach((p, i) => { if (p.type === 'Identifier') own[p.name] = args[i] || { val: undefined }; }); return n => n in own ? own[n] : F.env(n); })() : open(F, args);
  const inline = (n, env) => { const F = callee(n, env); if (!F || !F.ast || !/Function/.test(F.ast.type)) return null; return result(F.ast.body, enter(F, n.arguments.map(a => argOf(a, env)))); };
  // What a function gives back, as one expression.
  const result = (body, env) => {
    if (body.type !== 'BlockStatement') return { node: body, env };
    const go = (list, e) => {
      for (let i = 0; i < list.length; i++) { const s = list[i];
        if (s.type === 'VariableDeclaration') { for (const d of s.declarations) { if (d.id.type !== 'Identifier') return null; e = add(e, d.id.name, d.init ? { node: d.init, env: e } : { val: undefined }); } continue; }
        if (s.type === 'ReturnStatement') return { type: 'Bound', node: s.argument || { type: 'Identifier', name: 'undefined' }, env: e };
        if (s.type === 'IfStatement' && !s.alternate) { const x = s.consequent.type === 'BlockStatement' && s.consequent.body.length === 1 ? s.consequent.body[0] : s.consequent, a = x.type === 'ExpressionStatement' && x.expression; if (a && a.type === 'AssignmentExpression' && a.operator === '+=' && a.left.type === 'Identifier') { const now = e; e = add(e, a.left.name, { node: { type: 'BinaryExpression', operator: '+', left: { type: 'Bound', node: a.left, env: now }, right: { type: 'ConditionalExpression', test: s.test, consequent: a.right, alternate: { type: 'Literal', value: '', raw: "''" } } }, env: now }); continue; } }
        if (s.type === 'IfStatement') { const yes = go(s.consequent.type === 'BlockStatement' ? s.consequent.body : [s.consequent], e), rest = s.alternate ? go(s.alternate.type === 'BlockStatement' ? s.alternate.body : [s.alternate], e) : go(list.slice(i + 1), e); if (!yes || !rest) return null; return { type: 'Bound', env: e, node: { type: 'ConditionalExpression', test: s.test, consequent: yes, alternate: rest } }; }
        if (s.type === 'EmptyStatement') continue;
        // let t = '…'; if (…) t += '…';
        const more = x => x.type === 'BlockStatement' && x.body.length === 1 ? more(x.body[0]) : x.type === 'ExpressionStatement' && x.expression.type === 'AssignmentExpression' && x.expression.left.type === 'Identifier' ? x.expression : null;
        const m = more(s); if (m) { const now = e; e = add(e, m.left.name, m.operator === '+=' ? { node: { type: 'BinaryExpression', operator: '+', left: { type: 'Bound', node: m.left, env: now }, right: m.right }, env: now } : { node: m.right, env: now }); continue; }
        return null; }
      return null;
    };
    const r = go(body.body, env); return r ? { node: r, env } : null;
  };

  // ---------- conditions ----------
  const wrap = (c, p) => c.p < p ? `(${c.t})` : c.t;      // or 1, and 2, not 3, the rest 4
  const T = (t, p = 4) => ({ t, p }), odd = (n, env) => { if (/^\(?(present|holder)\(S\)/.test(src(n, env))) return T('crew is here'); raw++; return T('‹' + src(n, env).slice(0, 160) + '›'); };
  const both = (a, b, op) => { const p = op === 'and' ? 2 : 1, no = op === 'and' ? 'never' : 'always', yes = op === 'and' ? 'always' : 'never'; if (a.t === no || b.t === no) return T(no); if (a.t === yes) return b; if (b.t === yes) return a; if (a.t === b.t) return a; return T(`${wrap(a, p)} ${op} ${wrap(b, p)}`, p); };
  const not = c => c.t === 'always' ? T('never') : c.t === 'never' ? T('always') : c.t.startsWith('not ') && c.p === 3 ? T(c.t.slice(4)) : / is started$/.test(c.t) && c.p === 4 ? T(c.t.replace(' is started', ' is not started')) : T('not ' + wrap(c, 3), 3);
  const words = s => s.replace(/([A-Z])/g, ' $1').toLowerCase();
  const ASK = {      // what the engine can be asked: H.isNight(S)
    isNight: () => 'night', knows: a => 'recipe.' + a[1], written: a => `chapter ${a[0]} exists`, inCrew: a => `${a[1]} in crew`, crewWith: a => `crew has ${a[1]}`, tradeClosed: () => 'trade is closed', maxhp: () => 'max_health', seatFree: () => 'free seat on the cart', cartDamaged: () => 'cart is damaged',
    craftLevel: a => `craft_level.${a[1]}`, present: () => 'crew here'
  };
  const args = (n, env) => n.arguments.map(a => { const p = place(a, env); if (p) return p.length ? say(p) : 'S'; const v = plain(a, env); return v === NOT ? (/Template|Identifier/.test(a.type) && parts(a, env).some(x => typeof x === 'string') ? parts(a, env).map(x => typeof x === 'string' ? x : '…').join('') : amount(a, env)) : typeof v === 'object' ? JSON.stringify(v) : String(v); });
  const engine = (n, env) => { const c = n.callee; if (c.type !== 'MemberExpression' || c.computed) return null; const o = c.object; return (o.type === 'Identifier' && o.name === 'H' && !(env('H') && env('H').hero)) || (o.type === 'MemberExpression' && o.property.name === 'H') ? c.property.name : null; };
  const cond = (n, env) => deep(() => {
    if (!n) return T('never');
    const v = plain(n, env); if (v !== NOT) return T(v && !(Array.isArray(v) && false) ? 'always' : 'never');
    switch (n.type) {
      case 'Bound': return cond(n.node, n.env);
      case 'UnaryExpression': if (n.operator === '!') return not(cond(n.argument, env)); break;
      case 'LogicalExpression': { const p = place(n, env); if (p && p.length) break; if (n.operator !== '??') return both(cond(n.left, env), cond(n.right, env), n.operator === '&&' ? 'and' : 'or'); break; }
      case 'ConditionalExpression': { const t = cond(n.test, env), a = cond(n.consequent, env), b = cond(n.alternate, env); return both(both(t, a, 'and'), both(not(t), b, 'and'), 'or'); }
      case 'BinaryExpression': return compare(n, env);
      case 'CallExpression': {
        const e = engine(n, env); if (e) return T(ASK[e] ? ASK[e](args(n, env)) : `${words(e)}${args(n, env).filter(x => x !== 'S').length ? `(${args(n, env).filter(x => x !== 'S').join(', ')})` : ''}`);
        const list = listCall(n, env); if (list) return list;
        const c = inline(n, env); if (c) return cond(c.node, c.env); break; }
    }
    const p = read(place(n, env));
    if (p && p.length) { if (p[0] === 'quests' && p.length === 2) return T(`quest.${p[1]} is started`); return T(say(p)); }
    if (n.type === 'Identifier') { const x = env(n.name); if (x && (x.fn || (x.node && /Function/.test(x.node.type)))) return T('always'); if (x && x.node) return cond(x.node, x.env); }
    if (n.type === 'MemberExpression' && !n.computed && n.property.name === 'length') return T(amount(n, env) + ' > 0');
    return odd(n, env);
  }) || T('…');
  // S.perks.includes('x'), ['a', 'b'].some(k => S.flags[k]), window.H checks...
  const listCall = (n, env) => {
    const c = n.callee; if (c.type !== 'MemberExpression' || c.computed) return null; const how = c.property.name, f = n.arguments[0];
    if (how === 'includes') { const p = place(c.object, env), v = plain(f, env); if (p && v !== NOT) { read(p); return T(p[0] === 'perks' ? 'learned.' + v : `${say(p)} has ${v}`); }
      const l = plain(c.object, env), q = read(place(f, env)); if (l !== NOT && q) return T(l.map(x => `${say(q)} is ${quoted(x)}`).join(' or '), l.length > 1 ? 1 : 4); }
    if (how === 'find' && f && /Function/.test(f.type)) { const l = plain(c.object, env); if (Array.isArray(l)) return l.map(x => { const F = result(f.body, add(env, f.params[0].name, { val: x })); return F ? cond(F.node, F.env) : odd(f, env); }).reduce((a, b) => both(a, b, 'or'), T('never')); }
    if (['some', 'every'].includes(how) && f && /Function/.test(f.type)) { const l = plain(c.object, env); if (Array.isArray(l)) { const r = l.map(x => { const F = result(f.body, add(env, f.params[0].name, { val: x })); return F ? cond(F.node, F.env) : odd(f, env); }); return r.reduce((a, b) => both(a, b, how === 'some' ? 'or' : 'and'), T(how === 'some' ? 'never' : 'always')); } 
      const who = code(f.body).match(/^m\.(id|role) === (\w+|'\w+') && !m\.away$/); if (how === 'some' && who && place(c.object, env)?.[0] === 'crew') { const v = who[2][0] === "'" ? who[2].slice(1, -1) : plain({ type: 'Identifier', name: who[2] }, env); if (v !== NOT) return T(`${v} is here`); }
      const p = place(c.object, env); if (p) { const F = f.params[0] && result(f.body, add(env, f.params[0].name, { member: say(p) })); return T(`${how === 'some' ? 'someone' : 'everyone'} in ${say(p)}: ${F ? code(f.body, true) : '…'}`); } }
    return null;
  };
  // A number or a word of the hero, for the left or the right side of a comparison.
  const amount = (n, env) => deep(() => {
    const v = plain(n, env); if (v !== NOT) return typeof v === 'string' ? v : JSON.stringify(v) ?? 'nothing';
    const p = read(place(n, env)); if (p) return say(p);
    if (n.type === 'Bound') return amount(n.node, n.env);
    if (n.type === 'Identifier') { const x = env(n.name); if (x && x.node) return amount(x.node, x.env); }
    if (n.type === 'BinaryExpression') return `${amount(n.left, env)} ${n.operator} ${amount(n.right, env)}`;
    if (n.type === 'ConditionalExpression') { const a = amount(n.consequent, env), b = amount(n.alternate, env), t = cond(n.test, env); return b === '0' ? `${a} if ${t.t}` : `${a} if ${t.t}, else ${b}`; }
    if (n.type === 'UnaryExpression' && n.operator === '!') return cond(n, env).t;
    if (n.type === 'LogicalExpression' && n.operator !== '&&' && plain(n.right, env) !== NOT && place(n.left, env)) return say(read(place(n.left, env)));   // the usual value goes without saying
    if (n.type === 'LogicalExpression') return amount(n.left, env) + (n.operator === '&&' ? ' and ' : ' or ') + amount(n.right, env);
    if (n.type === 'MemberExpression' && !n.computed && n.property.name === 'length') { const o = n.object; if (o.type === 'CallExpression' && o.callee.type === 'MemberExpression' && o.callee.property.name === 'filter') { const l = plain(o.callee.object, env), f = o.arguments[0]; if (Array.isArray(l) && /Function/.test(f.type)) return 'number of [' + l.map(x => { const F = result(f.body, add(env, f.params[0].name, { val: x })); return F ? cond(F.node, F.env).t : '…'; }).join(', ') + ']'; } return 'number of ' + amount(o, env); }
    if (n.type === 'CallExpression') { const e = engine(n, env); if (e) return ASK[e] ? ASK[e](args(n, env)) : words(e) + (args(n, env).filter(x => x !== 'S').length ? `(${args(n, env).filter(x => x !== 'S').join(', ')})` : '');
      const m = n.callee; if (m.type === 'MemberExpression' && m.object.type === 'Identifier' && m.object.name === 'Math') { if (['round', 'floor', 'ceil'].includes(m.property.name)) return amount(n.arguments[0], env); if (m.property.name === 'random') return 'chance'; return `${m.property.name}(${n.arguments.map(a => amount(a, env)).join(', ')})`; }
      if (!(m.type === 'MemberExpression' && m.property.name === 'find')) { const l = listCall(n, env); if (l) return l.t; }
      const c = inline(n, env); if (c) return amount(c.node, c.env); }
    if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.property.name === 'find') { const l = plain(n.callee.object, env); if (Array.isArray(l)) return `(one of ${l.join(', ')})`; }
    if (/^(m|x)\.name$/.test(code(n))) return 'name of your crew member';
    if (/^(typeof window|window)/.test(code(n))) return code(n);
    raw++; return '‹' + src(n, env).slice(0, 120) + '›';
  }) || '…';
  const group = t => / if /.test(t) ? `(${t})` : t, quoted = v => typeof v === 'string' && !/^[\w-]+$/.test(v) ? `"${v}"` : String(v);   // "The True Light"
  const compare = (n, env) => {
    if (n.left.type === 'LogicalExpression' && n.left.operator === '||' && plain(n.left.right, env) !== NOT && plain(n.left.right, env) !== plain(n.right, env) && place(n.left.left, env)) return compare(Object.assign({}, n, { left: n.left.left }), env);
    const eq = n.operator === '===' || n.operator === '==', ne = n.operator === '!==' || n.operator === '!=';
    if (!eq && !ne && !['>', '<', '>=', '<='].includes(n.operator)) return T(amount(n, env));
    const p = read(place(n.left, env)), v = plain(n.right, env); let r;
    if (p && p[0] === 'time' && p[1] === 'phase' && typeof v === 'number') r = eq || ne ? T(TIME[v]) : T(`time ${n.operator} ${TIME[v]}`);
    else if (p && p[0] === 'items' && n.operator === '>' && v === 0) return T('item.' + p[1]);
    else if (p && p[0] === 'items' && n.operator === '>=' && v === 1) return T('item.' + p[1]);
    else if ((eq || ne) && v == null) { const c = p ? T(p[0] === 'quests' ? `quest.${p[1]} is started` : say(p)) : cond(n.left, env); return eq ? not(c) : c; }
    else if (eq || ne) r = T(`${group(amount(n.left, env))} is ${v !== NOT ? quoted(v) : group(amount(n.right, env))}`);
    else { const l = group(amount(n.left, env)), q = group(amount(n.right, env)); if (l === 'number of crew' && ((n.operator === '>' && q === '0') || (n.operator === '>=' && q === '1'))) return T('crew'); return T(`${l} ${n.operator} ${q}`); }
    return ne ? not(r) : r;
  };

  // ---------- effects ----------
  // A list of words, and { if, then, else } for what happens only sometimes.
  const sign = (p, op, a) => /^[\d.]+$/.test(a) ? `${p} ${op === '-' ? '−' : '+'}${a}` : `${p} ${op === '-' ? '−' : '+'} (${a})`;
  const n1 = a => a === undefined || a === 'undefined' ? '1' : a;
  const DO = {
    quest: a => `quest.${a[1]} → ${a[2]}`, give: a => `item.${a[1]} +${n1(a[2])}`, take: a => `item.${a[1]} −${n1(a[2])}`, giveMat: a => `material.${a[1]} +${n1(a[2])}`, addXp: a => `xp +${a[1]}`, learn: a => `recipe.${a[1]} learned`,
    addCard: a => `card in the deck: ${a[1]}`, addCondition: a => `condition: ${a[1]}`, rest: () => 'rest', sleep: () => 'sleep', deckAdd: a => `event back in the ${a[1]} deck: ${a[2]}`
  };
  const IGNORE = p => p && p.length && (p[0] === 'chronicle' || (p.length === 1 && ['flags', 'quests', 'stats', 'tavern', 'cool', 'sore'].includes(p[0])));
  const doList = (list, env) => {
    const out = []; let e = env;
    for (let i = 0; i < list.length; i++) { const s = list[i];
      if (s.type === 'VariableDeclaration') { for (const d of s.declarations) if (d.id.type === 'Identifier') e = add(e, d.id.name, d.init ? { node: d.init, env: e } : { val: undefined }); continue; }
      if (s.type === 'FunctionDeclaration' || s.type === 'EmptyStatement') continue;
      if (s.type === 'ReturnStatement') { if (s.argument) out.push(...act(s.argument, e, true)); return { out, stop: true }; }
      if (s.type === 'IfStatement') { const c = cond(s.test, e), yes = doList(s.consequent.type === 'BlockStatement' ? s.consequent.body : [s.consequent], e), no = s.alternate ? doList(s.alternate.type === 'BlockStatement' ? s.alternate.body : [s.alternate], e) : { out: [] };
        if (yes.stop && !no.stop) { const rest = doList(list.slice(i + 1), e); branch(out, c, yes.out, [...no.out, ...rest.out]); return { out, stop: rest.stop }; }
        branch(out, c, yes.out, no.out); continue; }
      if (s.type === 'ExpressionStatement') { out.push(...act(s.expression, e)); continue; }
      if (s.type === 'BlockStatement') { out.push(...doList(s.body, e).out); continue; }
      if (s.type === 'ForOfStatement') { const l = plain(s.right, e), v = s.left.declarations && s.left.declarations[0].id.name; if (Array.isArray(l) && v) { for (const x of l) out.push(...doList(s.body.type === 'BlockStatement' ? s.body.body : [s.body], add(e, v, { val: x })).out); continue; } }
      raw++; out.push('‹' + src(s, e).slice(0, 200) + '›');
    }
    return { out, stop: false };
  };
  const branch = (out, c, yes, no) => { if (c.t === 'always') return out.push(...yes); if (c.t === 'never') return out.push(...no); if (!yes.length && !no.length) return; if (!yes.length) return out.push({ if: not(c).t, then: no }); out.push(Object.assign({ if: c.t, then: yes }, no.length ? { else: no } : {})); };
  const act = (n, env, last) => deep(() => {
    if (n.type === 'Bound') return act(n.node, n.env, last);
    if (n.type === 'SequenceExpression') return n.expressions.flatMap(x => act(x, env));
    if (n.type === 'ConditionalExpression') { const o = []; branch(o, cond(n.test, env), act(n.consequent, env, last), act(n.alternate, env, last)); return o; }
    if (n.type === 'LogicalExpression') { const o = []; branch(o, n.operator === '&&' ? cond(n.left, env) : not(cond(n.left, env)), act(n.right, env, last), []); return o; }
    if (n.type === 'AssignmentExpression' || n.type === 'UpdateExpression') return assign(n, env);
    if (n.type === 'UnaryExpression' && n.operator === 'delete') { const p = place(n.argument, env); if (p) { if (p[0] === 'flags') heard.sets.add(p[1]); return [`${say(p)} off`]; } }
    if (n.type === 'CallExpression') {
      const e = engine(n, env); if (e) { const a = args(n, env); return [DO[e] ? DO[e](a) : words(e) + (a.filter(x => x !== 'S').length ? `: ${a.filter(x => x !== 'S').join(', ')}` : '')]; }
      const m = n.callee; if (m.type === 'MemberExpression' && !m.computed) { const f = n.arguments[0];
        if (m.property.name === 'forEach' && f && /Function/.test(f.type)) { const l = plain(m.object, env); if (Array.isArray(l)) return l.flatMap(x => { const v = f.params[0]; const e2 = v.type === 'ArrayPattern' ? n2 => { const i = v.elements.findIndex(z => z && z.name === n2); return i > -1 ? { val: x[i] } : env(n2); } : add(env, v.name, { val: x }); return f.body.type === 'BlockStatement' ? doList(f.body.body, e2).out : act(f.body, e2); });
          const p = place(m.object, env); if (p) return [`for everyone in ${say(p)}: ${code(f.body, true).slice(0, 120)}`]; }
        if (m.property.name === 'push') { const p = place(m.object, env); if (p) return p[0] === 'notes' || p[0] === 'fell' ? [] : [`${say(p)} + ${args(n, env).join(', ').slice(0, 80)}`]; } }
      const F = callee(n, env); if (F && F.ast) { const e2 = enter(F, n.arguments.map(a => argOf(a, env))); return F.ast.body.type === 'BlockStatement' ? doList(F.ast.body.body, e2).out : act(F.ast.body, e2, last); }
    }
    if (last || plain(n, env) !== NOT || n.type === 'Identifier') return [];
    raw++; return ['‹' + src(n, env).slice(0, 200) + '›'];
  }) || [];
  const assign = (n, env) => {
    const left = n.type === 'UpdateExpression' ? n.argument : n.left, p = place(left, env);
    if (!p || !p.length) { raw++; return ['‹' + src(n, env).slice(0, 200) + '›']; }
    if (IGNORE(p)) return [];
    if (p[0] === 'flags') heard.sets.add(p[1]);
    const name = say(p); if (n.type === 'UpdateExpression') return [`${name} ${n.operator === '++' ? '+1' : '−1'}`];
    if (name === 'health' && n.operator === '-=') return [`damage ${amount(n.right, env)}`];   // can knock you down; Math.max(1, ...) cannot
    if (n.operator === '+=' || n.operator === '-=') return [sign(name, n.operator[0], amount(n.right, env))];
    let r = n.right; while (r.type === 'CallExpression' && r.callee.type === 'MemberExpression' && r.callee.object.name === 'Math' && ['max', 'min'].includes(r.callee.property.name)) { const inner = r.arguments.find(a => { const x = a.type === 'BinaryExpression' ? place(a.left, env) : null; return x && x.join() === p.join(); }); if (!inner) break; r = inner; }
    if (r.type === 'BinaryExpression' && '+-'.includes(r.operator)) { const x = place(r.left, env); if (x && x.join() === p.join()) return [sign(name, r.operator, amount(r.right, env))]; }
    const v = plain(r, env);
    if (v === true) return [p[0] === 'conditions' ? 'condition: ' + p[1] : name]; if (v === false || v === null || v === undefined) return [`${name} off`];
    if (v !== NOT) return [`${name} = ${typeof v === 'object' ? JSON.stringify(v).slice(0, 100) : v}`];
    if (r.type === 'LogicalExpression' && place(r, env)) return [];
    if (r.type === 'UnaryExpression' && r.operator === '!') { const c = cond(r, env); return [`${name} if ${c.t}`]; }
    if (r.type === 'AssignmentExpression') return [...assign(r, env), `${name} the same`];
    return [`${name} = ${amount(r, env)}`];
  };

  const nice = a => /^(m|x|holder\(S\).*|present\(S\).*)\.name$/.test(a.replace(/[‹›]/g, '')) ? 'name of your crew member' : a.replace(/window\.WORLD\.places\[S\.place( \|\| 'ysmund')?\]\.(\w+)/g, (_, x, k) => k === 'hub' ? 'the town you are in' : k + ' of the town');
  // ---------- texts ----------
  const ladder = l => l.reduceRight((rest, x) => [rest.length ? Object.assign(x, { else: rest }) : x], []);   // one of these
  // A list of strings, { if, then, else } and { slot } for a name or a number that is filled in.
  const parts = (n, env) => deep(() => {
    if (!n) return [];
    const v = plain(n, env); if (v !== NOT) return v == null || v === false || v === '' ? [] : [String(v)];
    switch (n.type) {
      case 'Bound': return parts(n.node, n.env);
      case 'TemplateLiteral': return n.quasis.flatMap((q, i) => [...(q.value.cooked ? [q.value.cooked] : []), ...(i < n.expressions.length ? parts(n.expressions[i], env) : [])]);
      case 'BinaryExpression': if (n.operator === '+') return [...parts(n.left, env), ...parts(n.right, env)]; break;
      case 'ConditionalExpression': { const c = cond(n.test, env), a = parts(n.consequent, env), b = parts(n.alternate, env); if (c.t === 'always') return a; if (c.t === 'never') return b; return a.length || b.length ? [a.length ? Object.assign({ if: c.t, then: a }, b.length ? { else: b } : {}) : { if: not(c).t, then: b }] : []; }
      case 'LogicalExpression': if (n.operator === '&&') { const c = cond(n.left, env); return [{ if: c.t, then: parts(n.right, env) }]; } if (!place(n, env)) { const a = parts(n.left, env); let x = a.length === 1 && a[0].if ? a[0] : null; if (x) { while (x.else && x.else.length === 1 && x.else[0].if) x = x.else[0]; if (!x.else) x.else = parts(n.right, env); } return a; } break;
      case 'Identifier': { const x = env(n.name); if (x && x.node) return parts(x.node, x.env); break; }
      case 'MemberExpression': if (n.computed) { const o = n.object, q = n.property, at = read(place(q, env) || (q.type === 'LogicalExpression' && place(q.left, env))), p = at || o.type === 'ObjectExpression', name = at ? say(at) : o.type === 'ObjectExpression' ? amount(n.property, env) : ''; if (p && o.type === 'ObjectExpression') return ladder(o.properties.map(q => ({ if: `${name} is ${quoted(q.key.name || q.key.value)}`, then: parts(/Function/.test(q.value.type) ? (result(q.value.body, env) || {}).node : q.value, env) })));
          const l = plain(o, env); if (p && l !== NOT && l) return Object.keys(l).filter(k => typeof l[k] === 'string').slice(0, 12).map(k => ({ if: `${name} is ${quoted(k)}`, then: [l[k]] })).reduceRight((rest, x) => [rest.length ? Object.assign(x, { else: rest }) : x], []); } break;
      case 'ArrayExpression': return n.elements.flatMap(x => parts(x, env));
      case 'CallExpression': { const m = n.callee; if (m.type === 'MemberExpression' && !m.computed && ['join', 'filter'].includes(m.property.name)) { let a = m.object; while (a.type === 'CallExpression' && a.callee.type === 'MemberExpression' && a.callee.property.name === 'filter') a = a.callee.object; if (a.type === 'ArrayExpression') return parts(a, env); }
        const c = inline(n, env); if (c) return parts(c.node, c.env); const e = engine(n, env); if (e) { if (e === 'crewName') return [{ slot: 'name of your ' + args(n, env)[1] }]; if (e === 'esc') return parts(n.arguments[0], env); return [{ slot: words(e) + (args(n, env).filter(x => x !== 'S').length ? ' ' + args(n, env).filter(x => x !== 'S').join(', ') : '') }]; } break; }
    }
    const p = place(n, env); if (p) return [{ slot: say(p) }];
    const a = nice(amount(n, env)); return [{ slot: a.replace(/[‹›]/g, '') }];
  }) || [];

  const run = (f, how) => { raw = 0; heard.reads = new Set(); heard.sets = new Set(); const F = info(f); if (!F.ast || !/Function/.test(F.ast.type)) return { value: null, raw: 1, reads: [], sets: [], file: F.file, line: F.line }; let value; try { value = how(F); } catch (e) { value = null; raw++; } return { value, raw, reads: [...heard.reads], sets: [...heard.sets], file: F.file, line: F.line, src: F.src }; };
  const bind = F => open(F, [HERO]);
  return {
    where: f => { const F = info(f); return { file: F.file, line: F.line }; },
    condition: f => run(f, F => { const r = result(F.ast.body, bind(F)); return r ? cond(r.node, r.env).t : (raw++, '‹' + F.src.slice(0, 200) + '›'); }),
    amount: f => run(f, F => { const r = result(F.ast.body, bind(F)); return r ? amount(r.node, r.env) : (raw++, '‹' + F.src.slice(0, 200) + '›'); }),
    effect: f => run(f, F => F.ast.body.type === 'BlockStatement' ? doList(F.ast.body.body, bind(F)).out : act(F.ast.body, bind(F))),
    text: f => run(f, F => { const r = result(F.ast.body, bind(F)); if (r) return parts(r.node, r.env); raw++; return [{ slot: 'code' }]; }),
    close: () => ses.disconnect()
  };
}

// Back from a parsed piece to readable code, for what has no words.
function code(n, short) {
  const c = x => code(x, short);
  if (!n) return '';
  switch (n.type) {
    case 'Bound': return c(n.node);
    case 'Identifier': return n.name; case 'Literal': return n.raw; case 'MemberExpression': return n.computed ? `${c(n.object)}[${c(n.property)}]` : `${c(n.object)}.${n.property.name}`;
    case 'CallExpression': return `${c(n.callee)}(${n.arguments.map(c).join(', ')})`; case 'UnaryExpression': return n.operator + (/[a-z]/.test(n.operator) ? ' ' : '') + c(n.argument); case 'UpdateExpression': return c(n.argument) + n.operator;
    case 'BinaryExpression': case 'LogicalExpression': return `${c(n.left)} ${n.operator} ${c(n.right)}`; case 'AssignmentExpression': return `${c(n.left)} ${n.operator} ${c(n.right)}`;
    case 'ConditionalExpression': return `${c(n.test)} ? ${c(n.consequent)} : ${c(n.alternate)}`; case 'ArrayExpression': return `[${n.elements.map(c).join(', ')}]`; case 'ObjectExpression': return `{ ${n.properties.map(p => p.type === 'SpreadElement' ? '...' + c(p.argument) : p.shorthand ? p.key.name : `${c(p.key)}: ${c(p.value)}`).join(', ')} }`;
    case 'TemplateLiteral': return '`' + n.quasis.map((q, i) => q.value.raw + (i < n.expressions.length ? '${' + c(n.expressions[i]) + '}' : '')).join('') + '`';
    case 'ArrowFunctionExpression': return `${n.params.map(c).join(', ')} => ${c(n.body)}`; case 'BlockStatement': return `{ ${n.body.map(c).join(' ')} }`; case 'ExpressionStatement': return c(n.expression) + ';'; case 'ReturnStatement': return `return ${c(n.argument)};`;
    case 'VariableDeclaration': return `${n.kind} ${n.declarations.map(d => c(d.id) + (d.init ? ' = ' + c(d.init) : '')).join(', ')};`; case 'IfStatement': return `if (${c(n.test)}) ${c(n.consequent)}${n.alternate ? ' else ' + c(n.alternate) : ''}`;
    case 'ChainExpression': return c(n.expression); case 'NewExpression': return `new ${c(n.callee)}(…)`; case 'SpreadElement': return '...' + c(n.argument); case 'ArrayPattern': return `[${n.elements.map(c).join(', ')}]`; case 'ObjectPattern': return `{ ${n.properties.map(p => p.key ? p.key.name : '…').join(', ')} }`; case 'AssignmentPattern': return `${c(n.left)} = ${c(n.right)}`;
    case 'ForOfStatement': return `for (${c(n.left)} of ${c(n.right)}) ${c(n.body)}`; case 'ForInStatement': return `for (${c(n.left)} in ${c(n.right)}) ${c(n.body)}`;
  }
  return '…';
}
module.exports = { reader };
