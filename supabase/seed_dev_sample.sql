-- ============================================================================
-- DEVELOPMENT / DEMO SAMPLE SEED ONLY
-- WARNING: Do NOT run this in production as real listings.
-- Only run in a staging/development Supabase project if you want test records.
-- ============================================================================

INSERT INTO public.properties (
  id, name, slug, category, description, address, locality,
  nearby_university, distance_from_university, secondary_university, distance_from_secondary,
  google_maps_url, amenities, rules, facilities_notes, is_featured, is_published
) VALUES
(
  '11111111-1111-4111-8111-111111111101',
  'Sample Azara Boys Residency',
  'sample-azara-boys-residency',
  'boys',
  'Sample development record demonstrating Boys PG listing structure near GCU Guwahati.',
  'Sample Lane 2, Hathkhowapara, Azara, Guwahati 781017',
  'Hathkhowapara, Azara',
  'Girijananda Chowdhury University (GCU), Guwahati',
  '450 m (6 min walk)',
  'Assam Don Bosco University (ADBU), Azara',
  '2.8 km (10 min)',
  'https://maps.google.com/?q=Girijananda+Chowdhury+University+Guwahati',
  ARRAY['Wi-Fi', 'Home-style Meals', 'CCTV', 'Power Backup', 'Drinking Water', 'Two-Wheeler Parking'],
  ARRAY['Sample Gate timing: 10:00 PM', 'Valid College ID required at admission', 'Quiet study hours after 10:30 PM'],
  'Sample development entry — replace with real verified PG details via Admin Dashboard.',
  TRUE,
  FALSE
),
(
  '22222222-2222-4222-8222-222222222202',
  'Sample Azara Girls Comfort Home',
  'sample-azara-girls-comfort-home',
  'girls',
  'Sample development record demonstrating Girls PG listing structure near ADBU Azara.',
  'Sample Lane 5, Near Airport Road, Azara, Guwahati 781017',
  'Azara, Guwahati',
  'Assam Don Bosco University (ADBU), Azara',
  '650 m (8 min walk)',
  'Girijananda Chowdhury University (GCU), Guwahati',
  '2.5 km (9 min)',
  'https://maps.google.com/?q=Assam+Don+Bosco+University+Azara+Guwahati',
  ARRAY['Wi-Fi', 'Home-style Meals', 'CCTV', '24x7 Warden', 'RO Drinking Water', 'Washing Machine'],
  ARRAY['Sample Gate timing: 8:30 PM', 'Visitors permitted in common reception only', 'Valid Student & Guardian ID required'],
  'Sample development entry — replace with real verified PG details via Admin Dashboard.',
  TRUE,
  FALSE
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.property_room_types (property_id, room_type, available_seats, total_capacity, description, sort_order)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'Single Sharing', 2, 6, 'Study desk, chair, wooden bed and cupboard', 0),
  ('11111111-1111-4111-8111-111111111101', 'Double Sharing', 4, 12, 'Two beds, two desks and individual wardrobes', 1),
  ('22222222-2222-4222-8222-222222222202', 'Double Sharing', 3, 10, 'Spacious twin room with attached washroom', 0),
  ('22222222-2222-4222-8222-222222222202', 'Triple Sharing', NULL, 12, 'Three-bed sharing room', 1);
