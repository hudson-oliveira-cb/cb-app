const API='https://api.github.com/repos/hudson-oliveira-cb/cb-rotinas/actions/workflows/';
const TABS=[['compras','🛒','Compras'],['loja','🏪','Loja'],['delivery','🛵','Delivery'],['gestao','📊','Gestão'],['monitor','🌡️','Monitor'],['breve','📲','Outra conta']];
// [aba, ícone, nome, arquivo, o que faz ao rodar de verdade, entradas extras]
const R=[
['compras','📦','Estoque negativo','estoque.yml','Posta os álbuns no grupo da Auditoria.'],
['compras','🧾','Plan Compras','plancompras.yml','Gera as planilhas da semana no Drive.'],
['compras','🐟','Frutos do Mar: atualizar estoque','plancompras-frutos.yml','Atualiza a planilha no Drive.'],
['compras','⚖️','Sugestão de compras','sugestao.yml','Monta o balizador da semana.'],
['compras','🚨','Emergenciais e follow-up','emergenciais.yml','Envia os avisos de pedidos.'],
['compras','🥤','Pedidos de bebidas','pedidos-bebidas.yml','Lê o seu OK no Telegram e envia o pedido aprovado. Sem o ok, nada é enviado.'],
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
['delivery','📶','Canais de venda','canais-delivery.yml','Preenche a planilha do mês anterior e posta os prints no Telegram.'],
['delivery','🟡','Portal 99Food','food99.yml','Confere funcionamento e promoção; pode ajustar.'],
['gestao','🔠','Curva ABC','curva-abc.yml','Gera a Curva ABC do mês anterior e salva no Drive.'],
['gestao','💰','Faturamento diário','faturamento.yml','Posta o faturamento das duas lojas.'],
['gestao','📉','CMV diário','cmv.yml','Atualiza a planilha e posta.'],
['gestao','🔥','Consumo (prévia)','consumo.yml','Gás, energia e água.'],
['gestao','📅','Consumo (fechamento)','consumo-fechamento.yml','Posta quando as quatro faturas estiverem no Excel.'],
['gestao','🥇','Venda por produto','produtos.yml','Só leitura.',null],
['gestao','✅','Conferir rotinas do dia','conferir.yml','Confere e DISPARA o que ainda não rodou.',{modo:'resumo'}],
];
// descrição curta que aparece no cartão
const CURTA={
'curva-abc.yml':'Curva ABC do mês anterior, salva no Drive.',
'canais-delivery.yml':'Pedidos e faturamento do delivery por canal, com prints no Telegram.',
'plancompras-frutos.yml':'Busca o estoque atual no Odoo e atualiza a planilha, mantendo o que foi digitado.',
'estoque.yml':'Lista os itens com estoque negativo por centro de custo e posta na Auditoria.',
'plancompras.yml':'Gera as planilhas de compras das famílias da semana e avisa os compradores.',
'sugestao.yml':'Monta o balizador de compras da semana pelo estoque e transferências.',
'emergenciais.yml':'Acompanha pedidos emergenciais e atrasados e envia os avisos.',
'pedidos-bebidas.yml':'Femsa e Ambev: cota agora ou envia o que você já aprovou. Sem o seu ok, nada é enviado.',
'ambev.yml':'Atualiza as pendências da Ambev com as notas e confere o recebimento.',
'ceasa.yml':'Compara os preços de hortifruti do mês entre as lojas de SP.',
'cotacao.yml':'Sorteia itens cotados e monta o mapa de auditoria da semana.',
'buffet-manha.yml':'Posta o buffet operacional e o faturamento gerencial.',
'buffet-16h.yml':'Posta a programação de reposições do buffet de amanhã.',
'cardapio.yml':'Confere o cardápio do salão, desliga prato fora da lista e abre chamado.',
'adega.yml':'Confere a carta de vinhos digital contra a carta definitiva e o estoque.',
'requisicoes.yml':'Avisa sobre requisições com mais de 2 dias de atraso no Odoo.',
'transferencias.yml':'Gera e posta as notas de transferência de Santo André para São Bernardo.',
'delivery.yml':'Confere iFood, App CB e 99Food e pode pausar ou ligar itens.',
'food99.yml':'Confere funcionamento e promoção das duas lojas no 99Food.',
'faturamento.yml':'Posta o faturamento do dia de Santo André e São Bernardo.',
'cmv.yml':'Atualiza o CMV do dia e posta o print.',
'consumo.yml':'Monta a prévia do painel de gás, energia e água.',
'consumo-fechamento.yml':'Fecha o consumo do mês quando as quatro faturas estiverem no Excel.',
'produtos.yml':'Levanta a venda por produto de Santo André. Não posta nada.',
'conferir.yml':'Confere as rotinas do dia e dispara a que faltou.'};
// resumo de cada rotina: [o que faz, quando roda sozinha]
const DESC={
'curva-abc.yml':['Gera no Odoo a Curva ABC de Santo André do mês anterior e salva o Excel no Drive.','Dia 5, por volta das 10h (tenta até o dia 8)'],
'canais-delivery.yml':['Preenche o mês anterior na planilha de canais de delivery (SBC e STA) com dados do Simphony e posta os prints.','Dia 2, por volta das 10h (tenta até o dia 4)'],
'plancompras-frutos.yml':['Busca o estoque e os pedidos em aberto no Odoo e atualiza a planilha de Frutos do Mar da semana, mantendo o que você digitou. Não avisa nos grupos. Salve e feche a planilha antes; leva uns 6 minutos.',''],
'estoque.yml':['Mostra os itens com estoque negativo no Odoo, por centro de custo, e salva o Excel no Drive.','Terça, por volta de 08h50'],
'plancompras.yml':['Monta as planilhas de planejamento de compras das famílias da semana, salva no Drive e avisa os compradores.','Segunda, por volta das 10h'],
'sugestao.yml':['Monta o balizador de compras da semana pelo estoque e pelas transferências. Itens ainda negativos vão para a Auditoria.','Quarta, por volta de 08h40'],
'emergenciais.yml':['Acompanha pedidos emergenciais e atrasados e manda os avisos. Hoje está só em aviso: não cancela nada no Odoo.','Segunda a sexta, 07h52'],
'pedidos-bebidas.yml':['Cotar agora: monta a cotação Femsa e Ambev e manda no Telegram para o seu ok. Já respondeu o ok? Use o botão de enviar. Sem o ok, nada é enviado.','Segunda às 10h37 (cota) e dia útil às 16h30 (lê as respostas)'],
'ambev.yml':['Atualiza a planilha de pendências da Ambev com as notas, confere o recebimento no Odoo e posta na Auditoria.','Terça e sexta, por volta de 14h50'],
'ceasa.yml':['Compara os preços de hortifruti entre as lojas de SP no mês anterior e salva no Drive.','Dia 5, por volta das 10h'],
'cotacao.yml':['Sorteia itens cotados com 3 ou mais preços e monta o mapa de auditoria da semana.','Junto com outras rotinas, quando chega planilha nova'],
'buffet-manha.yml':['Posta o buffet operacional e o faturamento diário gerencial.','Terça a domingo, 10h22'],
'buffet-16h.yml':['Posta a programação de reposições do buffet para o dia seguinte.','Segunda a sábado, por volta das 16h'],
'cardapio.yml':['Confere o cardápio do salão (Santo André e São Bernardo). Pode desligar prato fora da lista e abrir chamado. Não muda preço.','Quarta, por volta de 07h25'],
'adega.yml':['Compara a carta de vinhos do cardápio digital com a carta definitiva e o estoque.','Quarta, por volta de 07h45'],
'requisicoes.yml':['Procura requisições com mais de 2 dias de atraso no Odoo e avisa. Só lê o Odoo.','Todo dia, por volta das 10h'],
'transferencias.yml':['Gera as notas de transferência de Santo André para São Bernardo (Excel e PDF) e posta.','De segunda a sexta, 13h37 (segunda pega o fim de semana)'],
'delivery.yml':['Confere iFood, App CB e 99Food pelo GIA e pode pausar ou ligar itens.','Todo dia, 09h40'],
'food99.yml':['Confere no portal 99Food o funcionamento e a promoção das duas lojas.','Todo dia, 10h20'],
'faturamento.yml':['Posta o faturamento diário de Santo André e São Bernardo.','Todo dia, por volta das 10h'],
'cmv.yml':['Atualiza o CMV Diário (transferências, baixas e faturamento) e posta o print.','Todo dia, 16h'],
'consumo.yml':['Monta a prévia do painel de gás, energia e água.','Segunda, por volta de 15h15'],
'consumo-fechamento.yml':['Fecha o consumo do mês anterior e posta uma vez, quando as quatro faturas estiverem no Excel.','Confere segunda e quinta, por volta de 15h25'],
'produtos.yml':['Levanta a venda por produto de Santo André e salva no Drive. Não posta nada.','Todo dia, por volta de 06h40'],
'conferir.yml':['Confere se as rotinas do dia rodaram e dispara a que faltou.','Todo dia às 10h15 e 17h']};
const BREVE=[['📥','Lançar recebimentos'],['🔍','Conferir transferências e lançamentos'],['🧮','Protocolo contas a pagar'],['🔁','Lançar transferências'],['🍮','Lançar sobremesas'],['🔢','Digitar inventário']];
const $=id=>document.getElementById(id);let tab='compras',state={},timer;
const key=()=>{try{return localStorage.getItem('k')||''}catch(e){return''}};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const api=(p,o={})=>fetch(API+p,{...o,cache:'no-store',headers:{Authorization:'Bearer '+key(),Accept:'application/vnd.github+json'}});
function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,4500)}
let som;
function preparaSom(){try{som=som||new(window.AudioContext||window.webkitAudioContext)();som.resume()}catch(e){}}
function apita(){try{[0,.18].forEach((t,i)=>{const o=som.createOscillator(),g=som.createGain();o.frequency.value=i?1320:880;g.gain.value=.15;o.connect(g);g.connect(som.destination);o.start(som.currentTime+t);o.stop(som.currentTime+t+.15)})}catch(e){}}
function popup(titulo,texto,rotulo,f){apita();const some=()=>$('aviso').hidden=true;
 $('caixa').replaceChildren(el('h2','',titulo),el('p','',texto),...(f?[btn(rotulo,'pri',()=>{some();f()})]:[]),btn(f?'Depois':'OK','',some));$('aviso').hidden=false}
