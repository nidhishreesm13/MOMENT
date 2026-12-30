-- ============================================================================
-- MOMENT — Idempotent Seed: 16 Categories + India Location Hierarchy
-- Source: docs/SPEC.md & docs/locations.md
-- Safe to re-run: creates zero duplicates.
-- ============================================================================

-- 1. Categories (16) ---------------------------------------------------------
INSERT INTO public.categories (name, slug, description, icon_name, sort_order, is_active)
VALUES
  ('Wedding Venues', 'wedding-venues', 'Heritage palaces, banquet halls, garden lawns, and intimate resorts.', 'building', 1, true),
  ('Photographers & Videographers', 'photographers-videographers', 'Editorial wedding stories, candid films, and timeless portraiture.', 'camera', 2, true),
  ('Makeup Artists', 'makeup-artists', 'Bridal artistry, hair styling, and radiant celebration looks.', 'sparkles', 3, true),
  ('Caterers', 'caterers', 'Curated multi-cuisine feasts, regional spreads, and live counters.', 'utensils', 4, true),
  ('Mehendi Designers', 'mehendi-designers', 'Intricate bridal henna, contemporary motifs, and guest artists.', 'flower', 5, true),
  ('Decorators', 'decorators', 'Floral mandaps, bespoke stage design, and atmospheric lighting.', 'palette', 6, true),
  ('Wedding Planners', 'wedding-planners', 'End-to-end curation, vendor coordination, and guest hospitality.', 'calendar', 7, true),
  ('Bridal Designers', 'bridal-designers', 'Couture lehengas, sarees, sherwanis, and custom trousseau.', 'shirt', 8, true),
  ('Jewellery', 'jewellery', 'Heirloom bridal sets, polki, temple gold, and fine diamonds.', 'gem', 9, true),
  ('Invitation Designers', 'invitation-designers', 'Bespoke stationery, monograms, and digital wedding suites.', 'mail', 10, true),
  ('DJ & Anchor', 'dj-anchor', 'Soundscapes for sangeet nights and polished event hosts.', 'disc', 11, true),
  ('Artists & Entertainment', 'artists-entertainment', 'Live bands, classical ensembles, and curated performances.', 'music', 12, true),
  ('Choreographers', 'choreographers', 'Sangeet rehearsals, couple entries, and family performances.', 'star', 13, true),
  ('Marriage Pandits', 'marriage-pandits', 'Experienced priests and officiants for traditional rituals.', 'flame', 14, true),
  ('Wedding Car Rental', 'wedding-car-rental', 'Vintage classics, luxury sedans, and decorated Baraat fleets.', 'car', 15, true),
  ('Gifts & Wedding Favours', 'gifts-wedding-favours', 'Artisanal hampers, keepsakes, and personalised guest gifts.', 'gift', 16, true)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  icon_name = EXCLUDED.icon_name,
  sort_order = EXCLUDED.sort_order;

-- 2. Locations Hierarchy (India -> States -> Cities/Regions -> Bengaluru Areas)
DO $$
DECLARE
  _india_id uuid;
  _state_id uuid;
  _blr_id uuid;
  _zone_id uuid;
