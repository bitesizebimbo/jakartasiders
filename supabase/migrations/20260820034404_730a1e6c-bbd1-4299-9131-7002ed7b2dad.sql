
CREATE TABLE public.places (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  google_place_id text,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  latitude double precision NOT NULL,
  longitude double precision NOT NULL,
  address text,
  neighborhood text NOT NULL,
  place_type text NOT NULL,
  beverage_type text NOT NULL DEFAULT 'non_alcohol',
  cuisines text[] NOT NULL DEFAULT '{}',
  price_level int NOT NULL DEFAULT 2,
  google_rating numeric(2,1),
  google_review_count int DEFAULT 0,
  google_maps_url text,
  primary_image text,
  viral_score int NOT NULL DEFAULT 0,
  gem_score int NOT NULL DEFAULT 0,
  local_score int NOT NULL DEFAULT 50,
  audience_type text NOT NULL DEFAULT 'MIXED',
  classification text NOT NULL DEFAULT 'MIXED',
  tiktok_mentions_7d int NOT NULL DEFAULT 0,
  tiktok_mentions_30d int NOT NULL DEFAULT 0,
  tiktok_growth_7d int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.places TO anon;
GRANT SELECT ON public.places TO authenticated;
GRANT ALL ON public.places TO service_role;
ALTER TABLE public.places ENABLE ROW LEVEL SECURITY;
CREATE POLICY "places are publicly readable" ON public.places FOR SELECT USING (true);

CREATE TABLE public.social_mentions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id uuid NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  platform text NOT NULL DEFAULT 'tiktok',
  external_post_id text,
  post_url text,
  creator_name text,
  caption text,
  published_at timestamptz NOT NULL DEFAULT now(),
  view_count int DEFAULT 0,
  like_count int DEFAULT 0,
  comment_count int DEFAULT 0,
  share_count int DEFAULT 0
);
GRANT SELECT ON public.social_mentions TO anon;
GRANT SELECT ON public.social_mentions TO authenticated;
GRANT ALL ON public.social_mentions TO service_role;
ALTER TABLE public.social_mentions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "mentions are publicly readable" ON public.social_mentions FOR SELECT USING (true);

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY,
  email text,
  display_name text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile" ON public.profiles FOR ALL TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE TABLE public.saved_places (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  place_id uuid NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, place_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_places TO authenticated;
GRANT ALL ON public.saved_places TO service_role;
ALTER TABLE public.saved_places ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own saves" ON public.saved_places FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.collections TO authenticated;
GRANT ALL ON public.collections TO service_role;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own collections" ON public.collections FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.collection_places (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  place_id uuid NOT NULL REFERENCES public.places(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (collection_id, place_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.collection_places TO authenticated;
GRANT ALL ON public.collection_places TO service_role;
ALTER TABLE public.collection_places ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own collection places" ON public.collection_places FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.collections c WHERE c.id = collection_id AND c.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.collections c WHERE c.id = collection_id AND c.user_id = auth.uid()));