const running=s=>s&&s.status&&s.status!=='completed';
function label(f){const s=state[f];if(!s)return'…';if(s.err)return'⚠️ não consegui ler';if(!s.status)return'Ainda não rodou';
 const d=new Date(s.created_at).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
 const t=String(s.display_title||'').startsWith('PILOTO')?' (teste)':'';
 return running(s)?'⏳ Rodando…'+t:(s.conclusion==='success'?'✅ ':'❌ Falhou ')+d+t}
function draw(){
 $('nav').replaceChildren(...TABS.map(([id,i,n])=>{const b=el('button',id===tab?'on':'');b.append(el('span','',i),n);b.onclick=()=>{tab=id;draw();load()};return b}));
 const card=(i,n,sub,r)=>{const c=el('div','card'+(r?'':' soon')),x=el('div','tx');x.append(el('b','',n));if(r)x.append(el('small','quando',sub));c.append(el('div','ic',i),x);
  if(r){c.onclick=()=>ask(r);const b=el('button','run','▶');b.setAttribute('aria-label','Rodar '+n);b.disabled=running(state[r[3]]);c.append(b)}c.append(el('p','desc',r?CURTA[r[3]]||r[4]:sub));return c};
 $('main').replaceChildren(...(tab==='breve'?BREVE.map(([i,n])=>card(i,n,'Roda no Claude da conta compras (CB Santo André)'))
  :tab==='monitor'?[tile('🌡️','Temperatura','Última leitura da câmara fria. Toque para ver ou checar agora.',telaTemp),tile('🎭','Couvert','Contas do salão conferidas no Simphony. Toque para ver ou checar agora.',telaCouv)]
  :[...(tab==='gestao'?[tile('🏢','Escritório virtual','Agentes, pendências e o Gerente. Abre no Claude.',()=>window.open('https://claude.ai/artifact/QaairR9gEUqiiqKCxKKuQp','_blank'))]:[]),
   ...(tab==='loja'?[tile('⭐','Avaliações Google','Santo André: o resumo do dia sai à meia-noite no grupo NPS (Zapier). Toque para ver e responder no Google.',()=>window.open('https://business.google.com/reviews','_blank','noopener'))]:[]),
   ...(tab==='compras'?[tile('🗂️','Histórico de preços','Digite o item e veja quanto pagou.',telaHist),tile('🛒','Aprovar SDC','Confere com a cotação e você aprova.',telaSdc),tile('💲','Análise de cotação','Cotação do Drive x histórico de compra.',telaCot)]:[]),
   ...R.filter(r=>r[0]===tab).map(r=>card(r[1],r[2],label(r[3]),r))]))}
