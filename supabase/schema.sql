-- Como usar: Supabase > SQL Editor > New query > colar este ficheiro > Run.
-- Depois: Authentication > Users > Add user (o seu email e palavra-passe de admin)
-- e Authentication > Sign In / Providers > desligar "Allow new users to sign up".

create table if not exists categories(slug text primary key,name text not null,is_members boolean not null default false,position int not null default 0);
create table if not exists posts(id uuid primary key default gen_random_uuid(),cat text not null references categories(slug) on update cascade,title text not null,excerpt text not null default '',body text not null default '',author text not null default 'Grupo',published_at date not null default current_date,image_url text,created_at timestamptz not null default now());
create table if not exists members(id uuid primary key default gen_random_uuid(),name text not null,role text not null default '',photo_url text,position int not null default 0,created_at timestamptz not null default now());

-- Qualquer pessoa lê; só utilizadores autenticados (admin) escrevem.
do $$ declare t text; begin
 foreach t in array array['categories','posts','members'] loop
  execute format('alter table %I enable row level security',t);
  execute format('drop policy if exists "leitura publica" on %I',t);
  execute format('create policy "leitura publica" on %I for select to anon, authenticated using (true)',t);
  execute format('drop policy if exists "admin escreve" on %I',t);
  execute format('create policy "admin escreve" on %I for all to authenticated using (true) with check (true)',t);
 end loop; end $$;

-- Pasta de fotografias
insert into storage.buckets(id,name,public) values('blog-images','blog-images',true) on conflict (id) do nothing;
drop policy if exists "imagens leitura" on storage.objects;
create policy "imagens leitura" on storage.objects for select to anon, authenticated using (bucket_id='blog-images');
drop policy if exists "imagens admin" on storage.objects;
create policy "imagens admin" on storage.objects for all to authenticated using (bucket_id='blog-images') with check (bucket_id='blog-images');

-- Conteúdo inicial (só entra se as tabelas estiverem vazias)
insert into categories(slug,name,is_members,position) values('esporte','Esporte',false,1),('cultura','Cultura',false,2),('lazer','Lazer',false,3),('integrantes','Integrantes',true,99) on conflict do nothing;
insert into posts(cat,title,excerpt,body,author,published_at)
select * from (values
('esporte','O basquetebol nasceu com cestos de pêssegos','Em 1891, James Naismith pregou dois cestos a uma varanda e inventou um desporto que hoje se joga em todo o mundo.',E'Em 1891, o professor James Naismith procurava uma actividade para os alunos durante o Inverno. Pregou dois cestos de pêssegos a uma varanda e criou as primeiras regras do basquetebol.\n\nNos primeiros jogos, depois de cada cesto era preciso ir buscar a bola com uma escada, porque os cestos não tinham o fundo aberto.','Grupo','2026-11-20'::date),
('cultura','Semba: o ritmo que atravessou o Atlântico','Muitos estudiosos apontam o semba angolano como uma das raízes do samba brasileiro.',E'O semba é um dos ritmos mais antigos da música angolana e continua vivo nas festas, nas rádios e nos palcos.\n\nMuitos estudiosos apontam-no como uma das raízes do samba brasileiro, ligação que mostra como a música viajou entre continentes.','Grupo','2026-11-22'::date),
('lazer','Um dia no Parque Nacional da Kissama','A poucas dezenas de quilómetros de Luanda existe uma reserva onde se podem ver elefantes, palancas e aves.','O Parque Nacional da Kissama fica a sul de Luanda e é um dos destinos de lazer mais procurados para quem quer natureza perto da capital.','Grupo','2026-11-25'::date)
) v(cat,title,excerpt,body,author,published_at) where not exists (select 1 from posts);
insert into members(name,role,position) select 'Integrante '||i,'Função no grupo',i from generate_series(1,5) i where not exists (select 1 from members);
