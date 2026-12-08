-- Featured portfolios: public portfolios added from the web (not self-submitted),
-- plus a removal-request inbox so anyone listed can ask to be taken off.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.

alter table public.portfolios add column if not exists featured boolean not null default false;

create table if not exists public.removal_requests (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  url        text not null check (url ~* '^https://[^ ]+$' and char_length(url) <= 300),
  note       text check (char_length(note) <= 500)
);
alter table public.removal_requests enable row level security;

drop policy if exists "Anyone can request removal" on public.removal_requests;
create policy "Anyone can request removal" on public.removal_requests
  for insert to anon, authenticated with check (true);
drop policy if exists "Admins read removal requests" on public.removal_requests;
create policy "Admins read removal requests" on public.removal_requests
  for select to authenticated using (public.is_admin());
drop policy if exists "Admins delete removal requests" on public.removal_requests;
create policy "Admins delete removal requests" on public.removal_requests
  for delete to authenticated using (public.is_admin());

grant insert on public.removal_requests to anon, authenticated;
grant select, delete on public.removal_requests to authenticated;

insert into public.portfolios (name, title, company, industry, country, years, domains, url, featured, status)
select v.name, v.title, v.company, v.industry, v.country, v.years, v.domains, v.url, true, 'approved'
from (values
  ('Mayank Ranjan','Growth & Product Marketer',null,'SaaS & B2B','India',0,array['marketing'],'https://mayank-ranjan-portfolio.vercel.app/'),
  ('Meraj Enam','Growth Marketer & Marketing Analyst',null,'Startup (early stage)','Bangladesh',0,array['marketing'],'https://merajenam.github.io/'),
  ('Abdul Haseeb','Digital Marketing Specialist',null,'E‑commerce','Pakistan',5,array['marketing'],'https://abdulhaseeb-seo.github.io/'),
  ('Selsa Evani','Marketing Coordinator',null,'FMCG','Indonesia',4,array['marketing'],'https://selsyo.github.io/'),
  ('Derick dos Santos','Growth Marketer',null,'Startup (early stage)',null,0,array['marketing'],'https://md-mkt.github.io/'),
  ('Ayhan Burak Unlu','Performance Marketer',null,'SaaS & B2B',null,8,array['marketing'],'https://ayhanburakunlu.github.io/'),
  ('Namah Shah','B2B Growth Marketer',null,'SaaS & B2B',null,0,array['marketing'],'https://ns-namahshah.github.io/'),
  ('Sherry Li','Growth Marketer',null,'SaaS & B2B',null,3,array['marketing'],'https://xuelili1116.github.io/'),
  ('Arjoyita Roy','Product Marketing Manager',null,'SaaS & B2B',null,10,array['marketing'],'https://arjoyita-roy-portfolio.netlify.app/'),
  ('Sana Mailmuri','Financial Analyst, CFA candidate',null,'Banking','India',0,array['finance'],'https://sana786900.github.io/'),
  ('Arsen Tagibekov','Financial Analyst',null,'Banking',null,0,array['finance'],'https://arsentag.github.io/'),
  ('Tobe Lin','Credit & Valuation Analyst',null,'Banking','USA',0,array['finance'],'https://tobelin1201.github.io/'),
  ('Vikram Manisankar','Finance & Valuation Analyst',null,'Banking',null,0,array['finance'],'https://vikrammanisankar26-cpu.github.io/'),
  ('Kerolos Karam','Financial Modeling & FP&A',null,'Banking','Egypt',0,array['finance'],'https://keroloskaram-fa.github.io/'),
  ('Riley Williams','Financial Modeling & Valuation',null,'Banking',null,0,array['finance'],'https://rileymax23.github.io/'),
  ('Micah Grobler','Financial Analyst',null,'Banking',null,0,array['finance'],'https://micahgrobler.github.io/'),
  ('Ajiboye Oluwatosin','Supply Chain Data Analyst',null,'Logistics',null,0,array['supply-chain'],'https://ajiboyeoluwatosin.github.io/'),
  ('Nidhi Siri','Supply Chain Analyst',null,'Logistics',null,4,array['supply-chain'],'https://nidhi-1801.github.io/my_portfolio/'),
  ('Srivanth Ganesh','Supply Chain & Business Analyst',null,'Manufacturing',null,0,array['supply-chain'],'https://probot2341.github.io/'),
  ('Nicola','Data Analyst, Supply Chain',null,'Logistics',null,0,array['supply-chain'],'https://nqwrc.github.io/'),
  ('Sonu Sinha','Sales & Supply Chain Analyst',null,'Logistics',null,0,array['supply-chain'],'https://sonusinhadata.github.io/'),
  ('Mueez Baig','HR & People Operations',null,null,'India',0,array['hr'],'https://faisalrehman07.github.io/MueezPortfolio/'),
  ('Sijana Mamos','People Operations Leader',null,null,null,8,array['hr'],'https://sijana.github.io/'),
  ('Stephanie Happ','Talent Leader',null,'SaaS & B2B',null,14,array['hr'],'https://stephaniehapp.github.io/'),
  ('Godfred Prebbie Mensah','People Operations & HR Systems',null,null,null,0,array['hr'],'https://iamgudfred.github.io/'),
  ('Muhamad Ari Ramadhan','HR Operations & Recruitment',null,null,'Indonesia',0,array['hr'],'https://portfolio-muhamad-ari-ramadhan.vercel.app/'),
  ('Golam A Rasul Nafi','Talent Acquisition','Bengal Group of Industries','Manufacturing','Bangladesh',0,array['hr'],'https://nafi-portfolio.github.io/'),
  ('Neha Pandey','Senior Talent Acquisition Partner',null,null,'India',0,array['hr'],'https://nehapandeytalentacquisitionportfolio.netlify.app/'),
  ('Imran Ansari','IT Recruiter',null,null,null,0,array['hr'],'https://imranansari01187-beep.github.io/'),
  ('Mark Matejcek','Enterprise Account Executive',null,'SaaS & B2B','USA',18,array['sales'],'https://markmatejcek.github.io/'),
  ('George Harutyunyan','Account Executive, B2B SaaS',null,'SaaS & B2B','Armenia',0,array['sales'],'https://georgeharutiunian.github.io/'),
  ('Sushma Singh','Account Executive',null,'SaaS & B2B','India',0,array['sales'],'https://deepgram-india-portfolio.vercel.app/'),
  ('Kaden Oeltjenbruns','Operations & Turnaround Consultant',null,'Consulting firm',null,0,array['consulting'],'https://kaden-oeltjenbruns.github.io/'),
  ('Swayam Jain','Business Strategy Consultant',null,'Consulting firm','India',0,array['consulting'],'https://swayamjainconsulting.netlify.app/'),
  ('Shaik Kaisif Basha','Product, Growth & Founder''s Office',null,'Startup (early stage)','India',0,array['founders-office'],'https://portjitterglitter.vercel.app/'),
  ('Komal Kedarnath','Founder''s Office Operator & GTM',null,'Startup (early stage)','India',6,array['founders-office'],'https://kodekave.github.io/'),
  ('SivaSai Mundlapati','Founder''s Office & Growth Operator','Spenza','Startup (early stage)','India',0,array['founders-office','marketing'],'https://m-sivasai.vercel.app/'),
  ('Ingrid Leiria','Chief of Staff & Economist','SalesSparx','Startup (early stage)',null,0,array['chief-of-staff'],'https://ingridleiria.github.io/'),
  ('Kaitlyn King','Fractional Chief of Staff',null,'Consumer & D2C','USA',15,array['chief-of-staff'],'https://kaitlyn-king-portfolio.pages.dev/')
) as v(name, title, company, industry, country, years, domains, url)
where not exists (select 1 from public.portfolios p where p.url = v.url);

select count(*) filter (where featured) as featured, count(*) as total from public.portfolios where status = 'approved';
