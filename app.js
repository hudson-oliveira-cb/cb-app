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
const BREVE=[['📥','Lançar recebimentos'],['🔍','Conferir transferências e lançamentos'],['🧮','Protocolo contas a pagar'],['🔁','Lançar transferências'],['🍮','Lançar sobremesas'],['🔢','Digitar inventário']];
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
  :[...(tab==='compras'?[tile('🗂️','Histórico de preços','Digite o item e veja quanto pagou.',telaHist),tile('🛒','Aprovar SDC','Confere com a cotação e você aprova.',telaSdc),tile('💲','Análise de cotação','Cotação do Drive x histórico de compra.',telaCot)]:[]),
   ...R.filter(r=>r[0]===tab).map(r=>card(r[1],r[2],label(r[3]),r))]))}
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
// ---------- consultas: o robô grava o resultado no branch app-dados e o app lê ----------
const REPO='https://api.github.com/repos/hudson-oliveira-cb/cb-rotinas/';let vez=0;
const R$=v=>'R$ '+Number(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const dia=d=>d.slice(8)+'/'+d.slice(5,7);
function tile(i,n,sub,f){const c=el('div','card'),x=el('div','tx'),b=el('button','run','›');x.append(el('b','',n),el('small','',sub));b.setAttribute('aria-label',n);b.onclick=f;c.append(el('div','ic',i),x,b);return c}
async function ler(arq){const q=await fetch(REPO+'contents/dados/'+arq+'?ref=app-dados',{cache:'no-store',headers:{Authorization:'Bearer '+key(),Accept:'application/vnd.github.raw+json'}});
 if(q.status===403)throw'perm';if(q.status===404)return null;if(!q.ok)throw q.status;return q.json()}
async function consultar(arq,inputs,titulo,mostrar,wf='app-consulta.yml',tempo='cerca de 1 minuto'){const minha=++vez;const cancelar=btn('Fechar','',fechar);
 sheet(el('h2','',titulo),el('p','','⏳ Consultando… leva '+tempo+'. Pode deixar aberto.'),cancelar);
 try{const antes=await ler(arq);
  const q=await api(wf+'/dispatches',{method:'POST',body:JSON.stringify({ref:'main',inputs})});if(!q.ok)throw q.status;
  for(let i=0;i<120;i++){await new Promise(r=>setTimeout(r,5000));if(minha!==vez)return;
   const d=await ler(arq);if(d&&(!antes||d.gerado!==antes.gerado)){if(minha!==vez)return;
    if(d.erro)return sheet(el('h2','',titulo),el('p','','❌ '+d.erro),btn('Fechar','',fechar));return mostrar(d)}}
  throw'demorou demais'}
 catch(e){if(minha!==vez)return;sheet(el('h2','',titulo),el('p','',e==='perm'?'Falta uma permissão na chave: no GitHub, edite a chave "App Rotinas" e ponha Contents = Read-only.':'❌ Não consegui ('+e+').'),btn('Fechar','',fechar))}}
const fechar=()=>{vez++;close()};
function linha(t,...sub){const d=el('div','res');d.append(el('b','',t),...sub.map(s=>typeof s==='string'?el('small','',s):s));return d}
const LOJ=[['STA','Santo André'],['SBC','São Bernardo'],['ANH','Anhembi'],['MRB','Morumbi'],['PAT','Pátio Paulista'],['TIE','Tietê'],['TUC','Tucuruvi'],['ELD','Eldorado'],['JK','JK'],['MP','Market Place'],['ALPH','Alphaville'],['OSC','Osasco'],['GRV','Granja Viana'],['JUN','Jundiaí'],['LIM','Limeira'],['CAMP','Campinas Iguatemi'],['CAMS','Campinas Shopping'],['SJRP','Rio Preto']];
const nl=s=>(LOJ.find(l=>l[0]===s)||[s,s])[1];
function seletor(){let m;try{m=JSON.parse(localStorage.getItem('lojas'))}catch(e){}const set=new Set(Array.isArray(m)?m:['STA','SBC']),caixa=el('div'),atalhos=el('div','chips'),chips=el('div','chips');
 const guarda=()=>{try{localStorage.setItem('lojas',JSON.stringify([...set]))}catch(e){}};
 const pinta=()=>chips.replaceChildren(...LOJ.map(([s,n])=>{const b=el('button','chip'+(set.has(s)?' on':''),n);b.setAttribute('aria-pressed',set.has(s));b.onclick=()=>{set.has(s)?set.delete(s):set.add(s);guarda();pinta()};return b}));
 [['Minhas 2',['STA','SBC']],['Todas',LOJ.map(l=>l[0])],['Limpar',[]]].forEach(([n,v])=>{const b=el('button','chip',n);b.onclick=()=>{set.clear();v.forEach(x=>set.add(x));guarda();pinta()};atalhos.append(b)});
 pinta();caixa.append(el('p','','Lojas (toque para marcar):'),atalhos,chips);return{caixa,escolhidas:()=>[...set]}}
function telaHist(){const item=el('input');item.placeholder='Item (ex.: limão taiti)';
 const sel=(ops)=>{const s=el('select');s.append(...ops.map(([v,n])=>{const o=el('option','',n);o.value=v;return o}));return s};
 const dias=sel([['30','Últimos 30 dias'],['90','Últimos 90 dias'],['180','Últimos 6 meses'],['365','Último ano']]);
 const{caixa,escolhidas}=seletor();
 sheet(el('h2','','🗂️ Histórico de preços'),item,dias,caixa,btn('Buscar','pri',()=>{const t=item.value.trim(),l=escolhidas();if(t.length<3)return toast('Digite pelo menos 3 letras');if(!l.length)return toast('Escolha pelo menos uma loja');
  consultar('historico.json',{modo:'historico',item:t,dias:dias.value,lojas:l.join(',')},'🗂️ '+t,d=>{
   const n=[el('h2','','🗂️ '+d.busca),el('p','','Últimos '+d.dias+' dias · '+d.lojas.map(nl).join(', ')+(d.total_grupos>d.itens.length?' · mostrando '+d.itens.length+' de '+d.total_grupos+' produtos, digite um nome mais completo':''))];
   if(!d.itens.length)n.push(el('p','','Nenhuma compra desse item no período.'));
   const blocos=[];
   d.itens.forEach(i=>{const x=linha(i.item+' ('+i.und+')','Menor: '+R$(i.menor.preco)+' · '+i.menor.forn+' · '+nl(i.menor.loja)+' '+dia(i.menor.data),'Última compra de cada loja:',
     ...i.por_loja.map(c=>nl(c.loja)+': '+R$(c.preco)+' · '+dia(c.data)+' · '+c.forn.split(' - ')[0]),...(i.sem.length?['Sem compra: '+i.sem.map(nl).join(', ')]:[]));
    const det=el('details'),sm=el('summary','',i.n+' compra(s), '+i.fornecedores+' fornecedor(es)');det.append(sm,...i.compras.map(c=>el('small','',dia(c.data)+' '+nl(c.loja)+' · '+R$(c.preco)+' x '+c.qtd+' · '+c.forn)));x.append(det);blocos.push(x)});
   const area=el('div');
   if(blocos.length>1){const s=el('select');s.setAttribute('aria-label','Produto');
    [['','Escolha o produto ('+blocos.length+')'],...d.itens.map((i,k)=>[String(k),i.item.replace(/ \[[^\]]*\]/,'')+' ('+i.und+')']),['*','Mostrar todos']].forEach(([v,t])=>{const o=el('option','',t);o.value=v;s.append(o)});
    s.onchange=()=>area.replaceChildren(...(s.value==='*'?blocos:s.value===''?[]:[blocos[+s.value]]));n.push(s,area)}
   else n.push(...blocos);
   sheet(...n,btn('Nova busca','',telaHist),btn('Fechar','',fechar))})}),btn('Fechar','',fechar))}
