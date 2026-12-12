// Shared by the website, the booking form and the API (for validation).
// [icon, title, text]. Home and living comes from the design; most other items are placeholders.
export const serviceAreas = {
  'Home and living': [
    ['key', 'Accommodation / Tenancy', 'Find a home, understand tenancy and keep it with confidence.'],
    ['home', 'Daily Tasks / Shared Living', 'Help with meals, routines and independent living skills.'],
    ['leaf', 'Household Tasks', 'Cleaning, laundry, linen and meals so home stays comfortable.'],
    ['people', 'Supported Independent Living (SIL)', 'Daily support in a shared home that respects privacy and choice.'],
    ['shield', 'Specialist Disability Accommodation (SDA)', 'Purpose-designed homes for people with very high support needs.'],
    ['moon', 'Respite Care (Short-Term Accommodation)', 'A break for carers, with quality care and dignity continuing.'],
  ],
  'Daily support': [
    ['heart', 'Personal Activities', 'Help with showering, dressing and getting ready.'],
    ['shield', 'High Intensity Daily Activities', 'Trained support for more complex needs.'],
    ['heart', 'Community Nursing Care', 'Nursing support in your own home.'],
  ],
  'Community and connection': [
    ['people', 'Participation in the Community', 'Events, hobbies, friends and local attractions.'],
    ['bus', 'Assistance with Travel and Transport', 'Appointments, work, study and outings.'],
  ],
  'Skills, work and transitions': [
    ['leaf', 'Development of Life Skills', 'Practise everyday skills at your pace.'],
    ['work', 'Finding and Keeping a Job', 'Support to prepare for and stay in work.'],
    ['star', 'Life Stage Transitions', 'Planning help through big changes.'],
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