const disparadas={};
async function load(){if(!key())return setup();
 await Promise.all(R.filter(r=>r[0]===tab||disparadas[r[3]]).map(async r=>{try{const q=await api(r[3]+'/runs?per_page=1');if(!q.ok)throw q.status;
  const u=(await q.json()).workflow_runs[0]||{},t=disparadas[r[3]];
  if(t){if(!(Date.parse(u.created_at)>=t-60000))return;
   if(u.status==='completed'){delete disparadas[r[3]];popup(u.conclusion==='success'?'✅ Pronto':'❌ Falhou',r[1]+' '+r[2]+(u.conclusion==='success'?' terminou.':' não terminou.'))}}
  state[r[3]]=u}catch(e){state[r[3]]={err:e};if(e===401){toast('Chave inválida ou vencida');setup()}}}));draw()}
function sheet(...n){$('sheet').replaceChildren(...n);$('veil').hidden=false}
const close=()=>$('veil').hidden=true;
function btn(t,c,f){const b=el('button','big '+c,t);b.onclick=f;return b}
function ask(r){preparaSom();const[faz,quando]=DESC[r[3]]||[r[4],''];
 const n=[el('h2','',r[1]+' '+r[2]),el('p','',faz)];
 if(quando)n.push(el('p','','🕒 Roda sozinha: '+quando));
 n.push(el('p','','Última vez: '+label(r[3])));
 if(running(state[r[3]]))return sheet(...n,btn('Fechar','',close));
 if(r[3]==='plancompras-frutos.yml')n.push(btn('Atualizar agora','pri',()=>go(r,'0')));
 else if(r[3]==='pedidos-bebidas.yml')n.push(btn('Cotar agora','pri',()=>go(r,'0',{acao:'cotar'})),btn('Já dei o OK: enviar','',()=>go(r,'0')),btn('Só testar (não posta nem altera)','',()=>go(r,'1')));
 else if(r[5]===null)n.push(btn('Rodar agora','pri',()=>go(r,null)));
 else n.push(el('p','','Rodando de verdade: '+r[4]),btn('Rodar de verdade','pri',()=>go(r,'0')),btn('Só testar (não posta nem altera)','',()=>go(r,'1')));
 sheet(...n,btn('Fechar','',close))}