function telaSdc(){consultar('sdc.json',{modo:'sdc'},'🛒 Solicitações pendentes',mostraSdc)}
function mostraSdc(d){const n=[el('h2','','🛒 Solicitações pendentes'),el('p','',d.sdcs.length?'Toque numa solicitação para ver os itens.':'Nenhuma SDC pendente agora. ✅')];
 d.sdcs.forEach(s=>n.push(btn((s.ok?'✅ ':'⚠️ ')+s.loja+' · '+s.forn.split(' - ')[0]+' · '+R$(s.total),'',()=>umaSdc(d,s))));
 sheet(...n,btn('Fechar','',fechar))}
function umaSdc(d,s){const n=[el('h2','',s.nome+' · '+s.loja),el('p','',s.forn+(s.comprador?' · '+s.comprador:'')+' · '+R$(s.total))];
 s.itens.forEach(i=>n.push(linha((i.st==='ok'?'✅ ':'⚠️ ')+i.item,i.qtd+' '+i.und+' x '+R$(i.preco),el('small',i.st==='ok'?'':'alto',i.ref))));
 n.push(btn('Aprovar','pri',()=>sheet(el('h2','','Aprovar '+s.nome+'?'),el('p','',s.forn+' · '+R$(s.total)+(s.ok?'':' · ATENÇÃO: há item fora do aprovado')+'. Ela vira pedido de compra no Odoo.'),
  btn('Sim, aprovar','pri',()=>consultar('aprovacao.json',{modo:'aprovar',sdc:String(s.id),assinatura:s.assinatura,piloto:'0'},'Aprovando '+s.nome,r=>{
    if(r.ok)d.sdcs=d.sdcs.filter(x=>x.id!==s.id);sheet(el('h2','',r.ok?'✅ Feito':'⚠️ Não aprovada'),el('p','',r.msg),btn('Voltar à lista','pri',()=>mostraSdc(d)),btn('Fechar','',fechar))})),
  btn('Voltar','',()=>umaSdc(d,s)))),btn('Voltar','',()=>mostraSdc(d)));
 sheet(...n)}
