// Every photo on the website, in one place.
//
// TO REPLACE A PLACEHOLDER:
//   1. Put the real photo in src/assets/ (e.g. src/assets/photos/help-home.jpg)
//   2. Change the matching import below to point at it
//   3. Update the `alt` text to describe what is actually in the photo (for screen reader users)
// The recommended size is printed on each placeholder. Landscape JPG/WebP under ~300 KB is ideal.

import helpHome from '../assets/placeholders/help-home.svg'
import helpCommunity from '../assets/placeholders/help-community.svg'
import helpSkills from '../assets/placeholders/help-skills.svg'
import helpRespite from '../assets/placeholders/help-respite.svg'
import areaHome from '../assets/placeholders/area-home.svg'
import areaDaily from '../assets/placeholders/area-daily.svg'
import areaCommunity from '../assets/placeholders/area-community.svg'
import areaSkills from '../assets/placeholders/area-skills.svg'
import aboutTeam from '../assets/placeholders/about-team.svg'
import gallery1 from '../assets/placeholders/gallery-1.svg'
import gallery2 from '../assets/placeholders/gallery-2.svg'
import gallery3 from '../assets/placeholders/gallery-3.svg'
import gallery4 from '../assets/placeholders/gallery-4.svg'
import gallery5 from '../assets/placeholders/gallery-5.svg'
import booking from '../assets/placeholders/booking.svg'

export const images = {
  // "What do you need help with?" cards
  helpHome: { src: helpHome, alt: 'A participant relaxing at home with their support worker' },
  helpCommunity: { src: helpCommunity, alt: 'A participant and support worker out together in the community' },
  helpSkills: { src: helpSkills, alt: 'A participant learning new skills at work' },
  helpRespite: { src: helpRespite, alt: 'A carer taking a well-earned break' },

  // Banner above each service area in "Explore our services"
  'Home and living': { src: areaHome, alt: 'A comfortable, accessible shared home' },
  'Daily support': { src: areaDaily, alt: 'A support worker helping a participant get ready for the day' },
  'Community and connection': { src: areaCommunity, alt: 'Friends enjoying a local community event' },
  'Skills, work and transitions': { src: areaSkills, alt: 'A participant at their workplace' },

  // About / vision section
  aboutTeam: { src: aboutTeam, alt: 'The Upliving team with participants' },

  // "Life at Upliving" gallery
  gallery: [
    { src: gallery1, alt: 'A group community outing', caption: 'Getting out in the community' },
    { src: gallery2, alt: 'A participant and support worker cooking together', caption: 'Building everyday skills' },
    { src: gallery3, alt: 'A participant enjoying a hobby', caption: 'Doing what you love' },
    { src: gallery4, alt: 'A support worker and participant sharing a laugh', caption: 'Support that feels like family' },
    { src: gallery5, alt: 'A welcoming shared home', caption: 'A place to call home' },
  ],

  // Booking section
  booking: { src: booking, alt: 'An Upliving team member on a friendly phone call' },
}
