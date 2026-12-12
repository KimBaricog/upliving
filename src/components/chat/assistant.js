// Rule-based assistant for the website chat. No AI, no network: it matches what people type
// against intents and service keywords, and only says things that are on the website already.
import { serviceAreas } from '../../data/services'
import { faqs } from '../../data/faqs'

export const TOPICS = {
  'Living at home': ['Daily Tasks / Shared Living', 'Household Tasks', 'Supported Independent Living (SIL)', 'Accommodation / Tenancy'],
  'Getting out and about': ['Participation in the Community', 'Assistance with Travel and Transport'],
  'Skills and work': ['Development of Life Skills', 'Finding and Keeping a Job', 'Life Stage Transitions'],
  'A break for carers': ['Respite Care (Short-Term Accommodation)'],
  'Personal care': ['Personal Activities', 'High Intensity Daily Activities', 'Community Nursing Care'],
}

const MAIN_MENU = ['Living at home', 'Getting out and about', 'Skills and work', 'A break for carers', 'Personal care', 'How do I get started?']

// Everyday words people use for each service.
const SERVICE_WORDS = {
  'Accommodation / Tenancy': ['house', 'housing', 'rent', 'rental', 'tenan', 'lease', 'accommodation', 'place to live', 'somewhere to live', 'landlord', 'move house', 'moving house'],
  'Daily Tasks / Shared Living': ['daily task', 'routine', 'meal', 'cook', 'shared living', 'share house', 'everyday task'],
  'Household Tasks': ['clean', 'laundry', 'washing', 'housework', 'chores', 'linen', 'ironing', 'tidy', 'vacuum'],
  'Supported Independent Living (SIL)': ['sil', 'supported independent', 'live independently', 'independent living', 'group home', 'live on my own'],
  'Specialist Disability Accommodation (SDA)': ['sda', 'specialist disability accommodation', 'accessible home', 'wheelchair accessible', 'modified home', 'high support needs'],
  'Respite Care (Short-Term Accommodation)': ['respite', 'a break', 'need a break', 'carer', 'short term', 'short stay', 'sta', 'holiday', 'rest for', 'burnt out', 'burned out', 'exhausted'],
  'Personal Activities': ['shower', 'bath', 'dress', 'personal care', 'hygiene', 'toilet', 'grooming', 'getting ready', 'wash myself', 'morning routine'],
  'High Intensity Daily Activities': ['high intensity', 'complex', 'peg', 'catheter', 'epilep', 'seizure', 'ventilat', 'tracheost', 'bowel care', 'dysphagia'],
  'Community Nursing Care': ['nurse', 'nursing', 'wound', 'medication', 'medicine', 'injection'],
  'Participation in the Community': ['community', 'social', 'friend', 'hobb', 'outing', 'event', 'activit', 'lonely', 'loneliness', 'group', 'sport', 'gym', 'club', 'go out', 'get out', 'isolated'],
  'Assistance with Travel and Transport': ['transport', 'travel', 'drive', 'driving', 'appointment', 'bus', 'train', 'tram', 'car', 'lift', 'taxi', 'get around', 'doctor'],
  'Development of Life Skills': ['life skill', 'budget', 'money', 'learn', 'independence', 'confidence', 'shopping', 'skills'],
  'Finding and Keeping a Job': ['job', 'work', 'employ', 'career', 'resume', 'interview', 'volunteer'],
  'Life Stage Transitions': ['transition', 'leaving school', 'finish school', 'moving out', 'big change', 'hospital discharge', 'retire', 'turning 18'],
}

const SERVICE_INFO = Object.fromEntries(Object.values(serviceAreas).flat().map(([, title, text]) => [title, text]))
export const serviceText = (title) => SERVICE_INFO[title] || ''
export const areaOf = (title) => Object.keys(serviceAreas).find((area) => serviceAreas[area].some(([, t]) => t === title))