BEGIN
  -- Root Country
  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (NULL, 'country', 'India', 'india')
  ON CONFLICT (slug) WHERE parent_id IS NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _india_id;

  -- Helper CTE pattern via loop for states & cities from docs/locations.md
  -- Karnataka
  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Karnataka', 'karnataka')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;

  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES
    (_state_id, 'city', 'Bengaluru', 'bengaluru'),
    (_state_id, 'city', 'Mysuru', 'mysuru'),
    (_state_id, 'city', 'Dakshina Kannada', 'dakshina-kannada'),
    (_state_id, 'city', 'Udupi', 'udupi'),
    (_state_id, 'city', 'Belagavi', 'belagavi')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  SELECT id INTO _blr_id FROM public.locations WHERE parent_id = _state_id AND slug = 'bengaluru';

  -- Bengaluru Starting Zones & Localities
  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_blr_id, 'zone', 'East Bengaluru', 'east-bengaluru')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _zone_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_zone_id, 'locality', 'Whitefield', 'whitefield'),
    (_zone_id, 'locality', 'Marathahalli', 'marathahalli'),
    (_zone_id, 'locality', 'KR Puram', 'kr-puram')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_blr_id, 'zone', 'West Bengaluru', 'west-bengaluru')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _zone_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_zone_id, 'locality', 'Rajajinagar', 'rajajinagar'),
    (_zone_id, 'locality', 'Vijayanagar', 'vijayanagar'),
    (_zone_id, 'locality', 'Yeshwanthpur', 'yeshwanthpur')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_blr_id, 'zone', 'North Bengaluru', 'north-bengaluru')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _zone_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_zone_id, 'locality', 'Hebbal', 'hebbal'),
    (_zone_id, 'locality', 'Yelahanka', 'yelahanka'),
    (_zone_id, 'locality', 'Jakkur', 'jakkur')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_blr_id, 'zone', 'South Bengaluru', 'south-bengaluru')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _zone_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_zone_id, 'locality', 'Jayanagar', 'jayanagar'),
    (_zone_id, 'locality', 'JP Nagar', 'jp-nagar'),
    (_zone_id, 'locality', 'Banashankari', 'banashankari')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_blr_id, 'zone', 'Central Bengaluru', 'central-bengaluru')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _zone_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_zone_id, 'locality', 'MG Road', 'mg-road'),
    (_zone_id, 'locality', 'Indiranagar', 'indiranagar'),
    (_zone_id, 'locality', 'Koramangala', 'koramangala')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  -- Maharashtra
  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Maharashtra', 'maharashtra')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Mumbai', 'mumbai'),
    (_state_id, 'city', 'Pune', 'pune'),
    (_state_id, 'city', 'Nashik', 'nashik'),
    (_state_id, 'city', 'Nagpur', 'nagpur'),
    (_state_id, 'city', 'Raigad', 'raigad')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  -- Delhi NCR
  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Delhi NCR', 'delhi-ncr')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Gurgaon', 'gurgaon'),
    (_state_id, 'city', 'South Delhi', 'south-delhi'),
    (_state_id, 'city', 'West Delhi', 'west-delhi'),
    (_state_id, 'city', 'Ghaziabad', 'ghaziabad'),
    (_state_id, 'city', 'North Delhi', 'north-delhi'),
    (_state_id, 'city', 'Noida', 'noida'),
    (_state_id, 'city', 'Faridabad', 'faridabad'),
    (_state_id, 'city', 'East Delhi', 'east-delhi'),
    (_state_id, 'city', 'Greater Noida', 'greater-noida'),
    (_state_id, 'city', 'Dwarka', 'dwarka'),
    (_state_id, 'city', 'Central Delhi', 'central-delhi')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  -- Rajasthan
  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Rajasthan', 'rajasthan')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Jaipur', 'jaipur'),
    (_state_id, 'city', 'Udaipur', 'udaipur'),
    (_state_id, 'city', 'Jodhpur', 'jodhpur'),
    (_state_id, 'city', 'Ajmer', 'ajmer'),
    (_state_id, 'city', 'Alwar', 'alwar')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  -- Tamil Nadu
  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Tamil Nadu', 'tamil-nadu')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Chennai', 'chennai'),
    (_state_id, 'city', 'Coimbatore', 'coimbatore'),
    (_state_id, 'city', 'Salem', 'salem'),
    (_state_id, 'city', 'Madurai', 'madurai'),
    (_state_id, 'city', 'Vellore', 'vellore')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  -- Telangana
  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Telangana', 'telangana')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Hyderabad', 'hyderabad'),
    (_state_id, 'city', 'Ranga Reddy', 'ranga-reddy'),
    (_state_id, 'city', 'Mancherial', 'mancherial'),
    (_state_id, 'city', 'Medchal', 'medchal'),
    (_state_id, 'city', 'Warangal', 'warangal')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  -- Goa
  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Goa', 'goa')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'North Goa', 'north-goa'),
    (_state_id, 'city', 'South Goa', 'south-goa')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  -- Kerala
  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Kerala', 'kerala')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Kochi', 'kochi'),
    (_state_id, 'city', 'Thiruvananthapuram', 'thiruvananthapuram'),
    (_state_id, 'city', 'Ernakulam', 'ernakulam'),
    (_state_id, 'city', 'Alappuzha', 'alappuzha'),
    (_state_id, 'city', 'Thrissur', 'thrissur')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  -- Gujarat
  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Gujarat', 'gujarat')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Ahmedabad', 'ahmedabad'),
    (_state_id, 'city', 'Vadodara', 'vadodara'),
    (_state_id, 'city', 'Surat', 'surat'),
    (_state_id, 'city', 'Gandhinagar', 'gandhinagar'),
    (_state_id, 'city', 'Rajkot', 'rajkot')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  -- Uttar Pradesh
  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Uttar Pradesh', 'uttar-pradesh')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Lucknow', 'lucknow'),
    (_state_id, 'city', 'Agra', 'agra'),
    (_state_id, 'city', 'Varanasi', 'varanasi'),
    (_state_id, 'city', 'Kanpur', 'kanpur'),
    (_state_id, 'city', 'Prayagraj', 'prayagraj')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  -- West Bengal
  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'West Bengal', 'west-bengal')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Kolkata', 'kolkata'),
    (_state_id, 'city', 'Darjeeling', 'darjeeling'),
    (_state_id, 'city', 'Purulia', 'purulia'),
    (_state_id, 'city', 'Howrah', 'howrah'),
    (_state_id, 'city', 'Paschim Bardhaman', 'paschim-bardhaman')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  -- Uttarakhand
  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Uttarakhand', 'uttarakhand')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Dehradun', 'dehradun'),
    (_state_id, 'city', 'Nainital', 'nainital'),
    (_state_id, 'city', 'Haridwar', 'haridwar'),
    (_state_id, 'city', 'Pauri Garhwal', 'pauri-garhwal'),
    (_state_id, 'city', 'Tehri Garhwal', 'tehri-garhwal')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  -- Punjab, Chandigarh, Madhya Pradesh, Bihar, Himachal Pradesh, Andhra Pradesh, Odisha
  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Punjab', 'punjab')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Ludhiana', 'ludhiana'),
    (_state_id, 'city', 'Amritsar', 'amritsar'),
    (_state_id, 'city', 'Jalandhar', 'jalandhar'),
    (_state_id, 'city', 'Patiala', 'patiala'),
    (_state_id, 'city', 'Sahibzada Ajit Singh Nagar', 'sas-nagar')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Chandigarh Region', 'chandigarh-region')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Zirakpur', 'zirakpur'),
    (_state_id, 'city', 'Chandigarh City', 'chandigarh-city'),
    (_state_id, 'city', 'Panchkula', 'panchkula'),
    (_state_id, 'city', 'Mohali', 'mohali')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Madhya Pradesh', 'madhya-pradesh')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Bhopal', 'bhopal'),
    (_state_id, 'city', 'Indore', 'indore'),
    (_state_id, 'city', 'Jabalpur', 'jabalpur'),
    (_state_id, 'city', 'Gwalior', 'gwalior'),
    (_state_id, 'city', 'Ujjain', 'ujjain')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Bihar', 'bihar')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Patna', 'patna'),
    (_state_id, 'city', 'Gaya', 'gaya'),
    (_state_id, 'city', 'Muzaffarpur', 'muzaffarpur'),
    (_state_id, 'city', 'Bhagalpur', 'bhagalpur'),
    (_state_id, 'city', 'Aurangabad', 'aurangabad')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Himachal Pradesh', 'himachal-pradesh')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Shimla', 'shimla'),
    (_state_id, 'city', 'Solan', 'solan'),
    (_state_id, 'city', 'Kangra', 'kangra'),
    (_state_id, 'city', 'Kullu', 'kullu'),
    (_state_id, 'city', 'Chamba', 'chamba')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Andhra Pradesh', 'andhra-pradesh')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Visakhapatnam', 'visakhapatnam'),
    (_state_id, 'city', 'Vijayawada', 'vijayawada'),
    (_state_id, 'city', 'Chittoor', 'chittoor'),
    (_state_id, 'city', 'East Godavari', 'east-godavari'),
    (_state_id, 'city', 'Kurnool', 'kurnool')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;

  INSERT INTO public.locations (parent_id, level, name, slug)
  VALUES (_india_id, 'state', 'Odisha', 'odisha')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO _state_id;
  INSERT INTO public.locations (parent_id, level, name, slug) VALUES
    (_state_id, 'city', 'Bhubaneswar', 'bhubaneswar'),
    (_state_id, 'city', 'Puri', 'puri'),
    (_state_id, 'city', 'Khordha', 'khordha'),
    (_state_id, 'city', 'Ganjam', 'ganjam'),
    (_state_id, 'city', 'Cuttack', 'cuttack')
  ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL DO NOTHING;
END $$;