async function go(r,p,mais){close();const inputs=p===null?{}:{piloto:p,...(r[5]||{}),...(mais||{})};
 state[r[3]]={status:'queued',created_at:new Date().toISOString()};draw();
 try{const q=await api(r[3]+'/dispatches',{method:'POST',body:JSON.stringify({ref:'main',inputs})});
  if(!q.ok)throw q.status;disparadas[r[3]]=Date.now();toast('Disparado. Aviso aqui quando terminar.');setTimeout(load,8000)}
 catch(e){delete state[r[3]];toast('Não disparou ('+e+'). Confira a chave e a internet.');load()}}
function setup(){const i=el('input');i.type='password';i.placeholder='Cole aqui a chave do GitHub';i.autocomplete='off';
 sheet(el('h2','','Primeiro acesso'),el('p','','A chave fica guardada só neste aparelho.'),i,
  btn('Entrar','pri',()=>{if(!i.value.trim())return;try{localStorage.setItem('k',i.value.trim())}catch(e){return toast('Este navegador não deixa guardar a chave')}close();state={};load()}))}
// ---------- consultas: o robô grava o resultado no branch app-dados e o app lê ----------
const REPO='https://api.github.com/repos/hudson-oliveira-cb/cb-rotinas/';let vez=0;
const R$=v=>'R$ '+Number(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const dia=d=>d.slice(8)+'/'+d.slice(5,7);
function tile(i,n,sub,f){const c=el('div','card'),x=el('div','tx'),b=el('button','run','›');x.append(el('b','',n));b.setAttribute('aria-label',n);c.onclick=f;c.append(el('div','ic',i),x,b,el('p','desc',sub));return c}
async function ler(arq){const q=await fetch(REPO+'contents/dados/'+arq+'?ref=app-dados',{cache:'no-store',headers:{Authorization:'Bearer '+key(),Accept:'application/vnd.github.raw+json'}});
 if(q.status===403)throw'perm';if(q.status===404)return null;if(!q.ok)throw q.status;return q.json()}
async function consultar(arq,inputs,titulo,mostrar,wf='app-consulta.yml',tempo='cerca de 1 minuto'){const minha=++vez;preparaSom();$('aviso').hidden=true;
 const espera=el('p','','⏳ Consultando… leva '+tempo+'. Pode fechar que eu aviso quando ficar pronto.');
 sheet(el('h2','',titulo),espera,btn('Fechar e me avisar','',fechar));
 // se a tela de espera ainda está aberta, mostra direto; senão, popup
 const entrega=(ok,f)=>{if(espera.isConnected&&!$('veil').hidden){apita();f()}else popup(ok?'✅ Pronto':'❌ Não deu certo',titulo,ok?'Ver resultado':'Ver o erro',f)};
 const erro=t=>()=>sheet(el('h2','',titulo),el('p','',t),btn('Fechar','',fechar));
 try{const antes=await ler(arq);
  const q=await api(wf+'/dispatches',{method:'POST',body:JSON.stringify({ref:'main',inputs})});if(!q.ok)throw q.status;
  const fim=Date.now()+600000;let falhas=0;
  for(;;){await new Promise(r=>setTimeout(r,5000));if(minha!==vez)return;
   let d;try{d=await ler(arq);falhas=0}catch(e){if(e==='perm'||++falhas>5)throw e;continue}
   if(minha!==vez)return;
   if(d&&(!antes||d.gerado!==antes.gerado)){if(d.erro)return entrega(false,erro('❌ '+d.erro));return entrega(true,()=>mostrar(d))}
   if(Date.now()>fim)throw'demorou demais'}}
 catch(e){if(minha!==vez)return;entrega(false,erro(e==='perm'?'Falta uma permissão na chave: no GitHub, edite a chave "App Rotinas" e ponha Contents = Read-only.':'❌ Não consegui ('+e+').'))}}
const fechar=()=>close();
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
 const dias=sel([['15','Últimos 15 dias'],['30','Últimos 30 dias'],['60','Últimos 60 dias'],['90','Últimos 90 dias'],['180','Últimos 6 meses'],['365','Último ano']]);
 dias.value='30';const{caixa,escolhidas}=seletor();
 sheet(el('h2','','🗂️ Histórico de preços'),item,dias,caixa,btn('Buscar','pri',()=>{const t=item.value.trim(),l=escolhidas();if(t.length<3)return toast('Digite pelo menos 3 letras');if(!l.length)return toast('Escolha pelo menos uma loja');
  consultar('historico.json',{modo:'historico',item:t,dias:dias.value,lojas:l.join(',')},'🗂️ '+t,d=>{
   const n=[el('h2','','🗂️ '+d.busca),el('p','','Últimos '+d.dias+' dias · '+d.lojas.map(nl).join(', ')+(d.total_grupos>d.itens.length?' · mostrando '+d.itens.length+' de '+d.total_grupos+' produtos, digite um nome mais completo':''))];
   if(d.bloqueadas&&d.bloqueadas.length)n.push(el('p','','🔒 Seu usuário do Odoo não tem acesso a: '+d.bloqueadas.map(nl).join(', ')+'. Só as demais foram consultadas.'));
   if(!d.itens.length)n.push(el('p','','Nenhuma compra desse item no período.'));
   const blocos=[];
   const cons=c=>{if(!c)return el('small','','Consumo: não consegui calcular.');const und=c.und==='Units'?'und':c.und,q=v=>Number(v).toLocaleString('pt-BR',{maximumFractionDigits:1})+' '+und;
    return el('b','','📦 Consumo (30 dias): Santo André '+q(c.lojas.STA)+' · São Bernardo '+q(c.lojas.SBC))};
   d.itens.forEach(i=>{const x=linha(i.item+' ('+i.und+')',cons(i.consumo),'Menor: '+R$(i.menor.preco)+' · '+i.menor.forn+' · '+nl(i.menor.loja)+' '+dia(i.menor.data),'Última compra de cada loja:',
     ...i.por_loja.map(c=>nl(c.loja)+': '+R$(c.preco)+' · '+dia(c.data)+' · '+c.forn.split(' - ')[0]),...(i.sem.length?['Sem compra: '+i.sem.map(nl).join(', ')]:[]));
    const det=el('details'),sm=el('summary','',i.n+' compra(s), '+i.fornecedores+' fornecedor(es)');det.append(sm,...i.compras.map(c=>el('small','',dia(c.data)+' '+nl(c.loja)+' · '+R$(c.preco)+' x '+c.qtd+' · '+c.forn)));x.append(det);blocos.push(x)});
   const area=el('div');
   if(blocos.length>1){const s=el('select');s.setAttribute('aria-label','Produto');
    [['','Escolha o produto ('+blocos.length+')'],...d.itens.map((i,k)=>[String(k),i.item.replace(/ \[[^\]]*\]/,'')+' ('+i.und+')']),['*','Mostrar todos']].forEach(([v,t])=>{const o=el('option','',t);o.value=v;s.append(o)});
    s.onchange=()=>area.replaceChildren(...(s.value==='*'?blocos:s.value===''?[]:[blocos[+s.value]]));n.push(s,area)}
   else n.push(...blocos);
   sheet(...n,btn('Nova busca','',telaHist),btn('Fechar','',fechar))})}),btn('Fechar','',fechar))}