INSERT INTO public.places (name, slug, description, latitude, longitude, address, neighborhood, place_type, beverage_type, cuisines, price_level, google_rating, google_review_count, google_maps_url, viral_score, gem_score, local_score, audience_type, classification, tiktok_mentions_7d, tiktok_mentions_30d, tiktok_growth_7d) VALUES
('Kaum Jakarta','kaum-jakarta','Heritage Indonesian recipes served in a timber-clad dining room.',-6.2266,106.8090,'Jl. Dr. Kusuma Atmaja No.77','Menteng','restaurant','both','{Indonesian,Balinese}',3,4.6,2140,'https://www.google.com/maps/search/?api=1&query=Kaum+Jakarta',72,64,58,'MIXED','VIRAL',19,71,64),
('Sate Khas Senayan Cikini','sate-khas-senayan-cikini','Charcoal satay institution running since the seventies.',-6.1930,106.8410,'Jl. Cikini Raya No.31','Cikini','restaurant','non_alcohol','{Indonesian,Javanese}',2,4.4,3980,'https://www.google.com/maps/search/?api=1&query=Sate+Khas+Senayan+Cikini',31,78,86,'LOCAL','HIDDEN_GEM',4,14,-12),
('Kopi Manyar','kopi-manyar','Tiny standing-room espresso bar for Tebet regulars.',-6.2360,106.8530,'Jl. Tebet Barat Dalam Raya','Tebet','cafe','non_alcohol','{Coffee}',1,4.7,610,'https://www.google.com/maps/search/?api=1&query=Kopi+Manyar',18,88,92,'LOCAL','HIDDEN_GEM',2,9,-4),
('Gunpowder SCBD','gunpowder-scbd','Smoke-heavy modern grill with a queue down the escalator.',-6.2246,106.8090,'District 8, SCBD Lot 28','SCBD','restaurant','alcohol','{Fusion,Western}',4,4.5,1520,'https://www.google.com/maps/search/?api=1&query=Gunpowder+SCBD',94,41,44,'MIXED','VIRAL',37,118,218),
('Ramen Kenshin Blok M','ramen-kenshin-blok-m','Tonkotsu specialist with a 14-seat counter.',-6.2440,106.7990,'Jl. Melawai Raya No.12','Blok M','restaurant','non_alcohol','{Japanese}',2,4.7,842,'https://www.google.com/maps/search/?api=1&query=Ramen+Kenshin+Blok+M',91,58,76,'LOCAL','VIRAL',32,96,218),
('Nasi Padang Sederhana Thamrin','nasi-padang-sederhana-thamrin','Classic rendang and gulai, plated the moment you sit.',-6.1920,106.8230,'Jl. K.H. Wahid Hasyim','Thamrin','restaurant','non_alcohol','{Padang,Indonesian}',1,4.3,5210,'https://www.google.com/maps/search/?api=1&query=Nasi+Padang+Sederhana+Thamrin',26,71,88,'LOCAL','HIDDEN_GEM',3,11,-8),
('Bakmi Amoy Glodok','bakmi-amoy-glodok','Alley noodle stall serving since 1968.',-6.1470,106.8160,'Gang Gloria, Petak Sembilan','Glodok','street_food','non_alcohol','{Chinese,Indonesian}',1,4.6,1290,'https://www.google.com/maps/search/?api=1&query=Bakmi+Amoy+Glodok',44,86,84,'LOCAL','HIDDEN_GEM',8,27,22),
('Hidden Door Kemang','hidden-door-kemang','Unmarked cocktail room behind a laundromat facade.',-6.2620,106.8140,'Jl. Kemang Raya No.5','Kemang','bar','alcohol','{Western,Fusion}',3,4.5,780,'https://www.google.com/maps/search/?api=1&query=Hidden+Door+Kemang',68,74,62,'MIXED','VIRAL',16,52,71),
('Toko Kopi Tuku Cipete','toko-kopi-tuku-cipete','The palm-sugar latte that started a nationwide habit.',-6.2790,106.7980,'Jl. Cipete Raya No.7','Cipete','cafe','non_alcohol','{Coffee}',1,4.6,4310,'https://www.google.com/maps/search/?api=1&query=Toko+Kopi+Tuku+Cipete',63,66,90,'LOCAL','VIRAL',14,49,33),
('Sushi Masa PIK','sushi-masa-pik','Omakase counter facing the boardwalk.',-6.1090,106.7400,'Pantai Indah Kapuk Boulevard','PIK','restaurant','alcohol','{Japanese}',4,4.4,960,'https://www.google.com/maps/search/?api=1&query=Sushi+Masa+PIK',81,49,52,'MIXED','VIRAL',24,79,140),
('Kwetiau Sapi Mangga Besar','kwetiau-sapi-mangga-besar','Wok-charred beef kwetiau after midnight.',-6.1490,106.8250,'Jl. Mangga Besar Raya','Mangga Besar','street_food','non_alcohol','{Chinese}',1,4.5,2210,'https://www.google.com/maps/search/?api=1&query=Kwetiau+Sapi+Mangga+Besar',35,82,91,'LOCAL','HIDDEN_GEM',5,18,-3),
('Union Brasserie Senopati','union-brasserie-senopati','All-day brasserie famous for its red velvet.',-6.2320,106.8060,'Jl. Suryo No.20','Senopati','restaurant','alcohol','{Western,French}',3,4.5,6120,'https://www.google.com/maps/search/?api=1&query=Union+Brasserie+Senopati',77,52,60,'MIXED','VIRAL',21,68,54),
('Warung Tekko Kelapa Gading','warung-tekko-kelapa-gading','Iga penyet in a warm, family-run room.',-6.1580,106.9080,'Jl. Boulevard Raya','Kelapa Gading','restaurant','non_alcohol','{Indonesian,Javanese}',2,4.3,1740,'https://www.google.com/maps/search/?api=1&query=Warung+Tekko+Kelapa+Gading',22,73,89,'LOCAL','HIDDEN_GEM',2,10,-15),
('Kopi Es Tak Kie','kopi-es-tak-kie','Century-old iced coffee shop in Chinatown.',-6.1465,106.8155,'Gang Gloria No.4-6','Glodok','cafe','non_alcohol','{Coffee}',1,4.5,3320,'https://www.google.com/maps/search/?api=1&query=Kopi+Es+Tak+Kie',58,84,70,'MIXED','VIRAL',12,44,26),
('Awan Lounge','awan-lounge','Rooftop garden bar above Kebon Sirih.',-6.1860,106.8340,'Kosenda Hotel, Jl. Kebon Sirih','Menteng','bar','alcohol','{Fusion,Western}',3,4.4,2890,'https://www.google.com/maps/search/?api=1&query=Awan+Lounge',74,47,41,'TOURIST','VIRAL',18,61,48),
('Nasi Uduk Kebon Kacang Hj. Sarinah','nasi-uduk-kebon-kacang','Fragrant coconut rice served until dawn.',-6.1875,106.8195,'Jl. Kebon Kacang Raya','Thamrin','street_food','non_alcohol','{Indonesian}',1,4.4,2650,'https://www.google.com/maps/search/?api=1&query=Nasi+Uduk+Kebon+Kacang',29,80,93,'LOCAL','HIDDEN_GEM',3,12,5),
('Sate Padang Ajo Ramon','sate-padang-ajo-ramon','Thick turmeric sauce satay from a Tebet cart.',-6.2400,106.8480,'Jl. Tebet Timur Dalam','Tebet','street_food','non_alcohol','{Padang}',1,4.6,890,'https://www.google.com/maps/search/?api=1&query=Sate+Padang+Ajo+Ramon',17,89,95,'LOCAL','HIDDEN_GEM',1,6,-20),
('Ottoman Coffee Menteng','ottoman-coffee-menteng','Turkish-leaning roastery in a colonial house.',-6.1975,106.8300,'Jl. Cikini IV','Cikini','cafe','non_alcohol','{Coffee,"Middle Eastern"}',2,4.5,540,'https://www.google.com/maps/search/?api=1&query=Ottoman+Coffee+Menteng',24,81,78,'LOCAL','HIDDEN_GEM',3,13,9),
('Bakso Rusuk Samanhudi','bakso-rusuk-samanhudi','Beef rib meatball soup, gone by 3pm.',-6.1520,106.8290,'Jl. Samanhudi No.55','Sawah Besar','restaurant','non_alcohol','{Indonesian}',1,4.5,1980,'https://www.google.com/maps/search/?api=1&query=Bakso+Rusuk+Samanhudi',33,79,90,'LOCAL','HIDDEN_GEM',5,16,12),
('Cork & Screw Country Club','cork-and-screw-country-club','Wine-forward dining room in Kuningan.',-6.2280,106.8300,'Jl. Prof. Dr. Satrio','Kuningan','bar','alcohol','{Italian,Western}',4,4.4,3100,'https://www.google.com/maps/search/?api=1&query=Cork+and+Screw+Country+Club',56,56,55,'MIXED','MIXED',9,35,17),
('Gado Gado Boplo Menteng','gado-gado-boplo','Peanut-sauce salad plates since 1970.',-6.1965,106.8285,'Jl. Gereja Theresia','Menteng','restaurant','non_alcohol','{Indonesian}',2,4.3,1420,'https://www.google.com/maps/search/?api=1&query=Gado+Gado+Boplo+Menteng',15,76,87,'LOCAL','HIDDEN_GEM',1,7,-30),
('Bakoel Koffie Cikini','bakoel-koffie-cikini','Heritage coffee house with garden seating.',-6.1940,106.8395,'Jl. Cikini Raya No.25','Cikini','cafe','non_alcohol','{Coffee,Indonesian}',2,4.4,2270,'https://www.google.com/maps/search/?api=1&query=Bakoel+Koffie+Cikini',27,77,80,'LOCAL','HIDDEN_GEM',4,15,6),
('Lucy in the Sky SCBD','lucy-in-the-sky-scbd','After-work terrace bar in District 8.',-6.2250,106.8085,'District 8, SCBD','SCBD','bar','alcohol','{Western,Fusion}',3,4.3,4020,'https://www.google.com/maps/search/?api=1&query=Lucy+in+the+Sky+SCBD',79,44,49,'MIXED','VIRAL',22,74,88),
('Mie Ayam Gondangdia','mie-ayam-gondangdia','Chicken noodles from a station-side stall.',-6.1860,106.8320,'Jl. Srikaya, Gondangdia','Menteng','street_food','non_alcohol','{Indonesian,Chinese}',1,4.6,720,'https://www.google.com/maps/search/?api=1&query=Mie+Ayam+Gondangdia',12,90,96,'LOCAL','HIDDEN_GEM',1,4,-25),
('Sofia at The Gunawarman','sofia-gunawarman','European fine dining in a quiet Senopati mansion.',-6.2380,106.8020,'Jl. Gunawarman No.3','Senopati','restaurant','alcohol','{French,Italian}',4,4.6,1880,'https://www.google.com/maps/search/?api=1&query=Sofia+at+The+Gunawarman',49,68,53,'MIXED','MIXED',7,29,14),
('Dua Coffee Kota Tua','dua-coffee-kota-tua','Minimal roastery facing the old town square.',-6.1350,106.8130,'Jl. Pintu Besar Utara','Kota Tua','cafe','non_alcohol','{Coffee}',2,4.5,980,'https://www.google.com/maps/search/?api=1&query=Dua+Coffee+Kota+Tua',41,72,66,'TOURIST','MIXED',6,23,31),
('Soto Betawi H. Mamat','soto-betawi-h-mamat','Creamy Betawi beef soup, Blok M institution.',-6.2455,106.7975,'Jl. Barito II','Blok M','restaurant','non_alcohol','{Indonesian}',1,4.5,1560,'https://www.google.com/maps/search/?api=1&query=Soto+Betawi+H+Mamat',20,85,94,'LOCAL','HIDDEN_GEM',2,8,-11),
('Vin+ Kemang','vin-plus-kemang','Wine bar and bottle shop with a courtyard.',-6.2645,106.8125,'Jl. Kemang Raya No.45','Kemang','bar','alcohol','{Western,Italian}',3,4.4,1310,'https://www.google.com/maps/search/?api=1&query=Vin+Plus+Kemang',52,61,57,'MIXED','MIXED',8,31,19),
('Kue Cubit Ny. Lim PIK','kue-cubit-ny-lim-pik','Molten mini pancakes with a permanent queue.',-6.1120,106.7385,'Ruko Garden House, PIK','PIK','dessert','non_alcohol','{Dessert}',1,4.4,1150,'https://www.google.com/maps/search/?api=1&query=Kue+Cubit+Ny+Lim+PIK',86,45,68,'MIXED','VIRAL',29,88,175),
('Roti Bakar Eddy Blok M','roti-bakar-eddy','Late-night toast and coffee, open till 4am.',-6.2470,106.8010,'Jl. Gandaria Tengah','Blok M','bakery','non_alcohol','{Dessert,Coffee}',1,4.4,2430,'https://www.google.com/maps/search/?api=1&query=Roti+Bakar+Eddy+Blok+M',38,75,92,'LOCAL','HIDDEN_GEM',6,21,15);

