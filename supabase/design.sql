-- Adds the Design & Creative domain and featured creative portfolios.
do $$
declare c text;
begin
  for c in select conname from pg_constraint
           where conrelid = 'public.portfolios'::regclass and contype = 'c'
             and pg_get_constraintdef(oid) like '%founders-office%'
  loop
    execute format('alter table public.portfolios drop constraint %I', c);
  end loop;
end $$;

alter table public.portfolios add constraint portfolios_domains_check check (
  cardinality(domains) between 1 and 3
  and domains <@ array['sales','marketing','founders-office','chief-of-staff',
                       'finance','consulting','supply-chain','hr','design','others']
);

insert into public.portfolios (name, title, company, industry, country, years, domains, url, featured, status)
select v.name, v.title, null, null, v.country, v.years, array['design'], v.url, true, 'approved'
from (values
  ('Ayush','Motion Designer',null,0,'https://afterayush.framer.website/'),
  ('Zsombor Tóth','Motion & Graphic Designer',null,0,'https://zsombortoth.framer.website/en/'),
  ('Ayotomiwa Solarin','Senior Motion Designer',null,0,'https://sayotomiwa.framer.website/'),
  ('Catarina Kinema','Brand, Video & 3D Motion Designer',null,3,'https://catarinakinema.framer.website/'),
  ('Nishant Jagtap','UX & Interaction Designer',null,0,'https://nishantjagtap2025.framer.website/'),
  ('Ashwani Singh','Senior Motion Designer','India',5,'https://ashwanisingh.framer.website/'),
  ('Aditya','Video Editor & Motion Designer','India',0,'https://adiityaedits02.framer.website/'),
  ('Anto','Product & UX/UI Designer',null,3,'https://antonyakash.framer.website/'),
  ('Karishma','Senior Product Designer',null,7,'https://karishmadesigns.framer.website/'),
  ('Abdumalik','Product Designer','USA',6,'https://abdumalikdesignportfolio.framer.website/'),
  ('Faraz','Brand & Product Designer',null,0,'https://farazportfolio.framer.website/'),
  ('Jerome Madrelle','Product Designer',null,0,'https://madrellejerome.framer.website/'),
  ('Victor Ogutuga','Product Designer',null,0,'https://victorrdesign.framer.website/'),
  ('Lee Smalt','Motion & Web Designer',null,10,'https://lee-smalt-motion-and-web-desgin.webflow.io/'),
  ('Marisol CB','Art Director & Motion Designer',null,0,'https://marisols-portfolio-site.webflow.io/'),
  ('Emmanuel Kaminski','3D & Motion Designer',null,0,'https://emmanuelkaminski.webflow.io/'),
  ('Carter Burwell','Motion Designer & Art Director','USA',10,'https://cburwell-portfolio.webflow.io/'),
  ('Andrei Ruzov','CG Artist & 3D Motion Designer',null,5,'https://andrew-ruzov-portfolio.webflow.io/'),
  ('Houssine','Art Director & Motion Designer','France',0,'https://houssines-portfolio-9dacce.webflow.io/'),
  ('Marcello Caterina','3D Artist & Illustrator','Italy',0,'https://marcellos-portfolio-site.webflow.io/'),
  ('Hanan','Motion Designer & 3D Illustrator',null,0,'https://hananportfolio.webflow.io/'),
  ('Bartosz Żuber','Graphic Designer & Illustrator','Poland',0,'https://zubisworld.webflow.io/'),
  ('Romel Keith','Graphic Designer & Illustrator','Canada',0,'https://auromiel.webflow.io/'),
  ('Yame Mars','Graphic & Motion Designer','Vietnam',0,'https://yames-portfolio.webflow.io/'),
  ('Mera','Product Designer & Illustrator',null,0,'https://meras-portfolio-5ff990.webflow.io/'),
  ('Gary Miller','Digital Designer & 3D Artist',null,0,'https://gary-miller-portfolio.webflow.io/'),
  ('Prashant Rothe','Graphic Designer',null,8,'https://my-portfolio-6cb92a.webflow.io/'),
  ('Zain Mughal','Creative Developer',null,0,'https://zain-mughal.vercel.app/'),
  ('Jesús de la Fuente','Creative 3D Developer',null,0,'https://3d-portfolio-three-js-six.vercel.app/'),
  ('Lasisi Akinoluwa','Creative Developer, 3D',null,0,'https://room-portfolio-eta.vercel.app/')
) as v(name, title, country, years, url)
where not exists (select 1 from public.portfolios p where p.url = v.url);

select count(*) filter (where 'design' = any(domains)) as design, count(*) as total from public.portfolios where status = 'approved';