function telaSdc(){marcadas.clear();consultar('sdc.json',{modo:'sdc',piloto:'0'},'🛒 Solicitações pendentes',mostraSdc)}
const marcadas=new Set();
const curto=s=>s.loja+' · '+s.forn.split(' - ')[0]+' · '+R$(s.total);
function mostraSdc(d){for(const id of marcadas)if(!d.sdcs.some(s=>s.id===id))marcadas.delete(id);
 const n=[el('h2','','🛒 Solicitações pendentes')];
 if(!d.sdcs.length)return sheet(...n,el('p','','Nenhuma SDC pendente agora. ✅'),btn('Fechar','',fechar));
 n.push(el('p','',(d.alertas?d.alertas+' alerta(s) enviado(s) no Telegram. ':'')+'Marque para aprovar. Toque no nome para ver os itens.'));
 const aprovar=btn('','pri',()=>confirmar(d,d.sdcs.filter(s=>marcadas.has(s.id))));
 const conta=()=>{const l=d.sdcs.filter(s=>marcadas.has(s.id));aprovar.disabled=!l.length;aprovar.textContent=l.length?'Aprovar '+l.length+' marcada(s) · '+R$(l.reduce((t,s)=>t+s.total,0)):'Marque para aprovar'};
 const chips=el('div','chips');
 [['Marcar todas as OK',s=>s.ok],['Marcar todas',()=>true],['Limpar',()=>false]].forEach(([t,f])=>{const b=el('button','chip',t);b.onclick=()=>{marcadas.clear();d.sdcs.filter(f).forEach(s=>marcadas.add(s.id));mostraSdc(d)};chips.append(b)});
 n.push(chips);
 [['✅ Dentro dos critérios',true],['⚠️ Fora dos critérios',false]].forEach(([t,ok])=>{const g=d.sdcs.filter(s=>s.ok===ok);if(!g.length)return;n.push(el('h3','',t+' ('+g.length+')'));
  g.forEach(s=>{const r=el('div','res sdc'),c=el('input'),b=el('button','abre');c.type='checkbox';c.checked=marcadas.has(s.id);c.setAttribute('aria-label','Marcar '+s.nome);
   c.onchange=()=>{c.checked?marcadas.add(s.id):marcadas.delete(s.id);conta()};
   b.append(el('b','',curto(s)),el('small','',s.nome+' · '+s.itens.length+' item(ns)'+(s.avisada?' · 📨 avisada no Telegram':'')+(s.falha_alerta?' · falha no Telegram':'')),el('span','','›'));b.onclick=()=>umaSdc(d,s);r.append(c,b);n.push(r)})});
 conta();sheet(...n,aprovar,btn('Fechar','',fechar))}
