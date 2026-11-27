const sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const slug=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
async function load(){
 const [c,p,m]=await Promise.all([sb.from('categories').select('*').order('position'),sb.from('posts').select('*').order('published_at',{ascending:false}),sb.from('members').select('*').order('position')]);
 const err=c.error||p.error||m.error;if(err)throw err;
 return{cats:c.data.map(x=>({s:x.slug,n:x.name,m:x.is_members,pos:x.position})),
  posts:p.data.map(x=>({id:x.id,cat:x.cat,title:x.title,date:x.published_at,author:x.author,img:x.image_url||'',excerpt:x.excerpt,body:x.body})),
  members:m.data.map(x=>({id:x.id,name:x.name,role:x.role,photo:x.photo_url||''}))}}
// Conteúdo de demonstração, usado só se a base de dados ainda não estiver pronta.
const SEED={cats:[{s:'esporte',n:'Esporte'},{s:'cultura',n:'Cultura'},{s:'lazer',n:'Lazer'},{s:'integrantes',n:'Integrantes',m:1}],
posts:[
{id:'1',cat:'esporte',title:'O basquetebol nasceu com cestos de pêssegos',date:'2026-11-20',author:'Grupo',img:'',excerpt:'Em 1891, James Naismith pregou dois cestos a uma varanda e inventou um desporto que hoje se joga em todo o mundo.',body:'Em 1891, o professor James Naismith procurava uma actividade para os alunos durante o Inverno. Pregou dois cestos de pêssegos a uma varanda e criou as primeiras regras do basquetebol.\n\nNos primeiros jogos, depois de cada cesto era preciso ir buscar a bola com uma escada, porque os cestos não tinham o fundo aberto.'},
{id:'2',cat:'cultura',title:'Semba: o ritmo que atravessou o Atlântico',date:'2026-11-22',author:'Grupo',img:'',excerpt:'Muitos estudiosos apontam o semba angolano como uma das raízes do samba brasileiro.',body:'O semba é um dos ritmos mais antigos da música angolana e continua vivo nas festas, nas rádios e nos palcos.\n\nMuitos estudiosos apontam-no como uma das raízes do samba brasileiro, ligação que mostra como a música viajou entre continentes.'},
{id:'3',cat:'lazer',title:'Um dia no Parque Nacional da Kissama',date:'2026-11-25',author:'Grupo',img:'',excerpt:'A poucas dezenas de quilómetros de Luanda existe uma reserva onde se podem ver elefantes, palancas e aves.',body:'O Parque Nacional da Kissama fica a sul de Luanda e é um dos destinos de lazer mais procurados para quem quer natureza perto da capital.'}],
members:[1,2,3,4,5].map(i=>({id:'m'+i,name:'Integrante '+i,role:'Função no grupo',photo:''}))};
