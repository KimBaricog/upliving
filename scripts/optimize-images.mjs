// Resizes and compresses the original photos into small WebP files the website uses.
//
// Usage:  npm run images
//
// To swap a photo: drop the new file into src/assets/photos/, change its file name in the
// list below, and run `npm run images` again. Originals are never modified.
import sharp from 'sharp'
import { mkdir, stat } from 'node:fs/promises'
import path from 'node:path'

const SRC = 'src/assets/photos'
const OUT = 'src/assets/photos/web'

// website spot → [original file, max width in pixels]
// Widths are about 2× the largest size each image is shown at, so they stay sharp on high-res screens.
const IMAGES = {
  'help-home': ['Man_and_support_worker_cooking_902ca850.jpg', 900],
  'help-community': ['Group_walking_on_Melbourne_beach_5e30adc2.jpg', 900],
  'help-skills': ['Worker_serving_customer_at_café_7a7c239c.jpg', 900],
  'help-respite': ['Carer_relaxing_with_tea_06aad038.jpg', 900],
  'area-home': ['Housemates_and_support_worker_ch…_a57e00a8.jpg', 1600],
  'area-daily': ['Support_worker_helping_woman_choose_cbf9395b.jpg', 1600],
  'area-community': ['Group_enjoying_community_art_class_50cd4193.jpg', 1600],
  'area-skills': ['Man_learning_to_use_laptop_817315c6.jpg', 1600],
  hero: ['Support_team_posing_with_partici…_78ed603e.jpg', 1400],
  about: ['Support_worker_playing_board_game_97f30d3d.jpg', 1400],
  'gallery-1': ['Group_enjoying_community_art_class_50cd4193.jpg', 1200],
  'gallery-2': ['Support_worker_and_participant_c…_3d947598.jpg', 800],
  'gallery-3': ['Woman_gardening_with_support_worker_19780080.jpg', 800],
  'gallery-4': ['../hero.png', 800], // the original hero photo (small, so only used in the gallery)
  'gallery-5': ['Man_learning_to_use_laptop_f72b1e76.jpg', 800],
  booking: ['Team_member_talking_on_headset_a3008b29.jpg', 900],
}

await mkdir(OUT, { recursive: true })
let before = 0
let after = 0
for (const [name, [file, width]] of Object.entries(IMAGES)) {
  const input = path.join(SRC, file)
  const output = path.join(OUT, `${name}.webp`)
  await sharp(input).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 78, effort: 5 }).toFile(output)
  const [a, b] = [(await stat(input)).size, (await stat(output)).size]
  before += a
  after += b
  console.log(`${name.padEnd(16)} ${(a / 1024).toFixed(0).padStart(5)} KB → ${(b / 1024).toFixed(0).padStart(4)} KB`)
}
console.log(`\nTotal: ${(before / 1048576).toFixed(1)} MB → ${(after / 1048576).toFixed(2)} MB`)
