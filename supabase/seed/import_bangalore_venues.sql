-- ============================================================================
-- MOMENT — Idempotent Import: Bengaluru Venue Research CSV
-- Source file: docs/venue-data/moment_bangalore_wedding_venues (3).csv
--
-- RULES ENFORCED:
--   - ALL rows stay status = 'draft'
--   - ALL rows stay verification_status = 'unverified_import'
--   - ALL rows stay permission_to_publish = false
--   - Unknown values remain NULL (zero fabricated data)
--   - Missing/unmatched localities stay location_id = NULL with
--     locality_mapping_status = 'unmapped' and raw_locality preserved
--   - Source URLs, notes, phone numbers, and external ratings stay admin-only
--   - Safe to re-run (uses unique import_key with ON CONFLICT DO NOTHING)
-- ============================================================================

WITH venue_cat AS (
  SELECT id FROM public.categories WHERE slug = 'wedding-venues' LIMIT 1
),
blr_localities AS (
  SELECT l.id, lower(l.name) AS lname
  FROM public.locations l
  WHERE l.level = 'locality'
),
raw_rows (
  import_key, business_name, slug, raw_locality, address, venue_types,
  guest_capacity_min, guest_capacity_max, veg_price, nonveg_price, rooms_count,
  listed_rating_external, phone, source_name, source_url, last_checked, import_notes
) AS (
  VALUES
    ('csv:blr:white-petals', 'White Petals', 'white-petals-blr-import', 'Palace Grounds / Jayamahal',
     'Palace Grounds, Jayamahal Main Road, Armane Nagar, Bengaluru, Karnataka 560006',
     ARRAY['Banquet Hall','Wedding Lawn','Party Hall'], 1000, 4000, 1800.0, 2000.0, NULL::integer,
     4.8, '+91-8123757266', 'Weddingz', 'https://weddingz.in/banquet-halls/bangalore/all/', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:miraya-greens', 'Miraya Greens', 'miraya-greens-blr-import', 'Bannerghatta Road',
     'Survey No. 72, Sakalwara Road, Off Bannerghatta Road, Bengaluru, Karnataka 560083',
     ARRAY['Cocktail Venue','Banquet Hall','Wedding Lawn'], 100, 2400, NULL::numeric, NULL::numeric, NULL::integer,
     4.0, '+91-9972277700', 'Weddingz', 'https://weddingz.in/banquet-halls/bangalore/all/', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:iskcon-kalyana-mantapa', 'ISKCON Kalyana Mantapa', 'iskcon-kalyana-mantapa-blr-import', 'Rajajinagar',
     'Hare Krishna Hill, Chord Road, 1st R Block, Bengaluru, Karnataka 560010',
     ARRAY['Banquet Hall','Mantapa / Convention Hall'], 110, 1000, 310.0, NULL::numeric, NULL::integer,
     5.0, '+91-8023574123', 'Weddingz', 'https://weddingz.in/banquet-halls/bangalore/all/', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:anantara-by-leela', 'Anantara By Leela', 'anantara-by-leela-blr-import', 'Yelahanka',
     'Near Bellahalli Cross, Yelahanka, Bengaluru, Karnataka 562149',
     ARRAY['Wedding Hotel','Cocktail Venue','Banquet Hall'], 625, 950, NULL::numeric, NULL::numeric, NULL::integer,
     3.6, '+91-9900666119', 'Weddingz', 'https://weddingz.in/banquet-halls/bangalore/all/', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:cma-grand-convention', 'CMA Grand Convention And Wedding Hall', 'cma-grand-convention-blr-import', 'Nagavara',
     '19th Bazar Street, Arabic College Main Road, Nagavara, Bengaluru, Karnataka 560045',
     ARRAY['Convention Hall','Wedding Hall','Banquet Hall'], 400, 2500, 650.0, 850.0, NULL::integer,
     NULL::numeric, '+91-7996536793', 'Weddingz', 'https://weddingz.in/banquet-halls/bangalore/all/', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:elements', 'Elements', 'elements-blr-import', 'Kanakapura Road',
     '21st Kilometre, Kanakapura Road, Opposite Art of Living International Centre, Bengaluru, Karnataka 560103',
     ARRAY['Cocktail Venue','Banquet Hall','Wedding Lawn'], 300, 3000, 600.0, 750.0, NULL::integer,
     NULL::numeric, '+91-9986011971', 'Weddingz', 'https://weddingz.in/banquet-halls/bangalore/all/', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:eshanya-estates', 'Eshanya Estates', 'eshanya-estates-blr-import', 'North Bengaluru',
     NULL::text, ARRAY['Resort'], 50, 1200, NULL::numeric, NULL::numeric, 32,
     5.0, NULL::text, 'WedMeGood', 'https://www.wedmegood.com/vendors/bangalore/wedding-venues/all/convention-halls/', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:diamond-pavilion-by-jade', 'Diamond Pavilion by Jade', 'diamond-pavilion-by-jade-blr-import', 'Kanakapura Road',
     NULL::text, ARRAY['Farmhouse with Banquet'], 100, 1500, NULL::numeric, NULL::numeric, 9,
     5.0, NULL::text, 'WedMeGood', 'https://www.wedmegood.com/vendors/bangalore/wedding-venues/all/convention-halls/', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:kings-club', 'Kings Club', 'kings-club-blr-import', 'Nagarbhavi',
     NULL::text, ARRAY['Convention Hall & Lawn'], 200, 1200, 1000.0, 1800.0, 14,
     4.9, NULL::text, 'WedMeGood', 'https://www.wedmegood.com/vendors/bangalore/wedding-venues/all/convention-halls/', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:eagleton-golf-resort', 'Eagleton The Golf Resort', 'eagleton-golf-resort-blr-import', 'Bengaluru',
     NULL::text, ARRAY['Luxury Golf Resort'], 50, 2000, 1500.0, 2000.0, 132,
     4.8, NULL::text, 'WedMeGood', 'https://www.wedmegood.com/vendors/bangalore/wedding-venues/all/convention-halls/', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:the-peacock-grove', 'The Peacock Grove', 'the-peacock-grove-blr-import', 'Yelahanka',
     NULL::text, ARRAY['Heritage Outdoor Venue'], 200, 600, NULL::numeric, NULL::numeric, 13,
     5.0, NULL::text, 'WedMeGood', 'https://www.wedmegood.com/vendors/bangalore/wedding-venues/all/convention-halls/', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:aura-by-area-83', 'Aura By Area 83', 'aura-by-area-83-blr-import', 'Bannerghatta Main Road',
     NULL::text, ARRAY['Lake View / River View Venue'], 20, 1000, NULL::numeric, NULL::numeric, 91,
     4.8, NULL::text, 'WedMeGood', 'https://www.wedmegood.com/vendors/bangalore/wedding-venues/all/convention-halls/', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:rg-grand-hotel', 'RG Grand Hotel and Convention', 'rg-grand-hotel-blr-import', 'Jakkur',
     NULL::text, ARRAY['Hotel'], 10, 1500, 1500.0, 1800.0, 102,
     5.0, NULL::text, 'WedMeGood', 'https://www.wedmegood.com/vendors/bangalore/wedding-venues/', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:the-chancery-pavilion', 'The Chancery Pavilion', 'the-chancery-pavilion-blr-import', 'Residency Road',
     NULL::text, ARRAY['Hotel / Event Venue'], 30, 600, 1500.0, NULL::numeric, NULL::integer,
     NULL::numeric, NULL::text, 'EventWalaa', 'https://www.eventwalaa.com/venues?city=bangalore', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:green-path-banquet-halls', 'The Green Path Banquet Halls', 'green-path-banquet-halls-blr-import', 'Malleswaram',
     NULL::text, ARRAY['Banquet Hall'], 30, 150, NULL::numeric, 900.0, NULL::integer,
     NULL::numeric, NULL::text, 'EventWalaa', 'https://www.eventwalaa.com/venues?city=bangalore', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:jayamahal-palace-hotel', 'Jayamahal Palace Hotel', 'jayamahal-palace-hotel-blr-import', 'Jayamahal',
     NULL::text, ARRAY['Hotel / Event Venue'], 50, 1500, 800.0, NULL::numeric, NULL::integer,
     NULL::numeric, NULL::text, 'EventWalaa', 'https://www.eventwalaa.com/venues?city=bangalore', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:ttd-kalyana-mantapa', 'TTD Kalyana Mantapa, Malleshwaram', 'ttd-kalyana-mantapa-blr-import', 'Malleshwaram',
     NULL::text, ARRAY['Kalyana Mantapa'], 50, 720, NULL::numeric, NULL::numeric, NULL::integer,
     NULL::numeric, NULL::text, 'EventWalaa', 'https://www.eventwalaa.com/venues?city=bangalore', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:the-kings-meadows', 'The King''s Meadows', 'the-kings-meadows-blr-import', 'Vidyaranyapura',
     NULL::text, ARRAY['Wedding Venue'], 100, 800, 1200.0, NULL::numeric, NULL::integer,
     NULL::numeric, NULL::text, 'EventWalaa', 'https://www.eventwalaa.com/venues?city=bangalore', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:amara-convention-hall', 'AMARA Convention Hall', 'amara-convention-hall-blr-import', 'Byatarayanapura',
     NULL::text, ARRAY['Convention Hall'], 100, 800, 1200.0, NULL::numeric, NULL::integer,
     NULL::numeric, NULL::text, 'EventWalaa', 'https://www.eventwalaa.com/venues?city=bangalore', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.'),

    ('csv:blr:marigold-chic-banqueting', 'MARIGOLD - Chic Banqueting Space', 'marigold-chic-banqueting-blr-import', 'Hunasamaranahalli',
     NULL::text, ARRAY['Banqueting Space'], 100, 800, 1200.0, NULL::numeric, NULL::integer,
     NULL::numeric, NULL::text, 'EventWalaa', 'https://www.eventwalaa.com/venues?city=bangalore', DATE '2026-12-30',
     'Search-result listing data only; verify business details, prices, ratings and permission to reuse before publishing.')
)
INSERT INTO public.vendors (
  import_key, business_name, slug, category_id, location_id,
  raw_locality, locality_mapping_status, address, venue_types,
  guest_capacity_min, guest_capacity_max, veg_price_per_plate, nonveg_price_per_plate,
  rooms_count, listed_rating_external, phone, source_name, source_url,
  last_checked, import_notes, status, verification_status, permission_to_publish
)
SELECT
  r.import_key,
  r.business_name,
  r.slug,
  vc.id,
  bl.id,
  r.raw_locality,
  CASE WHEN bl.id IS NOT NULL THEN 'mapped' ELSE 'unmapped' END,
  r.address,
  r.venue_types,
  r.guest_capacity_min,
  r.guest_capacity_max,
  r.veg_price,
  r.nonveg_price,
  r.rooms_count,
  r.listed_rating_external,
  r.phone,
  r.source_name,
  r.source_url,
  r.last_checked,
  r.import_notes,
  'draft'::public.vendor_status,
  'unverified_import'::public.vendor_verification_status,
  false
FROM raw_rows r
CROSS JOIN venue_cat vc
LEFT JOIN blr_localities bl ON bl.lname = lower(r.raw_locality)
ON CONFLICT (import_key) DO NOTHING;
