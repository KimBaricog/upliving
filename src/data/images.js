// Every photo on the website, in one place.
//
// TO REPLACE A PHOTO:
//   1. Put the original in src/assets/photos/
//   2. Point the matching line in scripts/optimize-images.mjs at it and run `npm run images`
//      (this writes a small, compressed copy to src/assets/photos/web/)
//   3. Update the `alt` text below so it describes what is actually in the photo
//
// `position` (optional) is the focus point when the photo is cropped to fit, e.g. 'center 30%'
// keeps the upper part of the photo – useful so heads aren't cut off.

import helpHome from '../assets/photos/web/help-home.webp'
import helpCommunity from '../assets/photos/web/help-community.webp'
import helpSkills from '../assets/photos/web/help-skills.webp'
import helpRespite from '../assets/photos/web/help-respite.webp'
import areaHome from '../assets/photos/web/area-home.webp'
import areaDaily from '../assets/photos/web/area-daily.webp'
import areaCommunity from '../assets/photos/web/area-community.webp'
import areaSkills from '../assets/photos/web/area-skills.webp'
import hero from '../assets/photos/web/hero.webp'
import about from '../assets/photos/web/about.webp'
import gallery1 from '../assets/photos/web/gallery-1.webp'
import gallery2 from '../assets/photos/web/gallery-2.webp'
import gallery3 from '../assets/photos/web/gallery-3.webp'
import gallery4 from '../assets/photos/web/gallery-4.webp'
import gallery5 from '../assets/photos/web/gallery-5.webp'
import booking from '../assets/photos/web/booking.webp'

export const images = {
  // Top of the page (split hero)
  hero: { src: hero, alt: 'The Upliving team in purple uniforms standing with participants, including a young man using a wheelchair, in a bright hallway', position: 'center 40%' },

  // "What do you need help with?" cards
  helpHome: { src: helpHome, alt: 'A young man in a wheelchair tossing a salad while his Upliving support worker chops vegetables in a bright kitchen', position: '45% center' },
  helpCommunity: { src: helpCommunity, alt: 'A group of participants, including people using a wheelchair, crutches and a walker, laughing with two Upliving support workers on a beach boardwalk' },
  helpSkills: { src: helpSkills, alt: 'A young man with Down syndrome serving a takeaway coffee to a customer at a café, with his Upliving support worker beside him', position: '60% center' },
  helpRespite: { src: helpRespite, alt: 'A carer relaxing with a cup of tea on a sunny veranda, eyes closed', position: '40% center' },

  // Banner above each service area in "Explore our services"
  'Home and living': { src: areaHome, alt: 'Two housemates and an Upliving support worker chatting and laughing on the couch in a bright, accessible living room', position: 'center 45%' },
  'Daily support': { src: areaDaily, alt: 'A young woman in a wheelchair choosing an outfit with her Upliving support worker in her bedroom', position: 'center 35%' },
  'Community and connection': { src: areaCommunity, alt: 'A diverse group, including a woman in a wheelchair, painting together at a community art class with an Upliving support worker', position: 'center 40%' },
  'Skills, work and transitions': { src: areaSkills, alt: 'A young man with Down syndrome learning on a laptop while his Upliving support worker points to the screen', position: 'center 35%' },

  // "Who we are" section
  about: { src: about, alt: 'A young man in a wheelchair laughing with his Upliving support worker over a board game', position: 'center 45%' },

  // "Life at Upliving" gallery
  gallery: [
    { src: gallery1, alt: 'Participants painting and laughing together at a community art class', caption: 'Creative community classes', position: '40% center' },
    { src: gallery2, alt: 'A young woman with Down syndrome kneading dough with her Upliving support worker', caption: 'Building everyday skills' },
    { src: gallery3, alt: 'A young woman picking ripe tomatoes in a community garden with her Upliving support worker', caption: 'Doing what you love' },
    { src: gallery4, alt: 'A support worker walking with an older woman using a walking frame', caption: 'Support at your pace' },
    { src: gallery5, alt: 'A young man with Down syndrome learning on a laptop with his Upliving support worker', caption: 'Learning new things together', position: '55% center' },
  ],

  // Booking section
  booking: { src: booking, alt: 'A smiling Upliving team member taking a call on a headset at her desk', position: '60% center' },
}
