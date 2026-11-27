const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
const dia = n => { const d = new Date(hoje); d.setDate(d.getDate() + n); return d };
const fd = d => d.toLocaleDateString('pt-BR');

/* ---------- Toast (feedback) ---------- */
function toast(m, e) { const t = $('#toast'); t.textContent = m; t.className = 'on' + (e ? ' err' : ''); clearTimeout(t.h); t.h = setTimeout(() => t.className = '', 2800) }

/* ---------- Menu e temas ---------- */
function openMenu() { $('#menu_aba').style.display = 'block' }
function closeMenu() { $('#menu_aba').style.display = 'none' }
function setTema(v) { for (const k in v) document.documentElement.style.setProperty(k, v[k]) }
function temaInatel() { setTema({ '--cor-click': '#126ae2', '--cor-sombra': '#0a599b', '--cor-text': '#111111', '--cor-back1': '#edf2f4', '--cor-card': '#ffffff', '--frequencia': '#126ae2', '--nota': '#126ae2', '--prova': '#126ae2' }) }
function temaLim() { setTema({ '--cor-click': '#5b8c00', '--cor-sombra': '#46700a', '--cor-text': '#111111', '--cor-back1': '#f3f7e6', '--cor-card': '#ffffff', '--frequencia': '#5b8c00', '--nota': '#7aa81a', '--prova': '#a3a800' }) }
function temaDark() { setTema({ '--cor-click': '#4d9bff', '--cor-sombra': '#2f7fe0', '--cor-text': '#eef2f5', '--cor-back1': '#161a1e', '--cor-card': '#232a30', '--frequencia': '#4d9bff', '--nota': '#5ad1a0', '--prova': '#ffb74d' }) }

/* ---------- Navegação entre telas ---------- */
const T = { fin: 'Suporte Financeiro', mens: 'Mensalidades', bol: 'Detalhe do pagamento', sup: 'Solicitar suporte', at: 'Meus atendimentos' };
let pil = ['home'], filtro = 'todas', cod = '';
function go(v, volta) {
  if (!volta && pil[pil.length - 1] !== v) pil.push(v);
  $$('.view').forEach(e => e.classList.toggle('on', e.id == 'v-' + v));
  document.body.classList.toggle('sub', v != 'home');
  $('#ic').textContent = v == 'home' ? 'menu' : 'arrow_back';
  $('#tt').textContent = T[v] || '';
  ({ fin: rFin, mens: rMens, at: rAt })[v]?.();
  scrollTo(0, 0);
}
function menuVoltar() { if (pil.length > 1) { pil.pop(); go(pil[pil.length - 1], 1) } else openMenu() }

/* ---------- Minhas aulas (componente) ---------- */
const AULAS = [
  { n: 'Interface Homem-máquina', h: '19h30', s: 'Sala 204', f: 92, nota: '8,5', p: dia(12) },
  { n: 'Engenharia de Software', h: '21h20', s: 'Sala 101', f: 88, nota: '7,8', p: dia(19) }
];
class AulasComponent extends HTMLElement {
  connectedCallback() {
    this.innerHTML = AULAS.map(a => `<div class="aula"><h3 class="font">${a.n}</h3><p class="mut" style="margin:0">${a.h} • ${a.s}</p>
      <div class="met"><div style="color:var(--frequencia)">Frequência<b>${a.f}%</b><div class="barra"><i style="width:${a.f}%"></i></div></div>
      <div style="color:var(--nota)">Nota<b>${a.nota}</b></div><div style="color:var(--prova)">Próxima prova<b>${a.p.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</b></div></div></div>`).join('');
  }
}
customElements.define('aulas-component', AulasComponent);

