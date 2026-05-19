/**
 * Seed script for Vesak Lantern Competition 2026
 * Run: npx ts-node scripts/seed.ts
 */
import { createClient } from '@supabase/supabase-js';
import * as bcrypt from 'bcryptjs';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey  = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !serviceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey);

const LANTERNS = [
  {
    number: 1,
    title: 'The Sacred Lotus',
    team_name: 'Grade 11 - Dharma',
    description: 'A magnificent hand-crafted lotus lantern with 108 petals symbolising the sacred number in Buddhism. Features intricate paper filigree work illuminated from within.',
    image_url: null,
  },
  {
    number: 2,
    title: 'Temple of Light',
    team_name: 'Grade 10 - Sanga',
    description: 'A detailed miniature Vesak pandal lantern inspired by the ancient Ruwanwelisaya stupa. Gold leaf accents with colourful layered cellophane panels.',
    image_url: null,
  },
  {
    number: 3,
    title: 'Moonlit Bodhi',
    team_name: 'Grade 12 - Nirwana',
    description: 'Inspired by the Bodhi tree under which the Buddha attained enlightenment. Cascading leaves in emerald and jade shimmer under warm golden light.',
    image_url: null,
  },
  {
    number: 4,
    title: 'Dharma Wheel',
    team_name: 'Grade 9 - Karuna',
    description: 'An eight-spoked Dharma Wheel lantern representing the Noble Eightfold Path. Rotating inner mechanism creates mesmerising light patterns.',
    image_url: null,
  },
  {
    number: 5,
    title: 'The White Elephant',
    team_name: 'Grade 8 - Metta',
    description: 'Celebrating Queen Maya\'s dream of the white elephant, this elegant lantern features a sculptural elephant adorned with delicate floral patterns.',
    image_url: null,
  },
  {
    number: 6,
    title: 'Sunrise at Anuradhapura',
    team_name: 'Grade 11 - Shanthi',
    description: 'A panoramic lantern depicting the ancient city of Anuradhapura at dawn. Gradient colours shift from deep violet to amber across layered silhouettes.',
    image_url: null,
  },
  {
    number: 7,
    title: 'Five Precepts Star',
    team_name: 'Grade 10 - Panya',
    description: 'A five-pointed star lantern where each ray represents one of the Five Precepts. Traditional patterns drawn from Kandyan temple art adorn each panel.',
    image_url: null,
  },
  {
    number: 8,
    title: 'Ocean of Compassion',
    team_name: 'Grade 12 - Pradeepa',
    description: 'Flowing waves of blue and white tissue paper create an ocean effect. A golden Buddha silhouette at the centre emanates rays of light outward.',
    image_url: null,
  },
  {
    number: 9,
    title: 'Garden of Lumbini',
    team_name: 'Grade 9 - Upasaka',
    description: 'A garden scene replicating Lumbini, birthplace of the Buddha. Miniature flowers, birds, and trees crafted entirely from recycled materials.',
    image_url: null,
  },
  {
    number: 10,
    title: 'Kandyan Heritage',
    team_name: 'Grade 8 - Sadaham',
    description: 'Drawing from traditional Kandyan craftsmanship, this lantern features motifs from the Temple of the Tooth. Lacquered panels in royal red and gold.',
    image_url: null,
  },
  {
    number: 11,
    title: 'Wings of Nirvana',
    team_name: 'Grade 11 - Bodhi',
    description: 'A swan lantern with outstretched wings symbolising the soul\'s journey to Nirvana. White translucent feathers glow with a soft inner luminescence.',
    image_url: null,
  },
  {
    number: 12,
    title: 'The Triple Gem',
    team_name: 'Grade 12 - Vesak',
    description: 'Three interlocking spheres representing the Buddha, Dhamma, and Sangha — the Triple Gem of Buddhism. A geometric masterpiece in gold, white, and saffron.',
    image_url: null,
  },
];

async function seed() {
  console.log('🏮 Seeding Vesak Lantern Competition 2026...\n');

  // Upsert lanterns
  const { error: lanternError } = await supabase
    .from('lanterns')
    .upsert(LANTERNS, { onConflict: 'number' });

  if (lanternError) {
    console.error('❌ Lantern seed failed:', lanternError.message);
    process.exit(1);
  }
  console.log(`✅ Seeded ${LANTERNS.length} lanterns`);

  // Create default admin
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin2026!';
  const hash = await bcrypt.hash(adminPassword, 12);

  const { error: adminError } = await supabase
    .from('admin_users')
    .upsert([{ username: 'admin', password_hash: hash }], { onConflict: 'username' });

  if (adminError) {
    console.error('❌ Admin seed failed:', adminError.message);
  } else {
    console.log(`✅ Admin user created (username: admin, password: ${adminPassword})`);
    console.log('   ⚠️  Change the admin password in production!');
  }

  console.log('\n🎉 Seed complete!');
}

seed().catch(console.error);