function umaSdc(d,s){const n=[el('h2','',s.nome+' · '+s.loja),el('p','',s.forn+(s.comprador?' · '+s.comprador:'')+' · '+R$(s.total))];
 s.itens.forEach(i=>n.push(linha((i.st==='ok'?'✅ ':'⚠️ ')+i.item,i.qtd+' '+i.und+' x '+R$(i.preco),el('small',i.st==='ok'?'':'alto',i.ref))));
 sheet(...n,btn('Aprovar esta','pri',()=>confirmar(d,[s])),btn('Voltar','',()=>mostraSdc(d)))}
function confirmar(d,l){const fora=l.filter(s=>!s.ok).length;
 sheet(el('h2','','Aprovar '+l.length+' SDC(s)?'),...l.map(s=>linha((s.ok?'✅ ':'⚠️ ')+curto(s),s.nome)),
  el('p','','Total '+R$(l.reduce((t,s)=>t+s.total,0))+(fora?' · ATENÇÃO: '+fora+' fora dos critérios':'')+'. Viram pedido de compra no Odoo.'),
  btn('Sim, aprovar','pri',()=>consultar('aprovacao.json',{modo:'aprovar',sdc:l.map(s=>s.id).join(','),assinatura:l.map(s=>s.assinatura).join('|'),piloto:'0'},'Aprovando',r=>{
   const feitas=new Set(r.res.filter(x=>x.ok).map(x=>x.id));d.sdcs=d.sdcs.filter(s=>!feitas.has(s.id));d.alertas=0;feitas.forEach(id=>marcadas.delete(id));
   sheet(el('h2','','Resultado'),...r.res.map(x=>linha((x.ok?'✅ ':'⚠️ ')+x.msg)),btn('Voltar à lista','pri',()=>mostraSdc(d)),btn('Fechar','',fechar))})),
  btn('Voltar','',()=>mostraSdc(d)))}
