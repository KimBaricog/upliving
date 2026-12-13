// Shared by the website, the booking form and the API (for validation).
// [icon, title, short summary]. The full text for each service ("Read more") is in serviceDetails.js.
// Changing a title? Change it in serviceDetails.js and components/chat/assistant.js too.
export const serviceAreas = {
  'Home and living': [
    ['key', 'Accommodation / Tenancy', 'Find a home, understand tenancy and keep it with confidence.'],
    ['home', 'Assistance with Daily Tasks / Shared Living', 'Help with meals, routines and independent living skills.'],
    ['people', 'Assistance with Daily Life Tasks in a Group or Shared Living Arrangement (SIL)', 'Daily support in a shared home that respects privacy and choice.'],
    ['shield', 'Specialist Disability Accommodation (SDA)', 'Purpose-designed homes for people with very high support needs.'],
    ['moon', 'Respite Care (Short-Term Accommodation)', 'A break for carers, with quality care and dignity continuing.'],
  ],
  'Daily support': [
    ['heart', 'Assistance with Daily Personal Activities', 'Respectful help with showering, dressing, grooming, eating and moving around.'],
    ['leaf', 'Assistance with Household Tasks', 'Cleaning, laundry, linen and meals so home stays comfortable.'],
  ],
  'Community and connection': [
    ['people', 'Participation in the Community', 'Events, hobbies, friends and local attractions.'],
    ['star', 'Innovative Community Participation', 'Creative ways to volunteer, connect and find your place in the community.'],
    ['chat', 'Group and Centre-Based Activities', 'Arts, music, games and workshops with others in a welcoming group.'],
    ['bus', 'Assistance with Travel and Transport', 'Appointments, work, study and outings.'],
  ],
  'Skills, work and transitions': [
    ['leaf', 'Development of Life Skills', 'Practise everyday skills like cooking, money and transport at your pace.'],
    ['work', 'Assistance to Access and Maintain Employment', 'Support to prepare for, find and stay in work.'],
    ['star', 'Assistance with Life Stage Transition', 'Support through big changes, like leaving school or moving home.'],
  ],
}

export const NOT_SURE = 'Not sure yet – help me choose'

export const allServices = Object.values(serviceAreas).flat().map(([, title]) => title)

export const timeSlots = ['Morning (8am–12pm)', 'Afternoon (12pm–4pm)', 'Evening (4pm–7pm)']

export const fundingTypes = ['NDIA-managed', 'Plan-managed', 'Self-managed', 'Not on the NDIS yet', 'Not sure']

export const contactMethods = ['Phone', 'Email', 'SMS']

export const statuses = [
  ['new', 'New'],
  ['contacted', 'Contacted'],
  ['confirmed', 'Confirmed'],
  ['completed', 'Completed'],
  ['cancelled', 'Cancelled'],
]