// análise de cotação: confere na tela e só envia ao grupo se o Hudson confirmar
function cotar(piloto,arquivo){consultar('cotacao.json',{piloto,arquivo},'💲 Análise de cotação',mostraCot,'analise-cotacao.yml','de 3 a 5 minutos')}
function telaCot(){sheet(el('h2','','💲 Análise de cotação'),el('p','','Antes, salve a planilha no Drive em DIR COMPRAS/COTAÇÕES (WhatsApp → Compartilhar → Drive). Vale a mais nova sem "ANALISADO".'),
 btn('Conferir na tela (não envia)','pri',()=>cotar('1','')),btn('Fechar','',fechar))}
function mostraCot(d){const ic={'APROVADO':'✅','REPROVADO':'❌'};
 const n=[el('h2','','💲 '+d.arquivo),el('p','',(d.piloto?'Nada foi enviado. ':'✅ Enviado ao CB STA - Cotações e salvo no Drive. ')+Object.entries(d.conta).filter(c=>c[1]).map(([k,v])=>v+' '+k.toLowerCase()).join(' · '))];
 d.itens.forEach(i=>n.push(linha((ic[i.res]||'⚠️')+' '+i.item+(i.und?' ('+i.und+')':''),i.oferta?'Cotado: '+R$(i.oferta[0])+' · '+i.oferta[1]:'Sem cotação',
  i.ref?'Referência: '+R$(i.ref[0])+' · '+i.ref[1].split(' - ')[0]+' · '+nl(i.ref[2])+' '+dia(i.ref[3]):'Sem referência comparável')));
 if(d.piloto)n.push(btn('Enviar ao grupo','pri',()=>sheet(el('h2','','Enviar ao grupo?'),el('p','',d.itens.length+' mensagens e o Excel vão para o CB STA - Cotações.'),
  btn('Sim, enviar','pri',()=>cotar('0',d.arquivo)),btn('Voltar','',()=>mostraCot(d)))));
 sheet(...n,btn('Fechar','',fechar))}
$('refresh').onclick=load;setInterval(()=>{if(!document.hidden&&key()&&R.some(r=>r[0]===tab&&running(state[r[3]])))load()},15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&key())load()});
draw();load();
