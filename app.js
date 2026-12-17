const API='https://api.github.com/repos/hudson-oliveira-cb/cb-rotinas/actions/workflows/';
const TABS=[['compras','🛒','Compras'],['loja','🏪','Loja'],['delivery','🛵','Delivery'],['gestao','📊','Gestão'],['breve','⏳','No Claude']];
// [aba, ícone, nome, arquivo, o que faz ao rodar de verdade, entradas extras]
const R=[
['compras','📦','Estoque negativo','estoque.yml','Posta os álbuns no grupo da Auditoria.'],
['compras','🧾','Plan Compras','plancompras.yml','Gera as planilhas da semana no Drive.'],
['compras','⚖️','Sugestão de compras','sugestao.yml','Monta o balizador da semana.'],
['compras','🚨','Emergenciais e follow-up','emergenciais.yml','Envia os avisos de pedidos.'],
['compras','🥤','Cotar bebidas','pedidos-bebidas.yml','Cota e pede o seu ok no Telegram. Sem o ok, nada é enviado.'],
['compras','🍺','Pendências Ambev','ambev.yml','Atualiza a planilha e posta na Auditoria.'],
['compras','🥬','Comparativo Ceasa','ceasa.yml','Monta o comparativo do mês.'],
['compras','🔎','Auditoria de cotação','cotacao.yml','Processa a cotação nova.'],
['loja','🍽️','Buffet da manhã','buffet-manha.yml','Posta os números do buffet.'],
['loja','🍤','Reposições do buffet','buffet-16h.yml','Posta a programação de reposições.'],
['loja','📋','Cardápio do salão','cardapio.yml','Confere e DESLIGA itens fora da lista; abre chamado.'],
['loja','🍷','Carta de vinhos','adega.yml','Audita a adega e posta.'],
['loja','📝','Requisições atrasadas','requisicoes.yml','Avisa na Auditoria. Na segunda também dispara o Plan Compras.'],
['loja','🚚','Transferências entre lojas','transferencias.yml','Posta as notas do dia.'],
['delivery','📱','Cardápio delivery','delivery.yml','Confere os canais e pode pausar ou ligar itens.'],
['delivery','🟡','Portal 99Food','food99.yml','Confere funcionamento e promoção; pode ajustar.'],
['gestao','💰','Faturamento diário','faturamento.yml','Posta o faturamento das duas lojas.'],
['gestao','📉','CMV diário','cmv.yml','Atualiza a planilha e posta.'],
['gestao','🔥','Consumo (prévia)','consumo.yml','Gás, energia e água.'],
['gestao','📅','Consumo (fechamento)','consumo-fechamento.yml','Posta quando as quatro faturas estiverem no Excel.'],
['gestao','🥇','Venda por produto','produtos.yml','Só leitura.',null],
['gestao','✅','Conferir rotinas do dia','conferir.yml','Confere e DISPARA o que ainda não rodou.',{modo:'resumo'}],
];
const BREVE=[['🛒','Aprovar solicitações de compra'],['📥','Lançar recebimentos'],['🔁','Lançar transferências'],['🍮','Lançar sobremesas'],['🔢','Digitar inventário'],['💲','Análise de cotação'],['🗂️','Histórico de compra']];
const $=id=>document.getElementById(id);let tab='compras',state={},timer;
const key=()=>{try{return localStorage.getItem('k')||''}catch(e){return''}};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const api=(p,o={})=>fetch(API+p,{...o,cache:'no-store',headers:{Authorization:'Bearer '+key(),Accept:'application/vnd.github+json'}});
function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,4500)}
const running=s=>s&&s.status&&s.status!=='completed';
function label(f){const s=state[f];if(!s)return'…';if(s.err)return'⚠️ não consegui ler';if(!s.status)return'Ainda não rodou';
 const d=new Date(s.created_at).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
 const t=String(s.display_title||'').startsWith('PILOTO')?' (teste)':'';
 return running(s)?'⏳ Rodando…'+t:(s.conclusion==='success'?'✅ ':'❌ Falhou ')+d+t}
function draw(){
 $('nav').replaceChildren(...TABS.map(([id,i,n])=>{const b=el('button',id===tab?'on':'');b.append(el('span','',i),n);b.onclick=()=>{tab=id;draw();load()};return b}));
 const card=(i,n,sub,r)=>{const c=el('div','card'+(r?'':' soon')),x=el('div','tx');x.append(el('b','',n),el('small','',sub));c.append(el('div','ic',i),x);
  if(r){const b=el('button','run','▶');b.setAttribute('aria-label','Rodar '+n);b.disabled=running(state[r[3]]);b.onclick=()=>ask(r);c.append(b)}return c};
 $('main').replaceChildren(...(tab==='breve'?BREVE.map(([i,n])=>card(i,n,'Ainda precisa do Claude'))
  :R.filter(r=>r[0]===tab).map(r=>card(r[1],r[2],label(r[3]),r))))}
async function load(){if(!key())return setup();
 await Promise.all(R.filter(r=>r[0]===tab).map(async r=>{try{const q=await api(r[3]+'/runs?per_page=1');if(!q.ok)throw q.status;
  state[r[3]]=(await q.json()).workflow_runs[0]||{}}catch(e){state[r[3]]={err:e};if(e===401){toast('Chave inválida ou vencida');setup()}}}));draw()}
function sheet(...n){$('sheet').replaceChildren(...n);$('veil').hidden=false}
const close=()=>$('veil').hidden=true;
function btn(t,c,f){const b=el('button','big '+c,t);b.onclick=f;return b}
function ask(r){const n=[el('h2','',r[1]+' '+r[2]),el('p','',r[4])];
 if(r[5]===null)n.push(btn('Rodar agora','pri',()=>go(r,null)));
 else n.push(btn('Rodar de verdade','pri',()=>go(r,'0')),btn('Só testar (não posta nem altera)','',()=>go(r,'1')));
 sheet(...n,btn('Cancelar','',close))}
async function go(r,p){close();const inputs=p===null?{}:{piloto:p,...(r[5]||{})};
 state[r[3]]={status:'queued',created_at:new Date().toISOString()};draw();
 try{const q=await api(r[3]+'/dispatches',{method:'POST',body:JSON.stringify({ref:'main',inputs})});
  if(!q.ok)throw q.status;toast('Disparado. O resultado leva alguns minutos.');setTimeout(load,8000)}
 catch(e){delete state[r[3]];toast('Não disparou ('+e+'). Confira a chave e a internet.');load()}}
function setup(){const i=el('input');i.type='password';i.placeholder='Cole aqui a chave do GitHub';i.autocomplete='off';
 sheet(el('h2','','Primeiro acesso'),el('p','','A chave fica guardada só neste aparelho.'),i,
  btn('Entrar','pri',()=>{if(!i.value.trim())return;try{localStorage.setItem('k',i.value.trim())}catch(e){return toast('Este navegador não deixa guardar a chave')}close();state={};load()}))}
$('refresh').onclick=load;setInterval(()=>{if(!document.hidden&&key()&&R.some(r=>r[0]===tab&&running(state[r[3]])))load()},15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&key())load()});
draw();load();
