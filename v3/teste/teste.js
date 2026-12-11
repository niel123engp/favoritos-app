// Teste do app v3 fora do ar: serve a pasta, troca a resposta do robô por dados de mentira e confere as telas.
// Uso: node v3/teste/teste.js [pasta-para-prints]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..', '..'), SAIDA = process.argv[2] || '';
const z = (n) => String(n).padStart(2, '0');
const br = new Date(Date.now() - 3 * 3600e3), iso = br.toISOString().slice(0, 10), agora = br.getUTCHours() * 60 + br.getUTCMinutes();
const hora = (min) => { const m = Math.min(agora + min, 23 * 60 + 59); return z(Math.floor(m / 60)) + ':' + z(m % 60); };
const lido = z(br.getUTCDate()) + '/' + z(br.getUTCMonth() + 1) + '/' + br.getUTCFullYear() + ' ' + z(br.getUTCHours()) + ':' + z(br.getUTCMinutes());
function jogo(id, min, casa, fora, liga, co, extra) {
  const best = Object.entries(co).sort((a, b) => b[1] - a[1])[0], med = Object.values(co).sort((a, b) => a - b)[Math.floor(Object.keys(co).length / 2)];
  const pv = 1 / med / 1.05, emp = { id: 'emp', txt: 'Empate', odd: 6.2, casaAposta: '1xBit', co: { '1xBit': 6.2 } }, zb = { id: 'z', txt: fora + ' vence', odd: 11, casaAposta: 'Stake', co: { Stake: 11 } };
  // empate e zebra com odd que fecha a margem em ~5%
  const resto = 1.05 - 1 / med; emp.odd = +(1 / (resto * 0.6)).toFixed(2); emp.co = { '1xBit': emp.odd }; zb.odd = +(1 / (resto * 0.4)).toFixed(2); zb.co = { Stake: zb.odd };
  return Object.assign({ id, dia: iso.slice(8), hora: hora(min), liga, casa, fora, favorito: casa, lado: 'casa', placar: '', res: '', comecou: false,
    g: { fid: id, mercados: [{ id: 'v', txt: casa + ' vence', p: +pv.toFixed(3), odd: best[1], casaAposta: best[0], co, lidoUlt: lido, link: 'https://stake.com/pt/sports/soccer/' + id }, emp, zb] } }, extra || {});
}
function dados(mod) {
  const hoje = [
    jogo('a', 60, 'Leverkusen', 'Köln', 'Bundesliga', { Stake: 1.24, '1xBit': 1.22, Parimatch: 1.21 }),
    jogo('b', 150, 'Barcelona', 'Elche', 'LaLiga', { Stake: 1.21, '1xBit': 1.21, Parimatch: 1.20 }),
    jogo('c', 180, 'Fenerbahçe', 'Erzurum', 'Süper Lig', { Stake: 1.20, '1xBit': 1.22 }),
    jogo('d', 240, 'Napoli', 'Lecce', 'Serie A', { Stake: 1.19, '1xBit': 1.19 }),
    jogo('e', 90, 'Arsenal', 'Burnley', 'Premier League', { Stake: 1.12, '1xBit': 1.13 }),      // odd baixa demais: não entra
    jogo('f', 120, 'Porto', 'Braga', 'Liga Portugal', { Stake: 1.62, '1xBit': 1.65 }),          // odd alta demais: não entra
    jogo('g', 200, 'Ajax', 'Zwolle', 'Eredivisie', { Stake: 1.25, '1xBit': 1.26 }, {}),         // motor veta (p baixo), ajustado abaixo
    jogo('h', -30, 'PSV', 'Twente', 'Eredivisie', { Stake: 1.22, '1xBit': 1.23 }),              // já começou: não entra
  ];
  hoje[6].g.mercados[0].p = 0.60;
  const D = { ok: true, versao: 'teste', iso, geradoMs: Date.now(), geradoEm: z(br.getUTCDate()) + '/' + z(br.getUTCMonth() + 1) + ' ' + z(br.getUTCHours()) + ':' + z(br.getUTCMinutes()), hoje, proximo: [], conferencia: [],
    casasLink: { 'Leverkusen x Köln': { Stake: 'https://stake.com/pt/jogo-a' } },
    superodds: { ofertas: [{ ver: 'vale', ms: Date.now() + 3600e3, site: 'Stake', hora: hora(60), casa: 'Inter', fora: 'Genoa', mercado: 'Resultado', opcao: 'Inter', odd: 1.45, justa: 1.36, link: 'https://stake.com/pt/x' }] } };
  if (mod === 'velho') D.geradoMs = Date.now() - 5 * 3600e3;
  if (mod === 'vazio') { D.hoje = hoje.slice(4); D.superodds = null; }
  if (mod === 'depois') { hoje[0].comecou = true; hoje[0].res = 'G'; hoje[0].placar = '2x0'; hoje[1].comecou = true; hoje[1].res = 'G'; hoje[1].placar = '3x1'; hoje[2].comecou = true; hoje[2].res = 'R'; hoje[2].placar = '0x1'; hoje[3].comecou = true; hoje[3].res = 'G'; hoje[3].placar = '1x0'; }
  return D;
}
const tipos = { '.html': 'text/html', '.png': 'image/png', '.json': 'application/json' };
const srv = http.createServer((q, r) => { let p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep) || fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html'); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': tipos[path.extname(p)] || 'text/plain' }); r.end(b); } }); });
let falhas = 0; const confere = (nome, ok, det) => { console.log((ok ? 'ok   ' : 'FALHA ') + nome + (det ? ' · ' + det : '')); if (!ok) falhas++; };
(async () => {
  await new Promise((r) => srv.listen(0, r)); const URL = 'http://127.0.0.1:' + srv.address().port + '/v3/';
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: +process.env.ALTURA || 844 }, deviceScaleFactor: +process.env.ESCALA || 1 }), p = await ctx.newPage();
  let modo = 'normal', cai = false; const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
  await p.route('**/script.google.com/**', (r) => cai ? r.abort() : r.fulfill({ contentType: 'application/json', body: JSON.stringify(dados(modo)) }));
  await p.route('**/fonts.g*/**', (r) => r.abort());
  const abre = async (m) => { modo = m; await p.goto(URL); await p.waitForSelector('nav, [data-recarrega]'); };
  const foto = async (n) => { if (SAIDA) await p.screenshot({ path: path.join(SAIDA, n + '.png'), fullPage: false }); };
  const txt = () => p.evaluate(() => document.querySelector('#app').innerText);

  await abre('normal'); let t = await txt();
  const totais = await p.$$eval('.card .btn b', (L) => L.map((e) => e.textContent));
  confere('monta 2 duplas', totais.length === 2, totais.join(' e '));
  confere('totais entre 1,40 e 1,60', totais.every((s) => { const v = +s.replace(',', '.'); return v >= 1.40 && v <= 1.60; }));
  confere('as 4 pernas certas entram', ['Leverkusen', 'Barcelona', 'Fenerbahçe', 'Napoli'].every((n) => t.includes(n + ' vence')));
  const G0 = await p.evaluate(() => JSON.parse(localStorage.getItem('ea3.duplas'))), D0 = G0[iso];
  confere('as duas pernas de cada dupla estão na mesma casa e o total é o produto', D0.every((d) => Math.abs(d.pernas[0].odd * d.pernas[1].odd - d.total) < 0.006 && d.casa));
  confere('odd baixa, odd alta, veto do motor e jogo começado ficam fora', !/Arsenal vence|Porto vence|Ajax vence|PSV vence/.test(t));
  confere('ordem de horário', t.indexOf('Leverkusen vence') < t.indexOf('Fenerbahçe vence'));
  confere('botão abre o site da casa (https)', (await p.$$eval('.card a.btn', (L) => L.map((a) => a.href))).every((u) => /^https:\/\//.test(u)));
  confere('oportunidade (super odd) aparece', /Super odd na Stake/.test(t));
  await foto('1-hoje');
  await p.click('[data-apostei]'); confere('Apostei marca', /Apostei ✓/.test(await txt()));
  await p.click('nav [data-aba=jogos]'); t = await txt();
  confere('Jogos em ordem de horário e com casas', t.indexOf('Leverkusen × Köln') < t.indexOf('Barcelona × Elche') && /Stake/.test(t) && /já começaram · 1/i.test(t));
  await p.click('[data-jogo=a]'); confere('abre a lista de casas do jogo', (await p.$$('.casas a, .casas .l')).length === 3);
  await foto('3-jogos');
  await p.click('nav [data-aba=placar]'); confere('Placar vazio no começo', /Ainda não há dupla conferida/.test(await txt()));

  await abre('depois'); t = await txt();
  confere('dupla travada depois do apito, com resultado', /Bateu/.test(t) && /Não bateu/.test(t), 'A+B bateu, C+D não');
  await foto('2-hoje-depois');
  await p.click('nav [data-aba=placar]'); t = await txt();
  const RES = { a: 1, b: 1, c: 0, d: 1 }, val = (d) => d.pernas.every((l) => RES[l.id]) ? (d.total - 1) * 100 : -100, fmt = (n) => (n >= 0 ? '+' : '−') + 'R$ ' + Math.abs(Math.round(n));
  const esperado = fmt(D0.reduce((s, d) => s + val(d), 0)), meu = fmt(val(D0.slice().sort((q, w) => q.pernas[0].hora.localeCompare(w.pernas[0].hora))[0]));
  confere('Placar em reais das duplas', t.includes(D0.filter((d) => val(d) > 0).length + ' de 2') && t.includes(esperado), 'esperado ' + esperado);
  confere('Minhas apostas conta a dupla marcada', t.slice(t.indexOf('Minhas apostas')).includes(meu), 'esperado ' + meu);
  await foto('4-placar');

  await p.evaluate(() => localStorage.clear());
  await abre('vazio'); confere('dia sem dupla diz a verdade', /Hoje não tem dupla/.test(await txt())); await foto('5-sem-dupla');
  await abre('velho'); t = await txt(); confere('dado velho esconde as duplas e avisa', /Dado velho/.test(t) && /sem ler as odds/.test(t) && !(await p.$('.card a.btn')));
  cai = true; await p.evaluate(() => localStorage.clear()); await abre('normal'); confere('robô fora do ar: avisa e oferece tentar de novo', /Sem dados do robô agora/.test(await txt()));
  confere('sem erro de script', erros.length === 0, erros.join(' | '));
  await b.close(); srv.close(); console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
})();
