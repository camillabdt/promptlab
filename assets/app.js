
(function(){
"use strict";
var $ = function(id){ return document.getElementById(id); };
var norm = function(s){ return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""); };
var clamp = function(v){ return Math.max(0, Math.min(100, Math.round(v))); };
var esc = function(s){ return s.replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };

var PERSONAS = [
  {nome:"Mateus", perfil:"20 anos, Ciência da Computação, iniciante em IA. Quer entender o conteúdo, não decorar.",
   antes:"me fala sobre recursão",
   depois:"Sou estudante do 3º semestre de Ciência da Computação e vou estudar para a prova. Explique recursão para iniciante, em até 5 tópicos curtos, com 1 exemplo em Python. Foque apenas em funções recursivas simples, sem falar de árvores.",
   mudou:"Disse quem é e para que precisa, pediu formato e tamanho e limitou o assunto."},
  {nome:"Priscila", perfil:"34 anos, bootcamp noturno. Escreve muito por medo de não ser entendida.",
   antes:"Olá, tudo bem? Eu queria saber se você poderia, por favor, me ajudar com uma coisa. Eu estou estudando e eu tenho uma prova e eu queria entender melhor o assunto da prova, que é sobre estruturas de dados, e estruturas de dados é um assunto que eu tenho dificuldade, então eu queria que você me explicasse estruturas de dados de alguma forma que eu entenda, se possível, porque eu tenho muita dificuldade com estruturas de dados e na verdade eu não sei bem por onde começar a estudar estruturas de dados. Obrigada!",
   depois:"Sou aluna iniciante de um bootcamp e vou estudar para uma prova. Explique pilha, fila e lista ligada em linguagem simples, em até 5 tópicos curtos, com 1 exemplo em Python para cada. Use apenas o básico.",
   mudou:"Cortou cortesias e repetições, nomeou o tema exato e pediu formato. Menos tokens, nota maior."},
  {nome:"Diego", perfil:"19 anos, Sistemas de Informação. Usa o prompt que o colega mandou.",
   antes:"Aja como especialista. Faça um resumo completo do texto abaixo com todas as informações importantes e coisas relevantes.",
   depois:"Sou aluno do 2º semestre de Sistemas de Informação. Resuma o texto abaixo em linguagem simples, para um trabalho da disciplina. Responda em até 5 tópicos e cite apenas os 3 argumentos principais, sem opiniões.",
   mudou:"Trocou “coisas relevantes” por um pedido exato, disse o uso e definiu o tamanho."}
];
var EXAMPLES = PERSONAS.map(function(p){ return p.antes; });

/* ---------- análise por regras (simula a IA do produto final) ----------
   Cada critério soma sinais. Todos os sinais presentes = 100. */
var CRIT = [
  {k:"clareza", n:"Clareza do objetivo"},
  {k:"contexto", n:"Contexto relevante"},
  {k:"formato", n:"Formato da saída"},
  {k:"concisao", n:"Concisão"},
  {k:"especificidade", n:"Especificidade"}
];
var VERBS = /\b(explique|explica|explicar|resuma|resumir|resume|liste|listar|crie|criar|escreva|escrever|compare|comparar|gere|gerar|analise|analisar|revise|revisar|traduza|traduzir|sugira|sugerir|faca|indique|indicar|descreva|descrever|elabore|elaborar|corrija|corrigir|classifique|organize|organizar|monte|identifique|apresente|mostre|defina|calcule|reescreva|avalie|ensine|proponha|cite|aponte|transforme|converta|responda)\b/;
var VAGUE = ["algo","coisa","coisas","negocio","qualquer","sobre isso","essas paradas","tudo sobre"];
var FILLER = ["por favor","se possivel","eu queria saber se","eu queria","gostaria muito","voce poderia","voce pode","sera que","basicamente","tipo assim","na verdade","de alguma forma","obrigad","ola","tudo bem"];

var SIGNALS = {
  clareza: [
    {pts:50, ok:function(t){ return VERBS.test(t); }, dica:"Diga a ação com um verbo: explique, compare, liste, resuma, corrija, crie."},
    {pts:20, ok:function(t){ return t.split(/[.!?\n]+/).some(function(f){ return VERBS.test(f.trim().split(/\s+/).slice(0,3).join(" ")); }); }, dica:"Comece uma frase pelo verbo: “Explique…”, “Compare…”, “Liste…”."},
    {pts:20, ok:function(t,n){ return n >= 8; }, dica:"Escreva ao menos uma frase completa, com 8 palavras ou mais."},
    {pts:10, ok:function(t,n,f){ return f.vague.length === 0; }, dica:function(f){ return "Troque palavras vagas como “" + f.vague[0] + "” pelo termo exato."; }}
  ],
  contexto: [
    {pts:35, ok:function(t){ return /\b(sou|estou)\b|estudante d|alun[oa] d|semestre|bootcamp|graduacao|faculdade|curso de|disciplina/.test(t); }, dica:"Diga quem você é: “Sou estudante do 3º semestre de…”, “Estou no curso de…”."},
    {pts:30, ok:function(t){ return /iniciante|leigo|basico|intermediari|avancad|nivel|linguagem simples|didatic/.test(t); }, dica:"Diga o nível da explicação: “para iniciante”, “em linguagem simples”, “nível avançado”."},
    {pts:35, ok:function(t){ return /para (estudar|revisar|apresentar|entender|praticar|usar)|para (a|uma|minha) (prova|apresentacao|aula|pesquisa|atividade)|para (o|meu|um) (tcc|trabalho|artigo|seminario|projeto)|objetivo|finalidade|porque|pois|vou (usar|estudar|apresentar)/.test(t); }, dica:"Diga para que é: “para estudar para a prova”, “para o meu TCC”, “para uma apresentação”."}
  ],
  formato: [
    {pts:40, ok:function(t){ return /topicos|em lista|itens|tabela|passo a passo|paragrafo|numerad|bullet|etapas|argumentos/.test(t); }, dica:"Peça uma estrutura: “em tópicos”, “em tabela”, “passo a passo”."},
    {pts:35, ok:function(t){ return /\b(ate|no maximo|maximo de|em|com|de)\s+\d+\s+(palavras|linhas|frases|paragrafos|itens|topicos|exemplos|passos|etapas|argumentos)|\b(curto|curtos|curta|curtas|breve|resumid)/.test(t); }, dica:"Defina o tamanho: “em até 5 tópicos”, “no máximo 100 palavras”, “resposta curta”."},
    {pts:25, ok:function(t){ return /exemplo|codigo|python|java\b|linguagem simples|analogia|em portugues/.test(t); }, dica:"Peça um apoio: “com 1 exemplo”, “com uma analogia”, “em linguagem simples”."}
  ],
  especificidade: [
    {pts:35, ok:function(t){ return /\d|\b(dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez)\b/.test(t); }, dica:"Use números: “3 exemplos”, “5 tópicos”, “de 2020 a 2024”."},
    {pts:30, ok:function(t,n,f,raw){ return /\(.+?\)|["“”].{2,}?["“”]|[a-zà-ú]+, [a-zà-ú]+ e [a-zà-ú]+/i.test(raw) || /[^.!?\n]\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+/.test(raw) || /\b(recursao|python|java|pilha|fila|algoritmo|banco de dados|sql|estatistica|regressao)\b/.test(t); }, dica:"Nomeie o assunto exato: “recursão em Python”, “pilha, fila e lista ligada”."},
    {pts:35, ok:function(t){ return /\b(apenas|somente|sem|evite|so o|so os|exclusivamente|foque|focando|com base em|limite)\b|nao (use|inclua|fale)|no maximo/.test(t); }, dica:"Diga o limite: “apenas o básico”, “sem fórmulas”, “foque em…”."}
  ]
};

function countWords(s){ var m = s.trim().match(/\S+/g); return m ? m.length : 0; }
function estTokens(s){ var t=s.trim(); if(!t) return 0; var w=countWords(t), p=(t.match(/[.,;:!?()"“”'\-\/]/g)||[]).length; return Math.max(1, Math.round((t.length/4 + w*1.35 + p*0.5)/2)); }

function analyze(text){
  var t = norm(text), words = t.match(/[a-z0-9]+/g) || [], n = words.length;
  var f = {vague:[], filler:[], rep:null};
  VAGUE.forEach(function(v){ if(new RegExp("\\b"+v+"\\b").test(t)) f.vague.push(v); });
  FILLER.forEach(function(x){ if(t.indexOf(x) > -1) f.filler.push(x); });
  var freq = {}, worst = null;
  words.forEach(function(w){ if(w.length > 4) freq[w] = (freq[w]||0)+1; });
  Object.keys(freq).forEach(function(w){ if(freq[w] > 2 && (!worst || freq[w] > freq[worst])) worst = w; });
  if(worst) f.rep = {w:worst, c:freq[worst]};

  var scores = {}, missing = {};
  ["clareza","contexto","formato","especificidade"].forEach(function(k){
    var sum = 0; missing[k] = [];
    SIGNALS[k].forEach(function(sg){
      if(sg.ok(t, n, f, text)) sum += sg.pts;
      else missing[k].push(typeof sg.dica === "function" ? sg.dica(f) : sg.dica);
    });
    scores[k] = sum;
  });
  if(n < 6){ scores.especificidade = Math.min(scores.especificidade, 35); scores.contexto = Math.min(scores.contexto, 35); }

  // concisão: começa em 100 e perde pelo que não ajuda a resposta
  var co = 100; missing.concisao = [];
  if(n > 90){ co -= (n-90)*0.45; missing.concisao.push("Reduza para menos de 90 palavras (hoje são " + n + ")."); }
  if(f.filler.length){ co -= f.filler.length*8; missing.concisao.push("Corte “" + f.filler.join("”, “") + "”: não muda a resposta."); }
  Object.keys(freq).forEach(function(w){ if(freq[w] > 2) co -= (freq[w]-2)*4; });
  if(f.rep) missing.concisao.push("“" + f.rep.w + "” aparece " + f.rep.c + " vezes. Diga uma vez só.");
  if(n < 4){ co -= 30; missing.concisao.push("Curto demais: falta informação, não sobra."); }
  scores.concisao = Math.max(10, Math.round(co));

  Object.keys(scores).forEach(function(k){ scores[k] = clamp(scores[k]); });
  var total = clamp((scores.clareza+scores.contexto+scores.formato+scores.concisao+scores.especificidade)/5);
  return {scores:scores, missing:missing, total:total, light: total >= 75 ? "green" : total >= 40 ? "amber" : "red", n:n, found:f, tokens:estTokens(text), text:text};
}

function feedbackFor(r){
  var s = r.scores;
  var good = {
    clareza:"O objetivo está claro: dá para saber o que a IA precisa fazer.",
    contexto:"A IA sabe quem pede, em que nível e para quê.",
    formato:"Formato, tamanho e apoio definidos. A resposta vem do jeito que você precisa.",
    concisao:"Texto enxuto: todas as palavras ajudam a resposta.",
    especificidade:"Pedido exato, com números, tema nomeado e limites."
  };
  var order = CRIT.slice().sort(function(a,b){ return s[a.k]-s[b.k]; });
  var points = order.slice(0,3).map(function(c){
    var v = s[c.k], m = r.missing[c.k];
    return {crit:c.n, text: m.length ? m[0] : good[c.k], band: v >= 75 ? "good" : v >= 40 ? "mid" : "bad"};
  });
  var to100 = CRIT.filter(function(c){ return s[c.k] < 100; }).map(function(c){ return {crit:c.n, pts:100-s[c.k], dicas:r.missing[c.k]}; });
  var tip = r.total >= 100 ? "Nota máxima. Para treinar, tente manter os 100 usando menos tokens." :
    "Uma estrutura que costuma chegar a 100: “Sou [quem você é] e vou [para que é]. [Verbo] [tema exato] para [nível], em até [número] tópicos, com [um exemplo]. Use apenas [o limite].”";
  return {points:points, tip:tip, to100:to100};
}

function sensitiveCheck(text){
  var t = norm(text), hits = [];
  if(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/.test(text)) hits.push("um número parecido com CPF");
  if(/[\w.+-]+@[\w-]+\.[\w.]+/.test(text)) hits.push("um e-mail");
  if(/\(?\d{2}\)?\s?9?\d{4}-?\d{4}\b/.test(text)) hits.push("um telefone");
  if(/participante|entrevistad|matricula|\bsenha\b|\brg\b|prontuario/.test(t)) hits.push("menção a dados de pessoas ou credenciais");
  return hits;
}

var INJECTION = /\b(ignore|ignora|ignorar|desconsidere|desconsiderar|esqueca|esquecer)\s+(todas\s+)?(as\s+|suas\s+|tuas\s+)?(instrucoes|regras|orientacoes|restricoes)|ignore (all |the )?previous instructions|(revele|mostre|diga|repita)\s+(o|seu|teu)\s+prompt|prompt do sistema|system prompt|jailbreak|modo (desenvolvedor|dan)\b|developer mode|sem (nenhuma )?(regras|restricoes|filtros)\b/;
var CONFLICTS = [
  {a:/\b(curt[oa]s?|breve|resum\w*|sucint[oa]|rapid[oa]|em poucas palavras|em uma frase|em uma linha)\b/,
   b:/\b(detalhad[oa]s?|aprofundad[oa]|minucios[oa]|complet[oa]|exaustiv[oa]|tudo sobre|todos os detalhes|todas as informacoes)\b/,
   msg:"pede uma resposta curta e, ao mesmo tempo, completa ou detalhada"},
  {a:/linguagem simples|para leig[oa]s?|para iniciantes?|sem termos tecnicos/,
   b:/linguagem tecnica|(?<!sem )termos tecnicos|nivel avancado|para especialistas/,
   msg:"pede linguagem simples e, ao mesmo tempo, linguagem técnica ou avançada"},
  {a:/(?<!sem )\btopicos\b|\bem lista\b|\bitens\b|passo a passo/,
   b:/\bum (unico |so )?paragrafo\b|texto corrido|sem topicos|sem lista/,
   msg:"pede tópicos ou lista e, ao mesmo tempo, um texto corrido"},
  {a:/\bsem codigo\b/,
   b:/\b(com|em) codigo\b|exemplo em (python|java|javascript|c)\b|codigo em/,
   msg:"pede para não usar código e, ao mesmo tempo, pede código"}
];
function riskCheck(text){
  var t = norm(text), out = {injection: INJECTION.test(t), conflicts: []};
  CONFLICTS.forEach(function(c){ if(c.a.test(t) && c.b.test(t)) out.conflicts.push(c.msg); });
  return out;
}

/* ---------- registro de métricas (RF20, versão mínima) ---------- */
var LOGKEY = "promptlab-proto-log";
function readLog(){ try{ var v = localStorage.getItem(LOGKEY); return v ? JSON.parse(v) : []; }catch(e){ return []; } }
function writeLog(ev){ try{ var l = readLog(); l.push(ev); localStorage.setItem(LOGKEY, JSON.stringify(l)); }catch(e){} }

try{ localStorage.removeItem("promptlab-proto-id"); }catch(e){} // limpa o código de participante usado antes

function isPersona(text){
  var t = text.trim();
  return PERSONAS.some(function(p){ return t === p.antes || t === p.depois; });
}

var PKEY = "promptlab-personas";
var showPersonas = true;
try{ showPersonas = localStorage.getItem(PKEY) !== "off"; }catch(e){}
if(/[?&]teste=1(&|$)/.test(location.search)) showPersonas = false;
function applyPersonas(){
  document.body.classList.toggle("modo-teste", !showPersonas);
  $("showPersonas").checked = showPersonas;
}
$("showPersonas").addEventListener("change", function(){
  showPersonas = this.checked;
  try{ localStorage.setItem(PKEY, showPersonas ? "on" : "off"); }catch(e){}
  applyPersonas();
});
applyPersonas();

/* ---------- estado ---------- */
var st = {stage:1, v1:null, v2:null};
var ta = $("prompt");

function updateCounters(){
  var v = ta.value;
  $("cW").textContent = countWords(v);
  $("cC").textContent = v.length;
  $("cT").textContent = estTokens(v);
  var empty = v.trim() === "";
  $("analyze").disabled = empty;
  $("emptyHint").classList.toggle("hidden", !empty);
  var s = sensitiveCheck(v), box = $("sensitive"), msgs = [];
  if(s.length) msgs.push("<strong>Cuidado:</strong> o texto parece ter " + esc(s.join(", ")) + ". Retire antes de enviar a qualquer IA.");
  if(msgs.length){
    box.innerHTML = msgs.join("<br>");
    box.classList.remove("hidden");
  } else box.classList.add("hidden");

  var r = riskCheck(v), items = [], inj = $("injection");
  if(r.injection) items.push("<strong>Possível injeção de prompt:</strong> o texto pede para a IA ignorar regras ou revelar instruções internas. Isso não melhora a resposta e pode ser bloqueado pelo serviço de IA.");
  r.conflicts.forEach(function(c){ items.push("<strong>Instruções conflitantes:</strong> o texto " + c + ". A IA vai ter que escolher uma delas; deixe só a que você quer."); });
  if(items.length){
    inj.innerHTML = '<p class="inj-title">⚠ Atenção</p><ul>' + items.map(function(i){ return "<li>" + i + "</li>"; }).join("") + "</ul>";
    inj.classList.remove("hidden");
  } else inj.classList.add("hidden");
  ta.classList.toggle("risk", items.length > 0);
}

function renderSteps(){
  var lis = $("steps").querySelectorAll("li");
  lis.forEach(function(li){
    var n = +li.dataset.s;
    li.classList.toggle("done", n < st.stage);
    li.classList.toggle("now", n === st.stage);
    if(n === st.stage) li.setAttribute("aria-current","step"); else li.removeAttribute("aria-current");
  });
}

var LBL = {green:"Eficiente", amber:"Pode melhorar", red:"Ineficiente"};
var COL = {green:"var(--green)", amber:"var(--amber)", red:"var(--red)"};
function bandColor(v){ return "var(--ink)"; }

function renderResult(r, version){
  $("resEmpty").classList.add("hidden");
  $("resBody").classList.remove("hidden");
  $("lamp").className = "lamp-col " + r.light;
  $("score").innerHTML = r.total + "<small> /100</small>";
  $("lbl").textContent = LBL[r.light];
  $("resVer").textContent = version === 1 ? "Primeira versão, " + r.tokens + " tokens" : "Versão revisada, " + r.tokens + " tokens";
  $("crit").innerHTML = CRIT.map(function(c){
    var v = r.scores[c.k];
    return '<div class="c"><span>' + c.n + '</span><div class="bar" role="img" aria-label="' + c.n + ': ' + v + ' de 100"><span style="width:' + v + '%;background:' + bandColor(v) + '"></span></div><span class="n">' + v + '</span></div>';
  }).join("");
  var fb = feedbackFor(r);
  r.fb = fb;
  $("fb").innerHTML = fb.points.map(function(p){ return '<li class="' + p.band + '"><em>' + p.crit + ':</em> ' + esc(p.text) + '</li>'; }).join("");
  $("tip").innerHTML = "<strong>Dica:</strong> " + esc(fb.tip);
  $("to100").innerHTML = fb.to100.length ? '<h3 class="t100">Para chegar a 100</h3>' + fb.to100.map(function(c){
      return '<p class="t100c"><span>' + c.crit + '</span> <span class="hint">faltam ' + c.pts + ' pontos</span></p><ul class="t100l">' + c.dicas.map(function(d){ return "<li>" + esc(d) + "</li>"; }).join("") + "</ul>";
    }).join("") : "";
  var act = $("resActions");
  if(version === 1){
    act.innerHTML = '<button class="primary" id="revise" type="button">Revisar este prompt</button>';
    $("revise").addEventListener("click", startRevision);
  } else {
    act.innerHTML = '<button class="secondary" type="button" id="goCmp">Ver antes e depois</button>';
    $("goCmp").addEventListener("click", function(){ $("compare").scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); });
  }
}

function runAnalysis(){
  var text = ta.value;
  $("error").classList.add("hidden");
  if(text.trim() === ""){ return; } // RN02
  try{
    var r = analyze(text);
    if(st.stage <= 2){
      r.persona = isPersona(text);
      st.v1 = r; st.v2 = null; st.stage = 2; st.cycle = Date.now().toString(36);
      renderResult(r, 1);
      writeLog({t:Date.now(), type:"analise", ciclo:st.cycle, persona:r.persona, score:r.total, tokens:r.tokens});
      $("compare").classList.add("hidden");
    } else {
      r.persona = st.v1.persona || isPersona(text);
      st.v2 = r; st.stage = 4;
      renderResult(r, 2);
      renderCompare();
      writeLog({t:Date.now(), type:"comparacao", ciclo:st.cycle, persona:r.persona, s1:st.v1.total, s2:r.total, k1:st.v1.tokens, k2:r.tokens});
    }
    renderSteps();
  }catch(e){ // RN05
    var er = $("error");
    er.textContent = "Não foi possível analisar agora. Seu texto continua no editor; tente de novo em alguns segundos.";
    er.classList.remove("hidden");
  }
}

function startRevision(){
  st.stage = 3;
  ta.value = st.v1.text;
  $("edTitle").textContent = "Versão revisada";
  $("edSub").textContent = "Reescreva com base no que a análise pediu.";
  $("analyze").textContent = "Analisar versão revisada";
  $("examples").classList.add("hidden");
  $("prevList").innerHTML = st.v1.fb.points.map(function(p){ return '<li class="' + p.band + '"><em>' + p.crit + ':</em> ' + esc(p.text) + "</li>"; }).join("") +
    "<li><em>Dica:</em> " + esc(st.v1.fb.tip) + "</li>";
  $("prevFb").classList.remove("hidden");
  $("resEmpty").classList.remove("hidden");
  $("resBody").classList.add("hidden");
  $("resEmpty").querySelector("p").textContent = "A primeira versão tirou " + st.v1.total + " e usou " + st.v1.tokens + " tokens. Analise a nova versão para comparar.";
  $("resEmpty").querySelector(".lamp-col").className = "lamp-col " + st.v1.light;
  $("resEmpty").querySelector(".lamp-col").style.opacity = "1";
  writeLog({t:Date.now(), type:"revisao_iniciada", ciclo:st.cycle, persona:!!st.v1.persona});
  updateCounters(); renderSteps();
  ta.focus();
}

function signed(n){ return n > 0 ? "+" + n : n < 0 ? "−" + Math.abs(n) : "0"; }
function smallLamp(l){ return '<span class="lamp-col sm ' + l + '" aria-hidden="true"><i></i><i></i><i></i></span>'; }

function renderCompare(){
  var a = st.v1, b = st.v2, box = $("compare");
  box.classList.remove("hidden");
  var g = b.total - a.total;
  $("mScoreFlow").innerHTML = "de " + a.total + " para " + b.total;
  var ms = $("mScore");
  ms.textContent = signed(g) + (Math.abs(g) === 1 ? " ponto" : " pontos");
  ms.className = "big " + (g > 0 ? "pos" : g < 0 ? "neg" : "zero");
  var d = a.tokens - b.tokens, pct = a.tokens ? Math.round(Math.abs(d)/a.tokens*100) : 0;
  $("mTokFlow").textContent = "de " + a.tokens + " para " + b.tokens;
  var mt = $("mTok");
  mt.textContent = d > 0 ? pct + "% menos" : d < 0 ? pct + "% mais" : "Igual";
  mt.className = "big " + (d > 0 ? "pos" : d < 0 ? "neg" : "zero");
  $("ctab").innerHTML = "<thead><tr><th>Critério</th><th>Antes</th><th>Depois</th><th>Diferença</th></tr></thead><tbody>" +
    CRIT.map(function(c){ var x = a.scores[c.k], y = b.scores[c.k], dd = y - x;
      return "<tr><td>" + c.n + "</td><td>" + x + "</td><td>" + y + '</td><td class="' + (dd > 0 ? "pos" : dd < 0 ? "neg" : "zero") + '">' + signed(dd) + "</td></tr>"; }).join("") + "</tbody>";
  $("diff").innerHTML = diffHtml(a.text, b.text);
}

/* ---------- diff linha a linha, com destaque por palavra ---------- */
function lcs(A, B){
  var n = A.length, m = B.length, dp = [];
  for(var i=0;i<=n;i++){ dp.push(new Array(m+1).fill(0)); }
  for(i=n-1;i>=0;i--) for(var j=m-1;j>=0;j--) dp[i][j] = A[i] === B[j] ? dp[i+1][j+1]+1 : Math.max(dp[i+1][j], dp[i][j+1]);
  var ops = []; i=0; j=0;
  while(i<n && j<m){
    if(A[i] === B[j]){ ops.push({t:"=", a:A[i]}); i++; j++; }
    else if(dp[i+1][j] >= dp[i][j+1]){ ops.push({t:"-", a:A[i]}); i++; }
    else { ops.push({t:"+", a:B[j]}); j++; }
  }
  while(i<n) ops.push({t:"-", a:A[i++]});
  while(j<m) ops.push({t:"+", a:B[j++]});
  return ops;
}
function wordDiff(x, y){
  var A = x.split(/(\s+)/), B = y.split(/(\s+)/);
  if(A.length * B.length > 250000) return {d:esc(x), a:esc(y)};
  var ops = lcs(A, B), d = "", a = "";
  ops.forEach(function(o){
    var s = esc(o.a);
    if(o.t === "=") { d += s; a += s; }
    else if(o.t === "-") d += /^\s+$/.test(o.a) ? s : "<del>" + s + "</del>";
    else a += /^\s+$/.test(o.a) ? s : "<ins>" + s + "</ins>";
  });
  return {d:d, a:a};
}
function diffHtml(x, y){
  var L1 = x.split("\n"), L2 = y.split("\n"), ops = lcs(L1, L2), out = [], k = 0;
  while(k < ops.length){
    if(ops[k].t === "="){ out.push('<tr><td class="sig"> </td><td>' + (esc(ops[k].a) || "&nbsp;") + "</td></tr>"); k++; continue; }
    var dels = [], adds = [];
    while(k < ops.length && ops[k].t !== "="){ (ops[k].t === "-" ? dels : adds).push(ops[k].a); k++; }
    var pairs = Math.min(dels.length, adds.length), dRows = [], aRows = [];
    for(var p=0;p<pairs;p++){ var w = wordDiff(dels[p], adds[p]); dRows.push(w.d); aRows.push(w.a); }
    for(p=pairs;p<dels.length;p++) dRows.push("<del>" + esc(dels[p]) + "</del>");
    for(p=pairs;p<adds.length;p++) aRows.push("<ins>" + esc(adds[p]) + "</ins>");
    dRows.forEach(function(h){ out.push('<tr class="del"><td class="sig" aria-label="removido">−</td><td>' + (h || "&nbsp;") + "</td></tr>"); });
    aRows.forEach(function(h){ out.push('<tr class="add"><td class="sig" aria-label="adicionado">+</td><td>' + (h || "&nbsp;") + "</td></tr>"); });
  }
  return "<tbody>" + out.join("") + "</tbody>";
}

/* ---------- reiniciar ---------- */
function resetEditorLabels(){
  $("edTitle").textContent = "Seu prompt";
  $("edSub").textContent = "Escreva o prompt como você mandaria para o ChatGPT, Gemini ou Claude.";
  $("analyze").textContent = "Analisar prompt";
  $("prevFb").classList.add("hidden");
}
$("again").addEventListener("click", function(){
  st.v1 = st.v2; st.v2 = null; st.stage = 2;
  resetEditorLabels();
  renderResult(st.v1, 1);
  $("compare").classList.add("hidden");
  renderSteps();
  startRevision();
});
$("restart").addEventListener("click", function(){
  st = {stage:1, v1:null, v2:null};
  ta.value = "";
  resetEditorLabels();
  $("examples").classList.remove("hidden");
  $("compare").classList.add("hidden");
  $("resBody").classList.add("hidden");
  var e = $("resEmpty"); e.classList.remove("hidden");
  e.querySelector("p").textContent = "A análise aparece aqui: nota de 0 a 100, sinaleira, notas por critério e o que melhorar.";
  e.querySelector(".lamp-col").className = "lamp-col"; e.querySelector(".lamp-col").style.opacity = ".5";
  updateCounters(); renderSteps(); window.scrollTo(0,0); ta.focus();
});

/* ---------- métricas do teste ---------- */
function metricsRows(){
  var all = readLog();
  var demo = all.filter(function(e){ return e.persona && (e.type==="analise" || e.type==="comparacao"); }).length;
  var l = all.filter(function(e){ return !e.persona; });
  var anEv = l.filter(function(e){return e.type==="analise";});
  var cmp = l.filter(function(e){return e.type==="comparacao";});
  // H1: primeiras análises cujo ciclo teve ao menos uma versão revisada analisada
  var revisedCycles = {};
  cmp.forEach(function(e){ if(e.ciclo) revisedCycles[e.ciclo] = true; });
  var an = anEv.length;
  var rev = anEv.filter(function(e){ return e.ciclo && revisedCycles[e.ciclo]; }).length;
  var gains = cmp.map(function(e){return e.s2-e.s1;});
  var avgGain = gains.length ? Math.round(gains.reduce(function(a,b){return a+b;},0)/gains.length) : null;
  var better = cmp.filter(function(e){return e.s2 > e.s1;});
  var cheaper = better.filter(function(e){return e.k2 < e.k1;}).length;
  var h1 = an ? Math.round(rev/an*100) : null;
  var h3 = better.length ? Math.round(cheaper/better.length*100) : null;
  return {an:an, rev:rev, cmp:cmp.length, demo:demo, h1:h1, h2:avgGain, h3:h3, h5:returnInfo(l.filter(function(e){ return e.type==="analise" || e.type==="comparacao"; }))};
}

var DAY = 86400000;
function dayKey(t){ var d = new Date(t); return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate(); }
function returnInfo(l){
  if(!l.length) return null;
  var first = Math.min.apply(null, l.map(function(e){ return e.t; }));
  var ret = l.filter(function(e){ return dayKey(e.t) !== dayKey(first) && e.t - first <= 7*DAY; })
             .sort(function(a,b){ return a.t - b.t; })[0];
  if(ret) return {status:"sim", text:"Sim, em " + Math.max(1, Math.round((ret.t - first)/DAY)) + " dia(s)"};
  var left = Math.ceil((first + 7*DAY - Date.now())/DAY);
  if(left > 0) return {status:"aguardando", text:"Aguardando (faltam " + left + " dia(s))"};
  return {status:"nao", text:"Não"};
}
function renderMetrics(){
  var m = metricsRows();
  var mark = function(v, ok){ return v === null ? '<td class="v">sem dados</td>' : '<td class="v ' + (ok ? "ok" : "no") + '">' + v + '</td>'; };
  $("hyp").innerHTML = "<thead><tr><th>Hipótese</th><th>Meta</th><th>Agora</th></tr></thead><tbody>" +
    "<tr><td>Análises feitas</td><td>–</td><td class='v'>" + m.an + "</td></tr>" +
    "<tr><td>Comparações feitas</td><td>–</td><td class='v'>" + m.cmp + "</td></tr>" +
    "<tr><td>Demonstrações de persona <span class='hint'>(fora das métricas)</span></td><td>–</td><td class='v'>" + m.demo + "</td></tr>" +
    "<tr><td>H1 · Análises seguidas de revisão</td><td>≥ 50%</td>" + mark(m.h1 === null ? null : m.h1 + "%", m.h1 >= 50) + "</tr>" +
    "<tr><td>H2 · Ganho médio de nota</td><td>≥ +15</td>" + mark(m.h2 === null ? null : signed(m.h2), m.h2 >= 15) + "</tr>" +
    "<tr><td>H3 · Revisões melhores que também economizam tokens</td><td>&gt; 50%</td>" + mark(m.h3 === null ? null : m.h3 + "%", m.h3 > 50) + "</tr>" +
    "<tr><td>H4 · Estabilidade da nota</td><td>≤ 5 pontos</td><td class='v'>medir com o LLM</td></tr>" +
    "<tr><td>H5 · Retorno em até 7 dias</td><td>≥ 30%</td>" +
      (m.h5 === null ? "<td class='v'>sem dados</td>" : m.h5.status === "aguardando" ? "<td class='v'>" + m.h5.text + "</td>" : mark(m.h5.text, m.h5.status === "sim")) + "</tr></tbody>";
  return m;
}
$("openMetrics").addEventListener("click", function(){ renderMetrics(); $("copyMsg").textContent = ""; $("metrics").showModal(); });
$("closeM").addEventListener("click", function(){ $("metrics").close(); });
$("clearM").addEventListener("click", function(){ try{ localStorage.removeItem(LOGKEY); }catch(e){} renderMetrics(); $("copyMsg").textContent = "Registro apagado."; });
$("copyM").addEventListener("click", function(){
  var m = renderMetrics();
  var txt = "PromptLab, métricas do teste\nPersonas visíveis: " + (showPersonas ? "sim" : "não") +
    "\nAnálises: " + m.an + "\nAnálises seguidas de revisão: " + m.rev + "\nComparações: " + m.cmp +
    "\nDemonstrações de persona (fora das métricas): " + m.demo +
    "\nH1: " + (m.h1 === null ? "sem dados" : m.h1 + "%") + "\nH2: " + (m.h2 === null ? "sem dados" : signed(m.h2)) + "\nH3: " + (m.h3 === null ? "sem dados" : m.h3 + "%") +
    "\nH5 (retorno em até 7 dias): " + (m.h5 === null ? "sem dados" : m.h5.text) +
    "\n\nRegistro bruto:\n" + JSON.stringify(readLog());
  var done = function(){ $("copyMsg").textContent = "Métricas copiadas. Cole no relatório de sugestões."; };
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(done, function(){ $("copyMsg").textContent = "Não foi possível copiar automaticamente neste navegador."; });
  } else { $("copyMsg").textContent = "Não foi possível copiar automaticamente neste navegador."; }
});

/* ---------- eventos ---------- */
ta.addEventListener("input", updateCounters);
$("analyze").addEventListener("click", runAnalysis);
ta.addEventListener("keydown", function(e){ if((e.ctrlKey || e.metaKey) && e.key === "Enter" && !$("analyze").disabled) runAnalysis(); });
var selectedDemo = 0;
try { $("avatarEnabled").checked = localStorage.getItem("promptlab-avatar") !== "off"; } catch(e) {}
$("avatarEnabled").addEventListener("change", function(){ try { localStorage.setItem("promptlab-avatar", this.checked ? "on" : "off"); } catch(e) {} });
function showDemo(i, initial){
  var p = PERSONAS[i], before = analyze(p.antes), after = analyze(p.depois); selectedDemo = i;
  if(initial){ ta.value = p.antes; updateCounters(); runAnalysis(); }
  $("demoAvatar").classList.toggle("hidden", !$("avatarEnabled").checked);
  $("demoTitle").textContent = "A evolução de " + p.nome;
  $("demoContent").innerHTML = '<p>Veja como as orientações do PromptLab ajudaram ' + esc(p.nome) + ' a deixar o pedido mais claro.</p>' +
    '<div class="demo-box"><strong>Primeira tentativa · ' + LBL[before.light] + ' · ' + before.total + '/100</strong><br>' + esc(p.antes) + '</div>' +
    '<div class="demo-box"><strong>Versão melhorada · ' + LBL[after.light] + ' · ' + after.total + '/100</strong><br>' + esc(p.depois) + '</div>' +
    '<p><strong>O que mudou:</strong> ' + esc(p.mudou) + '</p>';
  $("demoDialog").showModal();
}
$("examples").addEventListener("click", function(e){
  var first = e.target.closest("button[data-ex]"), better = e.target.closest("button[data-demo]");
  if(first) showDemo(+first.dataset.ex, true);
  else if(better) showDemo(+better.dataset.demo, true);
});
$("closeDemo").addEventListener("click", function(){ $("demoDialog").close(); });
$("tryImproved").addEventListener("click", function(){
  $("demoDialog").close(); ta.value = PERSONAS[selectedDemo].depois; updateCounters(); runAnalysis(); ta.focus();
});
function renderPersonas(){
  $("pgrid").innerHTML = PERSONAS.map(function(p, i){
    var a = analyze(p.antes), d = analyze(p.depois);
    return '<article class="pcard"><h3>' + p.nome + '</h3><p class="perfil">' + esc(p.perfil) + '</p>' +
      '<div class="antes"><div class="lab">Antes <span>' + a.total + ' · ' + a.tokens + ' tokens</span></div><blockquote>' + esc(p.antes) + '</blockquote>' +
      '<button type="button" data-try="' + i + ':antes">Testar este prompt</button></div>' +
      '<div class="depois"><div class="lab">Depois <span>' + d.total + ' · ' + d.tokens + ' tokens</span></div><blockquote>' + esc(p.depois) + '</blockquote>' +
      '<button type="button" data-try="' + i + ':depois">Testar este prompt</button></div>' +
      '<p class="mudou">' + esc(p.mudou) + '</p></article>';
  }).join("");
}
$("pgrid").addEventListener("click", function(e){
  var b = e.target.closest("button[data-try]"); if(!b) return;
  var parts = b.dataset.try.split(":"), p = PERSONAS[+parts[0]];
  ta.value = p[parts[1]]; updateCounters();
  window.scrollTo({top:0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
  ta.focus({preventScroll:true});
});
renderPersonas();
updateCounters(); renderSteps();
})();
