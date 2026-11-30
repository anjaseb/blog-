const $=s=>document.querySelector(s);let D,demo=false;
const SITE='As Curiosidades Aleatórias de NPM';
const fmt=d=>new Date(d+'T12:00').toLocaleDateString('pt-PT',{day:'numeric',month:'long',year:'numeric'});
const mins=t=>Math.max(1,Math.round(String(t).split(/\s+/).length/200));
const nz=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const cn=s=>(D.cats.find(c=>c.s===s)||{}).n||s;
const paras=t=>String(t).split(/\n\s*\n/).map(p=>'<p>'+e(p)+'</p>').join('');
const im=p=>`<span class="im">${p.img?`<img src="${e(p.img)}" alt="" loading="lazy">`:`<span class="ph">${e(cn(p.cat))}</span>`}</span>`;
const tag=p=>`<span class="tag">${e(cn(p.cat))}</span>`;
const card=p=>`<a class="card k-${e(p.cat)}" href="/p/${e(p.id)}">${im(p)}${tag(p)}<h3>${e(p.title)}</h3><p>${e(p.excerpt)}</p><span class="meta">${fmt(p.date)}, ${mins(p.body)} min de leitura</span></a>`;
const grid=l=>l.length?`<div class="grid">${l.map(card).join('')}</div>`:'<p class="empty">Ainda não há artigos aqui.</p>';
const head=(t,s)=>`<div class="head"><h1>${e(t)}</h1>${s?`<p class="lead">${e(s)}</p>`:''}</div>`;
function render(){
 if(location.hash.startsWith('#/p/')){location.replace('/p/'+location.hash.slice(4));return}
 const [,t,a]=location.hash.split('/'),q=decodeURIComponent(a||''),ps=D.posts;let top='',h='',ttl=SITE;
 $('#nav').innerHTML=`<a href="#/" ${!t?'aria-current="page"':''}>Início</a>`+D.cats.map(c=>`<a href="#/c/${e(c.s)}" ${t==='c'&&a===c.s?'aria-current="page"':''}>${e(c.n)}</a>`).join('');
 if(t==='c'&&D.cats.find(c=>c.s===a&&c.m)){ttl='Integrantes | '+SITE;h=head('Integrantes',"As pessoas por trás d'As Curiosidades Aleatórias.")+`<div class="members">${D.members.map(x=>`<figure>${x.photo?`<img src="${e(x.photo)}" alt="${e(x.name)}">`:`<span class="av">${e(x.name.trim().charAt(0))}</span>`}<figcaption><b>${e(x.name)}</b><small>${e(x.role)}</small></figcaption></figure>`).join('')}</div>`}
 else if(t==='c'){const l=ps.filter(p=>p.cat===a);ttl=cn(a)+' | '+SITE;h=head(cn(a),l.length+(l.length===1?' artigo':' artigos'))+grid(l)}
 else if(t==='q'){const l=ps.filter(p=>nz([p.title,p.excerpt,p.body].join(' ')).includes(nz(q)));ttl='Pesquisa | '+SITE;h=head('Resultados para “'+q+'”',l.length+(l.length===1?' artigo encontrado':' artigos encontrados'))+grid(l)}
 else if(t==='p'){const p=ps.find(x=>x.id===a);
  if(!p)h=head('Artigo não encontrado')+'<p><a href="#/">Voltar ao início</a></p>';
  else{ttl=p.title+' | '+SITE;const r=ps.filter(x=>x.cat===p.cat&&x.id!==p.id).slice(0,3);
   h=`<article class="post k-${e(p.cat)}">${tag(p)}<h1>${e(p.title)}</h1><p class="byline">Por ${e(p.author)}, ${fmt(p.date)}, ${mins(p.body)} min de leitura</p>${im(p)}<div class="body">${paras(p.body)}</div>
   <div class="share"><button class="alt" onclick="navigator.clipboard.writeText(location.href).then(()=>this.textContent='Ligação copiada')">Copiar ligação</button><a class="btn alt" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(p.title+' '+location.href)}">Partilhar no WhatsApp</a></div></article>`+(r.length?`<section class="rel"><h2 class="sec">Mais em ${e(cn(p.cat))}</h2>${grid(r)}</section>`:'')}}
 else{const f=ps[0];
  if(f)top=`<section class="hero k-${e(f.cat)}"><a href="/p/${e(f.id)}"><div>${tag(f)}<h2>${e(f.title)}</h2><p>${e(f.excerpt)}</p><span class="meta">Por ${e(f.author)}, ${fmt(f.date)}</span></div>${im(f)}</a></section>`;
  h=f?`<h2 class="sec">Mais recentes</h2>`+grid(ps.slice(1)):'<p class="empty">Ainda não há artigos. Publique o primeiro no painel admin.</p>'}
 $('#app').innerHTML=top+'<main>'+(demo?'<p class="note">A mostrar conteúdo de demonstração: a base de dados ainda não respondeu. Execute o ficheiro supabase/schema.sql no Supabase.</p>':'')+h+'</main>';
 document.title=ttl;scrollTo(0,0)}
$('#q').form.onsubmit=ev=>{ev.preventDefault();const v=$('#q').value.trim();if(v)location.hash='#/q/'+encodeURIComponent(v)};
async function boot(){$('#app').innerHTML='<main><p class="load">A carregar artigos…</p></main>';try{D=await load()}catch(x){console.error(x);D=SEED;demo=true}render()}
addEventListener('hashchange',()=>D&&render());boot();
