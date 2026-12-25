-- 46 skins animadas, cada uma nas mesmas 40 armas e 6 kits das 20 da v30_03_skins_armas.sql (rodar depois dela).
-- Todas são lendárias e só saem por Z-Coin (decisão do dono, 25/12): 300 cada (R$ 4,90 no pacote Punhado) e no máximo 900 pelo que falta da classe (R$ 14,70).
-- A lista de armas e de classes é copiada da skin LAVA. Pode rodar de novo.
with nova(s) as (select unnest(array[
  'to-de-olho', 'boca-nervosa', 'coracao-na-mao', 'acougue', 'zumbi-podre', 'infectado', 'simbionte', 'dragao',
  'cobrinha', 'fenda-sombria', 'chuva-de-codigo', 'rgb-gamer', 'letreiro-aceso', 'lava-viva', 'galaxia-viva', 'tv-fora-do-ar',
  'cerebro-vivo', 'costela-viva', 'formigueiro', 'ninho-de-aranha', 'piton-viva', 'mao-do-morto', 'raio-x', 'veia-aberta', 'planta-carnivora',
  'labirinto', 'invasores', 'blocos', 'pingue-pongue', 'holograma', 'lamina-de-plasma', 'buraco-negro', 'tela-azul', 'equalizador', 'carregando', 'corrida-neon', 'portal',
  'globo-de-luz', 'fogos', 'pipa-voadora', 'aquario', 'ouro-liquido', 'aurora', 'vaga-lumes', 'labareda-viva', 'mare-viva'
]))
insert into public.arm_z_shop (id, items, um, teto)
  select case when z.id like 'wkit%' then 'wkit_' || n.s || substr(z.id, 10) else left(z.id, -4) || n.s end,
    (select array_agg(left(i, -4) || n.s order by i) from unnest(z.items) i), 300, case when z.id like 'wkit%' then 900 else 300 end
  from public.arm_z_shop z cross join nova n where z.id like 'wsk\_%\_lava' or z.id like 'wkit\_lava-%' and z.id not like 'wkit\_lava-viva-%'
on conflict (id) do update set items = excluded.items, um = excluded.um, teto = excluded.teto, active = true;

insert into public.skin_extras (item_id) select id from public.arm_z_shop where id like 'wsk\_%' on conflict do nothing;