// análise de cotação: confere na tela e só envia ao grupo se o Hudson confirmar
function cotar(piloto,arquivo){consultar('cotacao.json',{piloto,arquivo},'💲 Análise de cotação',mostraCot,'analise-cotacao.yml','de 3 a 5 minutos')}
function telaCot(){sheet(el('h2','','💲 Análise de cotação'),el('p','','Antes, salve a planilha no Drive em DIR COMPRAS/COTAÇÕES (WhatsApp → Compartilhar → Drive). Roda todas as salvas nos últimos 7 dias que ainda não têm a versão "ANALISADO".'),
 btn('Rodar completa','pri',()=>sheet(el('h2','','Rodar completa?'),el('p','','Manda uma mensagem por item e o Excel para o CB STA - Cotações e salva no Drive.'),
  btn('Sim, rodar','pri',()=>cotar('0','')),btn('Voltar','',telaCot))),
 btn('Só conferir na tela (não envia)','',()=>cotar('1','')),btn('Fechar','',fechar))}
function mostraCot(d){const ic={'APROVADO':'✅','REPROVADO':'❌'};
 const n=[el('h2','','💲 '+d.arquivo),el('p','',(d.piloto?'Nada foi enviado. ':'✅ Enviado ao CB STA - Cotações e salvo no Drive. ')+Object.entries(d.conta).filter(c=>c[1]).map(([k,v])=>v+' '+k.toLowerCase()).join(' · '))];
 d.itens.forEach(i=>n.push(linha((ic[i.res]||'⚠️')+' '+i.item+(i.und?' ('+i.und+')':''),i.oferta?'Cotado: '+R$(i.oferta[0])+' · '+i.oferta[1]:'Sem cotação',
  i.ref?'Referência: '+R$(i.ref[0])+' · '+i.ref[1].split(' - ')[0]+' · '+nl(i.ref[2])+' '+dia(i.ref[3]):'Sem referência comparável')));
 if(d.piloto)n.push(btn('Enviar ao grupo','pri',()=>sheet(el('h2','','Enviar ao grupo?'),el('p','',d.itens.length+' mensagens e o Excel vão para o CB STA - Cotações.'),
  btn('Sim, enviar','pri',()=>cotar('0',d.varios?'':d.arquivo)),btn('Voltar','',()=>mostraCot(d)))));
 sheet(...n,btn('Fechar','',fechar))}
$('refresh').onclick=load;setInterval(()=>{if(!document.hidden&&key()&&(Object.keys(disparadas).length||R.some(r=>r[0]===tab&&running(state[r[3]]))))load()},15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&key())load()});
draw();load();

// ---------- Monitor: robô da conta compras (repositório couvert-cb-sta) ----------
const REPO2='https://api.github.com/repos/comprascbsantoandre/couvert-cb-sta/';
const key2=()=>{try{return localStorage.getItem('k2')||''}catch(e){return''}};
const h2=()=>({Authorization:'Bearer '+key2(),Accept:'application/vnd.github+json'});
async function ler2(arq){const q=await fetch(REPO2+'contents/'+arq+'?ref=main',{cache:'no-store',headers:{...h2(),Accept:'application/vnd.github.raw+json'}});
 if(q.status===401||q.status===403)throw'perm';if(q.status===404)return null;if(!q.ok)throw q.status;return q.json()}
function setup2(volta){const i=el('input');i.type='password';i.placeholder='Cole aqui a chave da conta compras';i.autocomplete='off';
 sheet(el('h2','','Chave da conta compras'),el('p','','Uma vez só. Fica guardada só neste aparelho. Dá acesso ao repositório couvert-cb-sta.'),i,
  btn('Guardar','pri',()=>{if(!i.value.trim())return;try{localStorage.setItem('k2',i.value.trim())}catch(e){return toast('Este navegador não deixa guardar a chave')}volta()}),btn('Fechar','',fechar))}
const hora=iso=>{if(!iso)return'—';const d=new Date(iso),h=new Date(),hm=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});return d.toDateString()===h.toDateString()?'hoje às '+hm:d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' às '+hm};
const erro2=e=>e==='perm'?'A chave da conta compras não vale (vencida ou sem permissão). Toque em Trocar chave.':'Não consegui ler ('+e+').';
function telaMon(titulo,msg,mais){sheet(el('h2','',titulo),...(typeof msg==='string'?[el('p','',msg)]:msg),...(mais||[]))}
// dispara o workflow, espera o arquivo mudar e mostra
async function checar(titulo,arq,campo,wf,inputs,antes,mostrar){const minha=++vez;
 telaMon(titulo,'⏳ Checando agora… leva de 1 a 2 minutos. Pode esperar aqui.',[btn('Fechar','',fechar)]);
 try{const q=await fetch(REPO2+'actions/workflows/'+wf+'/dispatches',{method:'POST',headers:h2(),body:JSON.stringify({ref:'main',inputs})});
  if(q.status===401||q.status===403)throw'perm';if(!q.ok)throw q.status;
  const fim=Date.now()+420000;
  for(;;){await new Promise(r=>setTimeout(r,6000));if(minha!==vez)return;
   const d=await ler2(arq);if(minha!==vez)return;
   if(d&&d[campo]!==(antes&&antes[campo])){apita();return mostrar(d)}
   if(Date.now()>fim)throw'demorou demais'}}
 catch(e){if(minha===vez)telaMon(titulo,erro2(e),[btn('Tentar de novo','pri',()=>checar(titulo,arq,campo,wf,inputs,antes,mostrar)),btn('Fechar','',fechar)])}}