INSERT INTO public.social_mentions (place_id, platform, external_post_id, post_url, creator_name, caption, published_at, view_count, like_count, comment_count, share_count)
SELECT p.id,
  'tiktok',
  p.slug || '-' || g,
  'https://www.tiktok.com/search?q=' || replace(p.name, ' ', '%20'),
  (ARRAY['@jktfoodhunt','@makanterus','@anakjajan','@jakartaeats','@lidahlokal','@foodgasmjkt'])[1 + ((g + length(p.slug)) % 6)],
  (ARRAY['POV: antre 40 menit dan worth it banget','Tempat ini masih underrated sih menurut gue','Rasanya konsisten dari dulu, no notes','Jakarta hidden gem alert','Harga segini di Jakarta? gila','Balik lagi ke sini buat ketiga kalinya'])[1 + ((g * 2 + length(p.name)) % 6)],
  now() - ((g * 3 + (length(p.slug) % 5)) || ' days')::interval,
  12000 + ((p.viral_score * 1700 + g * 4300) % 900000),
  800 + ((p.viral_score * 90 + g * 310) % 60000),
  20 + ((p.viral_score * 3 + g * 17) % 1400),
  5 + ((p.viral_score * 2 + g * 11) % 900)
FROM public.places p, generate_series(1, 5) g;
