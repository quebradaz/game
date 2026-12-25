-- v30.03: os estúdios (só admin) guardam desenho no formato do jogo novo.
-- ROUPA: studio_save aceita px.v = 2 (peça na grade do personagem noir; formato em noir/pecas-estudio.js). O formato antigo continua valendo igual.
-- ARMA: a arte guarda a marca noir = 1 (desenhada em cima da arma noir; na partida sai ponto por ponto).
-- Não cria tabela nem mexe em preço, moeda, permissão ou no que já está guardado. Rodar depois de v29_31 e v29_74. Pode rodar de novo.

/** quantos pontos pintados tem um desenho resumido (pares: repetição, cor), ou -1 se estiver torto */
create or replace function public.studio_rle_n(d jsonb, total int, cores int) returns int language plpgsql immutable set search_path = '' as $$
declare b bytea; t text := d #>> '{}'; soma bigint; maior int; n bigint; zero int;
begin
  if jsonb_typeof(d) is distinct from 'string' or char_length(t) > 24000 or t !~ '^[A-Za-z0-9+/]+={0,2}$' or char_length(t) % 4 <> 0 then return -1; end if;
  b := decode(t, 'base64');
  if length(b) % 2 <> 0 then return -1; end if;
  select sum(get_byte(b, i)), max(get_byte(b, i + 1)), coalesce(sum(get_byte(b, i)) filter (where get_byte(b, i + 1) > 0), 0), min(get_byte(b, i))
    into soma, maior, n, zero from generate_series(0, length(b) - 2, 2) i;
  if soma is distinct from total or maior > cores or zero = 0 then return -1; end if;
  return n;
end $$;