const trocar=v=>btn('Trocar chave','',()=>setup2(v));
async function telaTemp(){if(!key2())return setup2(telaTemp);telaMon('🌡️ Temperatura','Lendo…');
 try{mostraTemp(await ler2('dados/temperatura.json'))}catch(e){telaMon('🌡️ Temperatura',erro2(e),[trocar(telaTemp),btn('Fechar','',fechar)])}}
function mostraTemp(d){const T='🌡️ Temperatura',agora=btn('Checar agora','pri',()=>checar(T,'dados/temperatura.json','gerado','temperatura.yml',{silencioso:'true'},d,mostraTemp));
 if(!d||!d.sensores||!d.sensores.length)return telaMon(T,'Ainda sem leitura registrada. Toque em Checar agora.',[agora,btn('Fechar','',fechar)]);
 const ls=d.sensores.map(s=>{const ruim=s.situacao&&!/^OK$/i.test(s.situacao)&&!/estabiliz/i.test(s.situacao);
  const x=linha((ruim?'🚨 ':'✅ ')+s.nome+' · '+Number(s.temp).toFixed(1).replace('.',',')+' °C',
   (s.faixa?'Faixa '+s.faixa+' °C · ':'')+(s.situacao||''),(s.ambiente!=null?'Ambiente '+Number(s.ambiente).toFixed(1).replace('.',',')+' °C':''),
   s.fora_desde?'Fora da faixa desde '+s.fora_desde:'',(s.pico!=null?'Pico '+Number(s.pico).toFixed(1).replace('.',',')+' °C':''));
  if(ruim)x.firstChild.classList.add('alto');return x});
 telaMon(T,[el('p','','Última leitura: '+hora(d.gerado)),...ls],[agora,btn('Fechar','',fechar)])}
async function telaCouv(){if(!key2())return setup2(telaCouv);telaMon('🎭 Couvert','Lendo…');
 try{const hb=await ler2('dados/heartbeat.json');let est=null;
  if(hb&&hb.ultima_rodada){est=await ler2('dados/estado/'+hb.ultima_rodada.slice(0,10)+'.json')}
  mostraCouv(hb,est)}catch(e){telaMon('🎭 Couvert',erro2(e),[trocar(telaCouv),btn('Fechar','',fechar)])}}
function mostraCouv(hb,est){const T='🎭 Couvert',agora=btn('Checar agora','pri',()=>checar(T,'dados/heartbeat.json','ultima_rodada','couvert.yml',{},hb,async d=>{let e=null;try{e=await ler2('dados/estado/'+d.ultima_rodada.slice(0,10)+'.json')}catch(x){}mostraCouv(d,e)}));
 if(!hb)return telaMon(T,'Ainda sem rodada registrada. Toque em Checar agora.',[agora,btn('Fechar','',fechar)]);
 const c=Object.values((est&&est.contas)||{}),ab=c.filter(x=>x.status==='aberta').length,al=c.filter(x=>x.alertado),co=c.filter(x=>x.corrigida).length,gr=c.filter(x=>x.graves&&x.graves.length).length;
 const pend=al.length-co;
 telaMon(T,[el('p','','Última rodada: '+hora(hb.ultima_rodada)),
  linha('Contas lidas hoje: '+(hb.contas_lidas!=null?hb.contas_lidas:c.length),'Abertas agora: '+ab),
  linha((pend>0?'🚨 ':'✅ ')+'Alertas: '+al.length,co+' corrigidas'+(pend>0?' · '+pend+' ainda em aberto':'')+(gr?' · '+gr+' com problema grave':''))],[agora,trocar(()=>telaCouv()),btn('Fechar','',fechar)])}

// link "Atualizar estoque" de dentro da planilha: abre já na janela do botão
async function atalho(){if(location.hash!=='#frutos'||!key())return;history.replaceState(null,'',location.pathname);tab='compras';draw();await load();ask(R.find(r=>r[3]==='plancompras-frutos.yml'))}
addEventListener('hashchange',atalho);atalho();