/* ---------- Carrossel ---------- */
const SLIDES = [
  { t: 'Novo: Suporte Financeiro no App', d: 'Consulte mensalidades, boletos e abra chamados pelo celular.', a: '#126ae2', b: '#0a599b', go: 'fin' },
  { t: 'Reserva de armários', d: 'Escolha entre armário padrão ou duplo aqui mesmo no app.', a: '#6a937a', b: '#3f6b52' },
  { t: 'Calendário acadêmico', d: 'Acompanhe provas e datas importantes do semestre.', a: '#0a599b', b: '#002b4d' }
];
const svgImg = s => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 220"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s.a}"/><stop offset="1" stop-color="${s.b}"/></linearGradient></defs><rect width="600" height="220" fill="url(#g)"/><circle cx="520" cy="40" r="90" fill="#ffffff22"/><circle cx="80" cy="200" r="70" fill="#ffffff18"/></svg>`);
let ci = 0; const car = $('.carousel');
car.innerHTML = SLIDES.map(s => `<div class="card"${s.go ? ` onclick="go('${s.go}')" style="cursor:pointer"` : ''}><img alt="${s.t}" src="${svgImg(s)}"><div class="info"><h3>${s.t}</h3><p>${s.d}</p></div></div>`).join('');
function mover(n) { ci = (ci + n + SLIDES.length) % SLIDES.length; car.style.transform = `translateX(-${ci * 100}%)` }
$('#prevBtn').onclick = () => mover(-1); $('#nextBtn').onclick = () => mover(1); setInterval(() => mover(1), 6000);

/* ---------- Reserva de armário ---------- */
let tipoSel = null, armario = null;
$$('.tipo').forEach(t => t.onclick = () => { $$('.tipo').forEach(x => x.classList.remove('selected')); t.classList.add('selected'); tipoSel = t.dataset.value });
function reservarArmario() {
  const r = $('#resultado'), n = $('#armarioNumero');
  if (armario) { r.style.color = ''; r.textContent = `Você já possui o armário Nº ${armario.n} (${armario.t}).`; toast('Você já possui um armário reservado', 1); return }
  if (!tipoSel) { r.style.color = 'var(--cor-err)'; r.textContent = 'Selecione o tipo de armário antes de reservar.'; toast('Selecione o tipo de armário', 1); return }
  const num = tipoSel == 'padrao' ? 100 + Math.floor(Math.random() * 300) : 400 + Math.floor(Math.random() * 150);
  armario = { n: num, t: tipoSel == 'padrao' ? 'padrão' : 'duplo' };
  n.style.display = 'block'; n.textContent = 'Armário Nº ' + num;
  r.style.color = ''; r.textContent = `Armário ${armario.t} reservado com sucesso!\nRetire a chave na secretaria em até 2 dias úteis.`;
  toast('Armário reservado!');
}

/* ---------- Suporte Financeiro: dados e regras ---------- */
const CL = { 'Paga': 'p', 'Vencida': 'v', 'Em aberto': 'a' };
const MES = [{ id: 1, v: 3015, d: dia(-60), pago: 1 }, { id: 2, v: 3015, d: dia(-20) }, { id: 3, v: 3015, d: dia(10) }, { id: 4, v: 3015, d: dia(40) }];
const comp = m => { const s = m.d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); return s[0].toUpperCase() + s.slice(1) };
const st = m => m.pago ? 'Paga' : m.d < hoje ? 'Vencida' : 'Em aberto';
const dias = m => Math.max(0, Math.round((hoje - m.d) / 864e5));
const atual = m => st(m) == 'Vencida' ? m.v * 1.02 + m.v * 0.00033 * dias(m) : m.v;   // multa 2% + juros 0,033%/dia
const pend = () => MES.filter(m => !m.pago);
const ETP = ['Solicitação enviada', 'Recebido pelo financeiro', 'Em análise', 'Resposta / conclusão'];
const STAT = ['', 'Aberto', 'Recebido', 'Em análise', 'Concluído'];
let AT = [{ p: '2026481902', as: 'Dúvida sobre valor', d: dia(-6), et: 3 }, { p: '2026473310', as: 'Boleto não reconhecido', d: dia(-30), et: 4 }];

function rFin() {
  const p = pend(), t = p.reduce((s, m) => s + atual(m), 0), v = p.some(m => st(m) == 'Vencida');
  $('#fin-chip').className = 'chip ' + (v ? 'v' : p.length ? 'a' : 'p'); $('#fin-chip').textContent = v ? 'Pendência' : p.length ? 'A vencer' : 'Em dia';
  $('#fin-total').textContent = brl(t); $('#fin-n').textContent = p.length + ' mensalidade(s) em aberto';
  $('#aviso').textContent = v ? 'Você possui uma pendência no financeiro...' : 'Você está em dia com o financeiro.';
  $('#h-sum').textContent = p.length ? 'Em aberto: ' + brl(t) + ' • consulte boletos e peça ajuda.' : 'Nenhuma pendência. Consulte seu histórico.';
}
function rMens() {
  $$('.t').forEach(t => t.classList.toggle('on', t.dataset.f == filtro));
  const l = MES.filter(m => filtro == 'todas' || (filtro == 'aberto' ? !m.pago : m.pago));
  $('#lm').innerHTML = l.map(m => `<div class="fcard row sp clic" onclick="bol(${m.id})"><div><h3 style="padding:0">${comp(m)}</h3><p class="mut" style="margin:0">${brl(atual(m))} • venc. ${fd(m.d)}</p></div><span class="chip ${CL[st(m)]}">${st(m)}</span></div>`).join('') || '<p style="margin:12px 8px">Nenhuma mensalidade neste filtro.</p>';
  $('#tot').textContent = brl(pend().reduce((s, m) => s + atual(m), 0));
}
$$('.t').forEach(t => t.onclick = () => { filtro = t.dataset.f; rMens() });

/* ---------- Boleto ---------- */
function linha(m) {
  const n = ('00190' + String(m.id).padStart(5, '0') + Math.round(m.v * 100)).padEnd(47, '3571').slice(0, 47);
  return n.replace(/(\d{5})(\d{5})(\d{5})(\d{6})(\d{5})(\d{6})(\d)(\d{14})/, '$1.$2 $3.$4 $5.$6 $7 $8');
}
function barras(L) {
  let x = 0, r = ''; for (const ch of L.replace(/\D/g, '')) { const n = +ch, w = 1 + n % 3; r += `<rect x="${x}" width="${w}" height="50"/>`; x += w + 1 + n % 2 }
  return `<svg viewBox="0 0 ${x} 50" preserveAspectRatio="none" width="100%" height="56" fill="currentColor" style="margin:10px 0">${r}</svg>`;
}
function bol(id) {
  const m = MES.find(x => x.id == id), s = st(m); cod = linha(m);
  $('#bol-c').innerHTML = `<div class="fcard"><div class="row sp"><h3 style="margin:0">${comp(m)}</h3><span class="chip ${CL[s]}">${s}</span></div>
  <p>Valor: ${brl(m.v)}</p><p style="margin:0">Vencimento: ${fd(m.d)}</p>
  ${s == 'Vencida' ? `<p style="color:var(--cor-err)">Multa 2% + juros (${dias(m)} dias): ${brl(atual(m) - m.v)}</p><p><b>Valor atualizado: ${brl(atual(m))}</b></p>` : ''}</div>
  ${s == 'Paga' ? '<div class="fcard"><p>Mensalidade já paga. Não há boleto a emitir.</p></div>' : `<div class="fcard"><h3>Boleto bancário</h3>${barras(cod)}
  <p class="mut">Linha digitável</p><p style="font-size:13px;word-break:break-all"><b>${cod}</b></p>
  <button class="btn" onclick="copiar()">Copiar código</button>
  <button class="btn s" id="b2" onclick="via()">Baixar 2ª via (PDF)</button>
  <button class="btn s" onclick="partilhar()">Compartilhar</button>
  <p class="mut">Pagamentos podem levar até 2 dias úteis para serem compensados.</p></div>`}`;
  go('bol');
}
async function copiar() {
  const n = cod.replace(/\D/g, '');
  try { await navigator.clipboard.writeText(n) } catch (e) { const t = document.createElement('textarea'); t.value = n; document.body.append(t); t.select(); document.execCommand('copy'); t.remove() }
  toast('Linha digitável copiada!');
}
function via() { const b = $('#b2'); b.disabled = 1; b.textContent = 'Gerando 2ª via...'; setTimeout(() => { b.disabled = 0; b.textContent = 'Baixar 2ª via (PDF)'; toast('2ª via gerada e salva (simulação)') }, 1400) }
function partilhar() { navigator.share ? navigator.share({ title: 'Boleto Inatel', text: cod }).catch(() => { }) : copiar() }

/* ---------- Meus atendimentos ---------- */
function rAt() {
  $('#la').innerHTML = AT.map((a, i) => `<div class="fcard clic" onclick="this.querySelector('.tl').classList.toggle('h')">
  <div class="row sp"><div><h3 style="padding:0">#${a.p}</h3><p class="mut" style="margin:0">${a.as} • ${fd(a.d)}</p></div><span class="chip ${a.et == 4 ? 'p' : a.et > 1 ? 'a' : ''}">${STAT[a.et]}</span></div>
  <div class="tl ${i ? 'h' : ''}">${ETP.map((e, k) => `<div class="st ${k < a.et ? 'd' : ''}">${e}</div>`).join('')}</div></div>`).join('');
}

/* ---------- Solicitar suporte (input, validação e feedback) ---------- */
$('#ms').innerHTML = '<option value="">Nenhuma</option>' + MES.map(m => `<option value="${m.id}">${comp(m)}</option>`).join('');
$('#ds').oninput = e => $('#cnt').textContent = e.target.value.length + '/300';
$('#f').onsubmit = e => {
  e.preventDefault(); let ok = 1; const as = $('#as'), ms = $('#ms'), ds = $('#ds');
  const er = (el, c, msg) => { el.classList.toggle('bad', c); const m = $('#e-' + el.id); m.textContent = msg; m.classList.toggle('on', c); if (c) ok = 0 };
  er(as, !as.value, 'Selecione o assunto.');
  er(ms, as.value == 'Cobrança indevida' && !ms.value, 'Informe a mensalidade contestada.');
  er(ds, ds.value.trim().length < 20, 'Descreva com pelo menos 20 caracteres.');
  if (!ok) { toast('Corrija os campos destacados', 1); return }
  const b = $('#envia'); b.disabled = 1; b.textContent = 'Enviando...';
  setTimeout(() => {
    const a = { p: hoje.getFullYear() + '' + Math.floor(1e5 + Math.random() * 9e5), as: as.value, d: hoje, et: 1 };
    AT.unshift(a); e.target.reset(); $('#cnt').textContent = '0/300'; b.disabled = 0; b.textContent = 'Enviar solicitação';
    toast('Solicitação enviada! Protocolo ' + a.p); pil.pop(); go('at');
    setTimeout(() => { a.et = 2; if (pil[pil.length - 1] == 'at') rAt(); toast('Seu chamado foi recebido pelo financeiro') }, 4500);
  }, 1000);
};
rFin();