const faq = (start) => faqs.find(([q]) => q.startsWith(start))?.[1]

const norm = (s) => ` ${s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9+ ]/g, ' ').replace(/\s+/g, ' ').trim()} `
// Matches a word or word-start ("clean" matches "cleaning"), not text inside other words.
// Short keywords (3 letters or fewer) must be the whole word or its plural, so "car" doesn't match "carer".
const hit = (text, w) => (w.trim().length <= 3 ? text.includes(` ${w.trim()} `) || text.includes(` ${w.trim()}s `) : text.includes(` ${w}`))
const has = (text, words) => words.some((w) => hit(text, w))

function matchServices(text) {
  return Object.entries(SERVICE_WORDS)
    .map(([title, words]) => [title, words.filter((w) => hit(text, w)).length])
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([title]) => title)
}

const callbackActions = [{ label: 'Request a callback', type: 'callback' }]
const bookAndCall = [{ label: 'Book online', type: 'book' }, ...callbackActions]

// Each intent: [test(text), reply(text) -> response]. Order matters: first match wins.
const intents = [
  // Safety first.
  [(t) => has(t, ['emergency', 'suicid', 'kill myself', 'end my life', 'hurt myself', 'self harm', 'in danger', 'unsafe', 'being abused', 'abuse', 'ambulance', 'overdose']),
    () => ({
      text: 'If you or someone else is in immediate danger, please call **000** now.\n\nFor 24/7 crisis support, call **Lifeline on 13 11 14**.\n\nTo report abuse or neglect of an NDIS participant, contact the **NDIS Quality and Safeguards Commission on 1800 035 544**.',
      urgent: true,
    })],

  [(t, raw) => /\b43\d{7}\b/.test(raw.replace(/\s/g, '')) || has(t, ['my ndis number is', 'ndis number']),
    () => ({ text: 'Please don’t share your NDIS number or health details in chat. We’ll ask for anything we need securely when we call you.', quick: ['How do I get started?'], actions: callbackActions })],

  [(t) => /^ ?(hi|hello|hey|hiya|good (morning|afternoon|evening)|gday|g day)( there)?[ !.]*$/.test(t.trim()),
    () => ({ text: 'Hi there! I can help you find the right support, answer questions about the NDIS, or arrange a call with our team. What do you need help with?', quick: MAIN_MENU })],

  [(t) => has(t, ['thank', 'thanks', 'cheers', 'ta ', 'bye', 'goodbye', 'thats all', 'that is all']),
    () => ({ text: 'You’re welcome! If you think of anything else, I’m here. Take care.', quick: ['Request a callback'] })],

  [(t) => has(t, ['callback', 'call back', 'call me', 'phone me', 'ring me', 'talk to', 'speak to', 'speak with', 'real person', 'human', 'someone from', 'staff member']),
    () => ({ text: 'Of course. Leave your name and number and a member of our team will call you within one business day.', form: 'callback' })],

  [(t) => has(t, ['book', 'booking', 'appointment', 'schedule', 'sign up', 'enrol', 'register']),
    () => ({ text: 'You can send a booking request online in about two minutes – choose a service, a date and a time that suits you. Or we can call you to talk it through first.', actions: bookAndCall })],

  [(t) => has(t, ['get started', 'how do i start', 'how to start', 'start services', 'next step', 'process', 'how does it work', 'how do you work', 'join']),
    () => ({ text: 'Getting started is simple:\n\n1. **Check eligibility** – start at ndis.gov.au.\n2. **Share your goals** – we work with you and your support coordinator.\n3. **Meet your team** – we match support workers to you.\n\nYou can book online or ask us to call you.', actions: bookAndCall })],

  [(t) => has(t, ['cost', 'price', 'pay', 'payment', 'fee', 'free', 'charge', 'expensive', 'afford', 'how much', 'funding', 'funded', 'plan managed', 'self managed', 'ndia managed']),
    () => ({ text: 'Supports are usually paid for from your NDIS plan. Talking to us is free and there’s no commitment – when we call, we’ll explain exactly how charges work with your plan, whether it’s NDIA-managed, plan-managed or self-managed.', actions: callbackActions })],

  [(t) => has(t, ['eligib', 'qualify', 'am i able', 'can i get the ndis', 'can i get ndis', 'who can get']),
    () => ({ text: faq('Who is eligible'), links: [['Check at ndis.gov.au', 'https://www.ndis.gov.au/applying-access-ndis']], quick: ['How do I get started?', 'What is the NDIS?'] })],

  [(t) => has(t, ['what is ndis', 'what is the ndis', 'whats the ndis', 'whats ndis', 'explain ndis', 'explain the ndis', 'ndis work', 'about ndis', 'about the ndis']) || t.trim() === 'ndis',
    () => ({ text: faq('What is the NDIS'), links: [['Visit ndis.gov.au', 'https://www.ndis.gov.au']], quick: ['Am I eligible?', 'How do I get started?'] })],

  [(t) => has(t, ['area', 'suburb', 'where are you', 'location', 'located', 'melbourne', 'near me', 'do you come to', 'do you cover', 'do you service', 'travel to']),
    () => ({ text: 'We support people across **Melbourne and surrounding suburbs**. Let us know your suburb when you book or request a callback, and we’ll confirm we can help.', actions: bookAndCall })],

  [(t) => has(t, ['email', 'contact', 'phone number', 'your number', 'hours', 'open', 'address']),
    () => ({ text: 'You can email us at **care@uplivingccs.com.au**, send a booking request online, or ask us to call you.', links: [['Email care@uplivingccs.com.au', 'mailto:care@uplivingccs.com.au']], actions: bookAndCall })],

  [(t) => has(t, ['match', 'support worker', 'choose my worker', 'same worker', 'who will support', 'gender', 'language', 'speak ']),
    () => ({ text: 'We match support workers to you, based on your needs, goals and what matters to you. Our team can talk through your preferences when we call.', actions: callbackActions })],

  [(t) => has(t, ['safe', 'safety', 'police check', 'screening', 'qualified', 'trained', 'complain', 'feedback', 'unhappy']),
    () => ({ text: 'Your safety and wellbeing matter to us. Our team can explain how we keep clients safe, and how to give feedback or make a complaint, when we call.', actions: callbackActions })],

  [(t) => has(t, ['help with my plan', 'my ndis plan', 'plan review', 'support coordinat', 'use my plan', 'my plan']),
    () => ({ text: 'We work with you and your support coordinator to build supports around your goals. Let’s talk it through – we’ll call you.', actions: bookAndCall })],
]

export function greeting() {
  return { from: 'bot', text: 'Hi! I’m the Upliving assistant. What do you need help with?', quick: MAIN_MENU }
}

export function respond(input) {
  const text = norm(input)

  // A topic button, or the user typed a topic name.
  const topic = Object.keys(TOPICS).find((name) => norm(name) === text)
  if (topic) {
    return { text: `Here are services that could suit you for **${topic.toLowerCase()}**. Tap one to book or read more.`, services: TOPICS[topic], quick: ['Request a callback', 'Something else'], topic }
  }
  if (text.trim() === 'something else') return { text: 'No problem. Type your question in your own words, or choose an option.', quick: MAIN_MENU }

  for (const [test, reply] of intents) {
    if (test(text, input)) return reply(text)
  }

  const services = matchServices(text)
  if (services.length) {
    return {
      text: services.length === 1 ? 'This service sounds like a good fit:' : 'These services could help:',
      services,
      quick: ['Request a callback', 'Something else'],
      topic: services[0],
    }
  }

  return {
    text: 'Sorry, I’m not sure I understood. I can help with our services, the NDIS, costs and areas we cover – or a team member can call you.',
    quick: MAIN_MENU,
    actions: callbackActions,
  }
}