create or replace function public.studio_pal_ok(pal jsonb, zona jsonb, maximo int) returns boolean language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(pal) is distinct from 'array' or jsonb_typeof(zona) is distinct from 'string' then false
    else jsonb_array_length(pal) between 1 and maximo and char_length(zona #>> '{}') = jsonb_array_length(pal) and (zona #>> '{}') ~ '^[1-4]+$'
      and not exists (select 1 from jsonb_array_elements(pal) e where jsonb_typeof(e.value) <> 'string' or (e.value #>> '{}') !~ '^#[0-9a-f]{6}$') end
$$;

/** confere a peça do personagem novo e devolve só os campos conhecidos */
create or replace function public.studio_px2(sl text, px jsonb) returns jsonb language plpgsql immutable set search_path = '' as $$
declare lg text := px->>'lugar'; partes text[]; k text; q jsonb; o jsonb; r jsonb := '{}'; tam jsonb := '{"cab":5180,"peito":2400,"bacia":1428,"braco":1260,"ante":988,"coxa":1872,"canela":1472,"pe":864,"f0":15600,"f1":15600,"f2":15600}';
  n int; pintados int := 0; nc int; ed jsonb; c jsonb; cam jsonb := '[]'; cp jsonb;
begin
  if sl is distinct from (case lg when 'chapeu' then 'hat' when 'oculos' then 'face' when 'mascara' then 'face' when 'ouvido' then 'face' when 'camiseta' then 'chest' when 'blusa' then 'chest'
    when 'calca' then 'legs' when 'pe' then 'feet' when 'costas' then 'back' when 'frente' then 'front' end) then raise exception 'PONTO_INVALIDO'; end if;
  partes := case when lg in ('chapeu', 'oculos', 'mascara', 'ouvido') then array['cab'] when lg in ('camiseta', 'blusa') then array['peito', 'braco', 'ante']
    when lg = 'calca' then array['bacia', 'coxa', 'canela'] when lg = 'pe' then array['pe', 'canela'] else array['f0', 'f1', 'f2'] end;
  if not public.studio_pal_ok(px->'pal', px->'zona', 62) or jsonb_typeof(px->'p') is distinct from 'object' then raise exception 'DESENHO_INVALIDO'; end if;
  nc := jsonb_array_length(px->'pal');
  for k, q in select * from jsonb_each(px->'p') loop
    if not k = any(partes) then raise exception 'DESENHO_INVALIDO'; end if;
    n := public.studio_rle_n(q->'d', (tam->>k)::int, nc);
    if n < 0 then raise exception 'DESENHO_INVALIDO'; end if;
    pintados := pintados + n; o := jsonb_build_object('d', q->'d');
    if k ~ '^f' then
      if coalesce(q->>'em', '') not in ('cabeca', 'peito', 'coxaP') or coalesce(q->>'fis', '') not in ('', 'pano', 'bolsa', 'pendulo', 'mola', 'helice', 'pluma') then raise exception 'DESENHO_INVALIDO'; end if;
      o := o || jsonb_build_object('em', q->'em', 'atras', case when q->>'atras' = '1' then 1 else 0 end, 'fis', coalesce(q->>'fis', ''));
      if jsonb_typeof(q->'fx') = 'number' and jsonb_typeof(q->'fy') = 'number' then
        o := o || jsonb_build_object('fx', least(119, greatest(0, round((q->>'fx')::numeric))), 'fy', least(129, greatest(0, round((q->>'fy')::numeric))));
      end if;
    end if;
    r := r || jsonb_build_object(k, o);
  end loop;
  if pintados = 0 then raise exception 'DESENHO_VAZIO'; end if;
  -- camadas do editor: só o admin recebe de volta (o catálogo tira)
  if jsonb_typeof(px->'edit') = 'object' then
    ed := px->'edit';
    if not public.studio_pal_ok(ed->'pal', ed->'zona', 250) or jsonb_typeof(ed->'cam') is distinct from 'array' then raise exception 'CAMADA_INVALIDA'; end if;
    if jsonb_array_length(ed->'cam') > 8 then raise exception 'CAMADAS_DEMAIS'; end if;
    for c in select * from jsonb_array_elements(ed->'cam') loop
      if jsonb_typeof(c) <> 'object' or jsonb_typeof(c->'p') is distinct from 'object' then raise exception 'CAMADA_INVALIDA'; end if;
      cp := '{}';
      for k, q in select * from jsonb_each(c->'p') loop
        if not k = any(partes) or public.studio_rle_n(q, (tam->>k)::int, jsonb_array_length(ed->'pal')) < 0 then raise exception 'CAMADA_INVALIDA'; end if;
        cp := cp || jsonb_build_object(k, q);
      end loop;
      cam := cam || jsonb_build_array(jsonb_build_object('n', left(coalesce(c->>'n', 'Camada'), 24), 'vis', case when c->>'vis' = '0' then 0 else 1 end,
        'op', case when c->>'op' ~ '^[1-4]$' then (c->>'op')::int else 4 end, 'tr', case when c->>'tr' = '1' then 1 else 0 end, 'p', cp));
    end loop;
    ed := jsonb_build_object('pal', ed->'pal', 'zona', ed->'zona', 'cam', cam);
  end if;
  return jsonb_strip_nulls(jsonb_build_object('v', 2, 'lugar', lg, 'pal', px->'pal', 'zona', px->'zona', 'p', r, 'edit', ed,
    'aberta', case when px->>'aberta' = '1' then 1 end, 'cabelo', case when px->>'cabelo' = '1' then 1 end));
end $$;

create or replace function public.studio_save(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare id text := p->>'id'; sl text := p->>'slot'; dm int[]; px jsonb := p->'px'; f jsonb; l jsonb; n int; nf int := 1; c jsonb := p->'c';
  st text := coalesce(p->>'status', 'rascunho'); og text := coalesce(p->>'origin', 'moedas'); pr int := coalesce((p->>'price')::int, 0); s public.studio_items;
  fr jsonb := null; ed jsonb := null; fd int := 1;
begin
  perform public.crm_guard();
  if id is null or id !~ '^st_[a-z0-9_]{2,40}$' then raise exception 'ID_INVALIDO'; end if;
  dm := public.studio_dims(sl);
  if dm is null then raise exception 'PONTO_INVALIDO'; end if;
  if px->>'v' = '2' then
    px := public.studio_px2(sl, px); -- desenho do personagem novo
  else
  if jsonb_typeof(px) <> 'object' or (px->>'w')::int <> dm[1] or (px->>'h')::int <> dm[2] then raise exception 'TAMANHO_INVALIDO'; end if;
  n := public.studio_rows_n(px->'rows', dm[1], dm[2]);
  if n < 0 then raise exception 'DESENHO_INVALIDO'; end if;
  if n = 0 then raise exception 'DESENHO_VAZIO'; end if;
  if px ? 'frames' and jsonb_typeof(px->'frames') = 'array' and jsonb_array_length(px->'frames') > 1 then
    nf := jsonb_array_length(px->'frames');
    if nf > 8 then raise exception 'QUADROS_DEMAIS'; end if;
    for f in select * from jsonb_array_elements(px->'frames') loop
      if public.studio_rows_n(f, dm[1], dm[2]) < 0 then raise exception 'DESENHO_INVALIDO'; end if;
    end loop;
    fr := px->'frames';
    fd := least(8, greatest(1, coalesce((px->>'fdiv')::int, 1)));
  end if;
  if px ? 'edit' and jsonb_typeof(px->'edit'->'layers') = 'array' then
    if jsonb_array_length(px->'edit'->'layers') > 8 then raise exception 'CAMADAS_DEMAIS'; end if;
    for l in select * from jsonb_array_elements(px->'edit'->'layers') loop
      if char_length(coalesce(l->>'name', '')) > 24 or jsonb_typeof(l->'cels') <> 'array' or jsonb_array_length(l->'cels') <> nf then raise exception 'CAMADA_INVALIDA'; end if;
      for f in select * from jsonb_array_elements(l->'cels') loop
        if public.studio_rows_n(f, dm[1], dm[2]) < 0 then raise exception 'CAMADA_INVALIDA'; end if;
      end loop;
    end loop;
    ed := jsonb_build_object('layers', (select jsonb_agg(jsonb_build_object('name', left(coalesce(x->>'name', 'Camada'), 24),
      'vis', coalesce((x->>'vis')::boolean, true), 'op', least(1, greatest(0, coalesce((x->>'op')::numeric, 1))), 'cels', x->'cels'))
      from jsonb_array_elements(px->'edit'->'layers') x));
  end if;
  if px ? 'style' and (px->>'style') not in ('tee', 'tank', 'shirt', 'jacket', 'hoodie', 'long', 'shorts', 'sneaker', 'boot') then raise exception 'CORTE_INVALIDO'; end if;
  px := jsonb_strip_nulls(jsonb_build_object('w', dm[1], 'h', dm[2], 'rows', px->'rows', 'style', px->'style', 'frames', fr, 'fdiv', case when fr is not null then fd end,
    'edit', ed, 'keepHair', case when (px->>'keepHair')::boolean then true end, 'line', case when px ? 'line' then to_jsonb(coalesce((px->>'line')::boolean, true)) end));
  end if;
  if jsonb_typeof(c) <> 'array' or jsonb_array_length(c) <> 4
     or exists (select 1 from jsonb_array_elements(c) x where jsonb_typeof(x) <> 'string' or (x #>> '{}') !~ '^#[0-9a-f]{6}$') then raise exception 'CORES_INVALIDAS'; end if;
  if st not in ('rascunho', 'publicado', 'fora') then raise exception 'STATUS_INVALIDO'; end if;
  if og not in ('moedas', 'zcoin', 'caixa') then raise exception 'ORIGEM_INVALIDA'; end if;
  if og in ('moedas', 'zcoin') and st = 'publicado' and pr <= 0 then raise exception 'PRECO_INVALIDO'; end if;
  if char_length(btrim(coalesce(p->>'name', ''))) < 2 then raise exception 'NOME_INVALIDO'; end if;
  insert into public.studio_items as t (item_id, name, slot, rarity, origin, price, status, colors, px, author)
    values (id, btrim(p->>'name'), sl, coalesce((p->>'rar')::int, 0), og, pr, st, c, px, auth.uid())
    on conflict (item_id) do update set name = excluded.name, slot = excluded.slot, rarity = excluded.rarity, origin = excluded.origin,
      price = excluded.price, status = excluded.status, colors = excluded.colors, px = excluded.px, updated_at = now()
    returning * into s;
  perform public.studio_sync_shop(s);
  insert into public.crm_audit (admin_id, action, target, detail) values (auth.uid(), 'estudio_' || st, null, id || ' ' || og || ' ' || pr);
  return public.studio_json(s);
end $$;

create or replace function public.arm_arte_so(a jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_build_object('w', a->'w', 'h', a->'h', 'd', a->'d', 'pal', a->'pal', 'px', a->'px', 'pega', a->'pega', 'ponta', a->'ponta', 'apoio', coalesce(a->'apoio', 'null'::jsonb))
    || case when jsonb_typeof(a->'anim') = 'object'
         then jsonb_build_object('anim', jsonb_build_object('ms', a->'anim'->'ms', 'modo', a->'anim'->'modo', 't', a->'anim'->'t', 'q', a->'anim'->'q'))
         else '{}'::jsonb end
    || case when jsonb_typeof(a->'noir') = 'number' and a->>'noir' = '1' then '{"noir": 1}'::jsonb else '{}'::jsonb end
$$;

revoke execute on function public.studio_rle_n(jsonb, int, int), public.studio_pal_ok(jsonb, jsonb, int), public.studio_px2(text, jsonb), public.arm_arte_so(jsonb) from public, anon, authenticated;
revoke execute on function public.studio_save(jsonb) from public, anon;
grant execute on function public.studio_save(jsonb) to authenticated;
