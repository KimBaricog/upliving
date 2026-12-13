// Rule-based assistant for the website chat. No AI and no network calls.
//
// How it understands a message:
//   1. Clean up: lower-case, expand contractions and texting shorthand ("u" → "you", "appt" → "appointment").
//   2. Fix typos: words close to a known keyword are corrected ("showr" → "shower", "ndsi" → "ndis").
//   3. Stem: "cleaning", "cleaned", "cleans" all become "clean", so word forms don't matter.
//   4. Ignore negated words: in "I don't need cleaning" the word "cleaning" doesn't count.
//   5. Score every topic and service by the keywords found (phrases count more than single words)
//      and answer with the best match – plus matching services, and a second topic if clearly asked.
//   6. Remember context: "yes", "book it", "tell me more" and "how much is that?" refer to the last reply.
//
// It only says things that are already on the website. To teach it new words, add them to the
// `words` lists below (any word form works; multi-word phrases are fine).
import { serviceAreas } from '../../data/services'
import { faqs } from '../../data/faqs'
import { PHONE, PHONE_LINK, EMAIL, EMAIL_LINK } from '../../data/contact'

export const TOPICS = {
  'Living at home': ['Assistance with Daily Tasks / Shared Living', 'Assistance with Household Tasks', 'Assistance with Daily Life Tasks in a Group or Shared Living Arrangement (SIL)', 'Accommodation / Tenancy'],
  'Getting out and about': ['Participation in the Community', 'Innovative Community Participation', 'Group and Centre-Based Activities', 'Assistance with Travel and Transport'],
  'Skills and work': ['Development of Life Skills', 'Assistance to Access and Maintain Employment', 'Assistance with Life Stage Transition'],
  'A break for carers': ['Respite Care (Short-Term Accommodation)'],
  'Personal care': ['Assistance with Daily Personal Activities', 'Assistance with Household Tasks'],
}

const MAIN_MENU = ['Living at home', 'Getting out and about', 'Skills and work', 'A break for carers', 'Personal care', 'How do I get started?']

// ---------------------------------------------------------------------------
// Vocabulary
// ---------------------------------------------------------------------------

// Everyday words people use for each service. A trailing * matches any ending ("epilep*" → epilepsy, epileptic).
const SERVICE_WORDS = {
  'Accommodation / Tenancy': ['house', 'housing', 'home to live', 'rent', 'rental', 'tenan*', 'lease', 'accommodation', 'place to live', 'somewhere to live', 'landlord', 'move house', 'new home', 'find a home', 'homeless', 'evict*', 'real estate', 'apartment', 'unit', 'flat'],
  'Assistance with Daily Tasks / Shared Living': ['daily task', 'routine', 'meal', 'cook', 'food', 'dinner', 'lunch', 'breakfast', 'meal prep', 'shared living', 'share house', 'housemate', 'everyday task', 'daily living'],
  'Assistance with Household Tasks': ['clean', 'cleaner', 'laundry', 'washing', 'housework', 'chore', 'linen', 'ironing', 'tidy', 'vacuum', 'mop', 'dishes', 'messy', 'gardening', 'garden', 'lawn', 'yard', 'bins', 'domestic'],
  'Assistance with Daily Life Tasks in a Group or Shared Living Arrangement (SIL)': ['sil', 'supported independent', 'live independently', 'independent living', 'group home', 'live on my own', 'live alone', 'own place', '24 7 support', 'overnight support', 'live in support', 'move out of home'],
  'Specialist Disability Accommodation (SDA)': ['sda', 'specialist disability accommodation', 'accessible home', 'accessible housing', 'wheelchair accessible', 'modified home', 'high support need', 'disability housing', 'ramp', 'hoist'],
  'Respite Care (Short-Term Accommodation)': ['respite', 'a break', 'need a break', 'short term accommodation', 'short stay', 'sta', 'holiday', 'rest', 'burnt out', 'burned out', 'exhausted', 'tired', 'time off', 'weekend away', 'overwhelm*', 'carer stress'],
  'Assistance with Daily Personal Activities': ['shower', 'bath', 'bathing', 'dress', 'personal care', 'hygiene', 'toilet', 'toileting', 'grooming', 'getting ready', 'wash myself', 'morning routine', 'brush teeth', 'hair', 'shave', 'get out of bed', 'get dressed'],
  'Participation in the Community': ['community', 'social', 'socialise', 'friend', 'hobby', 'hobbies', 'outing', 'event', 'activit*', 'lonely', 'loneliness', 'group', 'sport', 'gym', 'swim*', 'club', 'go out', 'get out', 'isolated', 'fun', 'movies', 'cafe', 'park', 'beach', 'church', 'library', 'art class', 'music', 'meet people', 'make friends', 'bored'],
  'Innovative Community Participation': ['innovative', 'volunteer*', 'community project', 'community initiative', 'give back', 'contribute', 'belong*', 'inclusion', 'communication skill', 'try something new', 'creative'],
  'Group and Centre-Based Activities': ['group activit*', 'centre based', 'center based', 'day program', 'day centre', 'day center', 'craft', 'arts and craft', 'games', 'workshop', 'social group', 'group class', 'meet others'],
  'Assistance with Travel and Transport': ['transport', 'travel', 'drive', 'driver', 'appointment', 'bus', 'train', 'tram', 'car', 'lift', 'ride', 'taxi', 'uber', 'get around', 'doctor', 'gp', 'hospital', 'physio', 'specialist appointment', 'pick me up', 'drop off', 'public transport', 'myki'],
  'Development of Life Skills': ['life skill', 'budget', 'money', 'manage money', 'bills', 'learn', 'independence', 'independent', 'confidence', 'shopping', 'grocery', 'groceries', 'skill', 'cooking skill', 'social skill', 'catch public transport', 'self care', 'organis*', 'routine building'],
  'Assistance to Access and Maintain Employment': ['job', 'work', 'employ*', 'career', 'resume', 'cv', 'interview', 'volunteer*', 'workplace', 'get a job', 'find work', 'keep my job', 'tafe', 'study', 'course', 'apprentice*', 'traineeship'],
  'Assistance with Life Stage Transition': ['transition', 'leaving school', 'finish school', 'finishing school', 'moving out', 'big change', 'hospital discharge', 'retire*', 'turning 18', 'adulthood', 'leaving home', 'new stage', 'change in life'],
}

// Texting shorthand and common contractions → plain words.
const SHORTHAND = {
  u: 'you', ur: 'your', r: 'are', ya: 'you', pls: 'please', plz: 'please', thx: 'thanks', ty: 'thanks', tnx: 'thanks',
  wat: 'what', wot: 'what', abt: 'about', appt: 'appointment', appts: 'appointments', govt: 'government', info: 'information',
  im: 'i am', ive: 'i have', dont: 'do not', doesnt: 'does not', didnt: 'did not', cant: 'can not',
  cannot: 'can not', wont: 'will not', isnt: 'is not', arent: 'are not', whats: 'what is', hows: 'how is', wheres: 'where is',
  whos: 'who is', thats: 'that is', theres: 'there is', youre: 'you are', its: 'it is', lets: 'let us',
  mum: 'mum', mom: 'mum', mam: 'mum', bro: 'brother', sis: 'sister', yr: 'year', yrs: 'years', yo: 'years old',
  ok: 'okay', k: 'okay', yep: 'yes', yup: 'yes', yeah: 'yes', nah: 'no', nope: 'no',
  ndsi: 'ndis', nids: 'ndis', nidis: 'ndis', ndiss: 'ndis', nds: 'ndis', ndi: 'ndis',
  bday: 'birthday', tmrw: 'tomorrow', tmr: 'tomorrow', asap: 'soon', '24 7': '24 7', 'h24': '24 7',
}

const STOP = new Set(('a an the i me my we our you your to of for and or is are am be been it this that these those with on in at ' +
  'do does did can could would should will shall may might please just about really very so some any there their they them ' +
  'he she his her him what how when where who which why if then than too also get got have has had want wanted need needed like ' +
  'help know tell show find looking look see let us one thing things anything something someone somebody hi hello hey yes no okay ' +
  'not but from by as up out all more most other into over only own same such here now new good well much many lot lots kind sort').split(' '))

const NEGATIONS = new Set(['not', 'no', 'never', 'without', 'except', 'nor'])

// Melbourne suburbs and nearby regions, so "I live in Box Hill" is understood.
const PLACES = ('melbourne cbd docklands southbank carlton fitzroy collingwood richmond brunswick coburg preston reservoir thornbury northcote ' +
  'heidelberg ivanhoe bundoora epping lalor thomastown mill park south morang mernda doreen craigieburn broadmeadows glenroy ' +
  'pascoe vale essendon moonee ponds footscray yarraville sunshine st albans deer park caroline springs melton werribee hoppers crossing ' +
  'point cook tarneit truganina williamstown altona laverton keilor tullamarine sydenham taylors lakes sunbury ' +
  'st kilda prahran south yarra toorak hawthorn kew camberwell balwyn box hill doncaster templestowe ringwood croydon lilydale ' +
  'mitcham nunawading blackburn burwood glen waverley mount waverley wantirna knoxfield ferntree gully boronia bayswater belgrave ' +
  'clayton oakleigh springvale noble park dandenong keysborough cheltenham mentone mordialloc moorabbin bentleigh brighton caulfield ' +
  'elsternwick sandringham chadstone malvern carnegie murrumbeena frankston seaford carrum downs mornington rosebud hastings ' +
  'cranbourne narre warren berwick pakenham clyde hampton park endeavour hills rowville lysterfield ' +
  'geelong ballarat bendigo mornington peninsula yarra valley dandenong ranges gippsland').split(' ')
const MULTI_PLACES = ['box hill', 'glen waverley', 'mount waverley', 'ferntree gully', 'noble park', 'carrum downs', 'narre warren',
  'hampton park', 'endeavour hills', 'hoppers crossing', 'point cook', 'deer park', 'caroline springs', 'st albans', 'st kilda',
  'south yarra', 'moonee ponds', 'pascoe vale', 'mill park', 'south morang', 'taylors lakes', 'mornington peninsula', 'yarra valley',
  'dandenong ranges', 'melbourne cbd']
const SINGLE_PLACES = PLACES.filter((p) => !MULTI_PLACES.some((m) => m.split(' ').includes(p)))

const FAMILY = ['mum', 'mother', 'dad', 'father', 'parent', 'son', 'daughter', 'child', 'kid', 'brother', 'sister', 'husband', 'wife',
  'partner', 'grandma', 'grandmother', 'grandpa', 'grandfather', 'nan', 'nanna', 'pop', 'aunt', 'uncle', 'cousin', 'friend',
  'client', 'participant', 'nephew', 'niece', 'family member', 'loved one']

// ---------------------------------------------------------------------------
// Text processing
// ---------------------------------------------------------------------------

function stem(word) {
  let w = word
  if (w.length <= 3) return w
  if (w.endsWith('ies') && w.length > 4) w = w.slice(0, -3) + 'y'
  else if (w.endsWith('ied') && w.length > 4) w = w.slice(0, -3) + 'y'
  else if (w.endsWith('ing') && w.length > 5) w = w.slice(0, -3)
  else if (w.endsWith('ed') && w.length > 4) w = w.slice(0, -2)
  else if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is') && w.length > 3) w = w.slice(0, -1)
  if (/([b-df-hj-np-tv-z])\1$/.test(w) && !/(ll|ss|ff|zz)$/.test(w)) w = w.slice(0, -1) // shopping → shop
  if (w.endsWith('e') && w.length > 4) w = w.slice(0, -1) // drive/driving → driv
  return w
}

const clean = (s) => s.toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()

// Optimal string alignment distance (Levenshtein + swapped letters).
function distance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
      rowMin = Math.min(rowMin, d[i][j])
    }
    if (rowMin > max) return max + 1
  }
  return d[a.length][b.length]
}

// A keyword compiled for matching: its stemmed tokens, a prefix flag and a weight.
function compile(raw, weight) {
  const prefix = raw.endsWith('*')
  const words = clean(raw.replace('*', '')).split(' ')
  return { raw, prefix, stems: words.map((w, i) => (prefix && i === words.length - 1 ? w : stem(w))), weight: weight ?? Math.min(words.length, 3) }
}

// ---------------------------------------------------------------------------
// Topics (intents)
// ---------------------------------------------------------------------------

const SERVICE_INFO = Object.fromEntries(Object.values(serviceAreas).flat().map(([, title, text]) => [title, text]))
export const serviceText = (title) => SERVICE_INFO[title] || ''
export const areaOf = (title) => Object.keys(serviceAreas).find((area) => serviceAreas[area].some(([, t]) => t === title))

const faq = (start) => faqs.find(([q]) => q.startsWith(start))?.[1]
const callbackAction = { label: 'Request a callback', type: 'callback' }
const bookAction = (service) => ({ label: service ? `Book ${shortName(service)}` : 'Book online', type: 'book', value: service || '' })
const shortName = (title) => title.replace(/ \(.*\)$/, '').replace(/ \/.*$/, '')

// Each topic: id, label (used for quick replies and "did you mean"), words (any form), reply(ctx, info).
// `exclusive` topics are answered on their own, without extra service cards.
const INTENTS = [
  {
    id: 'emergency', priority: true, exclusive: true,
    words: ['emergency', 'suicid*', 'kill myself', 'end my life', 'want to die', 'hurt myself', 'self harm', 'in danger', 'unsafe', 'not safe', 'abuse', 'abused', 'assault*', 'neglect*', 'ambulance', 'overdose', 'violence', 'hit me', 'hurting me', 'scared for my life'],
    reply: () => ({
      text: 'If you or someone else is in immediate danger, please call **000** now.\n\nFor 24/7 crisis support, call **Lifeline on 13 11 14**.\n\nTo report abuse or neglect of an NDIS participant, contact the **NDIS Quality and Safeguards Commission on 1800 035 544**.',
      urgent: true,
    }),
  },
  {
    id: 'greeting', label: 'Hello', exclusive: true,
    words: [],
    reply: () => ({ text: 'Hi there! I can help you find the right support, answer questions about the NDIS, or arrange a call with our team. What do you need help with?', quick: MAIN_MENU }),
  },
  {
    id: 'smalltalk', exclusive: true, weight: 0.5,
    words: ['how are you', 'how is it going', 'how you going', 'how ya going'],
    reply: () => ({ text: 'I’m doing well, thanks for asking! How can I help you today?', quick: MAIN_MENU }),
  },
  {
    id: 'bot', exclusive: true,
    words: ['are you a bot', 'are you a robot', 'are you real', 'are you human', 'are you a person', 'who are you', 'what are you', 'is this a bot', 'automated', 'chatbot', 'ai'],
    reply: () => ({ text: 'I’m Upliving’s automated assistant. I can answer common questions and point you to the right service. For anything personal, a real member of our team is happy to call you.', actions: [callbackAction], offer: 'callback' }),
  },
  {
    id: 'thanks', exclusive: true, weight: 0.5,
    words: ['thank', 'thanks', 'cheers', 'appreciate', 'bye', 'goodbye', 'see you', 'that is all', 'thats all', 'all good', 'no more question', 'that helps', 'helpful', 'great', 'awesome', 'perfect'],
    reply: () => ({ text: 'You’re welcome! If you think of anything else, I’m here. Take care.', quick: ['Something else'] }),
  },
  {
    id: 'hiring', label: 'Do you have jobs at Upliving?', exclusive: true,
    words: ['work for you', 'work for upliving', 'work with you', 'work at upliving', 'job at upliving', 'jobs at upliving', 'hiring', 'are you hiring', 'vacanc*', 'join your team', 'become a support worker', 'apply to work', 'careers at', 'position available', 'recruit*'],
    reply: () => ({ text: 'Thanks for your interest in joining Upliving! Please email your resume and a short note about yourself to **care@uplivingccs.com.au**.', links: [['Email care@uplivingccs.com.au', 'mailto:care@uplivingccs.com.au']] }),
  },
  {
    id: 'callback', label: 'Request a callback', exclusive: true,
    words: ['callback', 'call back', 'call me', 'phone me', 'ring me', 'give me a call', 'talk to someone', 'talk to a person', 'speak to someone', 'speak with someone', 'speak to a person', 'real person', 'human', 'someone from your team', 'staff member', 'call you', 'can someone call', 'contact me'],
    reply: () => ({ text: 'Of course. Leave your name and number and a member of our team will call you within one business day.', form: 'callback' }),
  },
  {
    id: 'book', label: 'How do I book?',
    words: ['book', 'booking', 'appointment', 'schedule', 'sign up', 'enrol*', 'register', 'start service', 'arrange support', 'set up support', 'organise support', 'when can you start', 'availab*', 'start next week', 'start soon'],
    reply: (ctx) => ({
      text: ctx.service
        ? `You can book **${shortName(ctx.service)}** online in about two minutes – I’ll fill in the service for you. Or we can call you to talk it through first.`
        : 'You can send a booking request online in about two minutes – choose a service, a date and a time that suits you. Or we can call you to talk it through first.',
      actions: [bookAction(ctx.service), callbackAction],
      offer: 'book',
    }),
  },
  {
    id: 'start', label: 'How do I get started?',
    words: ['get started', 'how do i start', 'how to start', 'where do i start', 'where to begin', 'first step', 'next step', 'process', 'how does it work', 'how do you work', 'join', 'become a client', 'new client', 'onboard*', 'what do i need to do'],
    reply: () => ({ text: 'Getting started is simple:\n\n1. **Check eligibility** – start at ndis.gov.au.\n2. **Share your goals** – we work with you and your support coordinator.\n3. **Meet your team** – we match support workers to you.\n\nYou can book online or ask us to call you.', actions: [bookAction(), callbackAction], offer: 'book' }),
  },
  {
    id: 'cost', label: 'How much does it cost?',
    words: ['cost', 'price', 'pricing', 'pay', 'payment', 'fee', 'free', 'charge', 'expensive', 'cheap', 'afford', 'how much', 'bill', 'invoice', 'rate', 'hourly rate', 'quote', 'funding', 'funded', 'fund', 'budget for', 'out of pocket', 'gap fee', 'plan managed', 'self managed', 'ndia managed', 'agency managed'],
    reply: (ctx) => ({
      text: `${ctx.service ? `For **${shortName(ctx.service)}**, supports` : 'Supports'} are usually paid for from your NDIS plan. Talking to us is free and there’s no commitment – when we call, we’ll explain exactly how charges work with your plan, whether it’s NDIA-managed, plan-managed or self-managed.`,
      actions: [callbackAction], offer: 'callback',
    }),
  },
  {
    id: 'aged', label: 'I’m over 65 – can you help?', exclusive: true,
    words: ['aged care', 'over 65', 'older than 65', 'elderly', 'senior', 'pension*', 'retire*', 'my aged care', 'old age', 'nursing home'],
    reply: () => ({ text: 'The NDIS is for people who apply **before they turn 65**. If you’re already an NDIS participant, you can keep your NDIS supports after 65.\n\nIf you’re 65 or older and not on the NDIS, **My Aged Care (1800 200 422)** can help you find aged care services.', links: [['Visit myagedcare.gov.au', 'https://www.myagedcare.gov.au']], actions: [callbackAction], offer: 'callback' }),
  },
  {
    id: 'eligible', label: 'Am I eligible for the NDIS?',
    words: ['eligib*', 'qualify', 'am i able to get', 'can i get the ndis', 'can i get ndis', 'who can get', 'can i apply', 'how to apply', 'apply for ndis', 'apply for the ndis', 'access request', 'get on the ndis', 'not on the ndis', 'no ndis plan', 'dont have ndis'],
    reply: () => ({ text: faq('Who is eligible'), links: [['Check at ndis.gov.au', 'https://www.ndis.gov.au/applying-access-ndis']], quick: ['How do I get started?', 'What is the NDIS?'] }),
  },
  {
    id: 'ndis', label: 'What is the NDIS?',
    words: ['what is ndis', 'what is the ndis', 'explain ndis', 'explain the ndis', 'ndis work', 'about ndis', 'about the ndis', 'national disability insurance', 'disability insurance scheme', 'what does ndis'],
    reply: () => ({ text: faq('What is the NDIS'), links: [['Visit ndis.gov.au', 'https://www.ndis.gov.au']], quick: ['Am I eligible for the NDIS?', 'How do I get started?'] }),
  },
  {
    id: 'registered', label: 'Are you NDIS registered?',
    words: ['registered provider', 'ndis registered', 'are you registered', 'registration', 'accredit*', 'certified', 'licensed', 'audit'],
    reply: () => ({ text: 'Our team can confirm our NDIS registration details and how we work with NDIA-managed, plan-managed and self-managed plans. We’ll call you to go through it.', actions: [callbackAction], offer: 'callback' }),
  },
  {
    id: 'area', label: 'What areas do you cover?',
    words: ['area', 'suburb', 'where are you', 'location', 'located', 'melbourne', 'victoria', 'vic', 'near me', 'nearby', 'do you come to', 'do you cover', 'do you service', 'travel to', 'come to my house', 'come to my home', 'home visit', 'in my area', 'region', 'regional', 'rural', 'outer suburb'],
    reply: (ctx, info) => ({
      text: info.place
        ? `We support people across **Melbourne and surrounding suburbs**. Mention **${info.place}** when you book or request a callback and we’ll confirm we can help there.`
        : 'We support people across **Melbourne and surrounding suburbs**. Let us know your suburb when you book or request a callback, and we’ll confirm we can help.',
      actions: [bookAction(ctx.service), callbackAction], offer: 'book',
    }),
  },
  {
    id: 'contact', label: 'How can I contact you?',
    words: ['email', 'contact', 'phone number', 'your number', 'contact number', 'call you', 'ring you', 'telephone', 'hours', 'opening hours', 'open', 'address', 'office', 'reach you', 'get in touch', 'message you'],
    reply: () => ({ text: `You can call us on **${PHONE}**, email **${EMAIL}**, send a booking request online, or ask us to call you.`, links: [[`Call ${PHONE}`, PHONE_LINK], [`Email ${EMAIL}`, EMAIL_LINK]], actions: [bookAction(), callbackAction], offer: 'callback' }),
  },
  {
    id: 'match', label: 'How do you match support workers?',
    words: ['match', 'support worker', 'worker', 'choose my worker', 'choose a worker', 'pick my worker', 'same worker', 'who will support', 'who will help', 'female worker', 'male worker', 'gender', 'language', 'speaks', 'culture', 'cultural', 'interpreter', 'change worker', 'consisten*', 'personality', 'get along'],
    reply: () => ({ text: 'We match support workers to you, based on your needs, goals and what matters to you – including preferences like gender, language or interests. Our team can talk through your preferences when we call.', actions: [callbackAction], offer: 'callback' }),
  },
  {
    id: 'safety', label: 'How do you keep clients safe?',
    words: ['safe', 'safety', 'police check', 'background check', 'screening', 'worker screening', 'qualified', 'trained', 'training', 'trust', 'complain*', 'feedback', 'unhappy', 'not happy', 'problem with', 'issue with', 'incident', 'privacy', 'confidential'],
    reply: () => ({ text: 'Your safety and wellbeing matter to us. Our team can explain how we keep clients safe, how we protect your privacy, and how to give feedback or make a complaint, when we call.', actions: [callbackAction], offer: 'callback' }),
  },
  {
    id: 'plan', label: 'Can you help with my NDIS plan?',
    words: ['help with my plan', 'my ndis plan', 'plan review', 'support coordinat*', 'coordinator', 'use my plan', 'my plan', 'plan goals', 'goals', 'reassessment', 'new plan', 'plan manager', 'lac', 'local area coordinat*'],
    reply: () => ({ text: 'We work with you and your support coordinator to build supports around your goals. Let’s talk it through – we’ll call you.', actions: [bookAction(), callbackAction], offer: 'callback' }),
  },
  {
    id: 'children', label: 'Do you support children?',
    words: ['child', 'children', 'kid', 'kids', 'toddler', 'baby', 'teen', 'teenager', 'school age', 'early childhood', 'under 7', 'under 9', 'autism', 'autistic', 'adhd', 'developmental delay'],
    reply: () => ({ text: 'We’d love to hear about your family member’s needs. Tell us their age and what support you’re looking for, and our team will let you know how we can help.', actions: [callbackAction, bookAction()], offer: 'callback' }),
  },
  {
    id: 'more', label: 'Tell me more',
    words: ['tell me more', 'more info', 'more information', 'more detail', 'details', 'learn more', 'what is that', 'what does that mean', 'explain', 'what is involved', 'what do you do', 'what does it include', 'what is included'],
    reply: (ctx) => (ctx.service
      ? { text: `**${ctx.service}**\n${serviceText(ctx.service)}\n\nOur team can tailor it to your goals. Would you like to book, or have us call you?`, services: [ctx.service], actions: [bookAction(ctx.service), callbackAction], offer: 'book' }
      : { text: 'We offer 14 supports across home and living, daily support, community and connection, and skills and work. Which area interests you?', quick: MAIN_MENU }),
  },
]

const COMPILED_INTENTS = INTENTS.map((intent) => ({
  ...intent,
  keys: intent.words.map((w) => { const k = compile(w); return intent.weight ? { ...k, weight: k.weight * intent.weight } : k }),
}))
const COMPILED_SERVICES = Object.entries(SERVICE_WORDS).map(([title, words]) => ({
  title,
  keys: [...words.map((w) => compile(w)), compile(shortName(title), 3)], // typing the service name is a strong match
}))
const PLACE_KEYS = [...MULTI_PLACES, ...SINGLE_PLACES].map((p) => ({ name: p.replace(/\b\w/g, (c) => c.toUpperCase()), stems: clean(p).split(' ').map(stem) }))
const FAMILY_KEYS = FAMILY.map((w) => compile(w))

// Words the typo-fixer may correct towards (whole keyword words, 5+ letters so short words aren't "corrected" wrongly).
const VOCAB = [...new Set([...INTENTS.flatMap((i) => i.words), ...Object.values(SERVICE_WORDS).flat(), ...Object.keys(SERVICE_INFO), ...PLACES, 'ndis', 'support', 'service', 'services', 'eligible', 'accommodation', 'independent']
  .flatMap((w) => clean(w.replace('*', '')).split(' '))
  .filter((w) => w.length >= 5 && !STOP.has(w)))]
const KNOWN = new Set([...VOCAB, ...STOP])
// Stems of every keyword word, so other forms of a known word ("cleaning" for "clean") are never "corrected".
const KNOWN_STEMS = new Set([...INTENTS.flatMap((i) => i.words), ...Object.values(SERVICE_WORDS).flat(), ...Object.keys(SERVICE_INFO)]
  .flatMap((w) => clean(w.replace('*', '')).split(' ')).map(stem))

function correct(word) {
  if (word.length < 5 || KNOWN.has(word) || KNOWN_STEMS.has(stem(word)) || /\d/.test(word)) return word
  const max = word.length >= 8 ? 2 : 1
  let best = word
  let bestDist = max + 1
  for (const v of VOCAB) {
    const d = distance(word, v, max)
    if (d < bestDist) {
      best = v
      bestDist = d
    }
  }
  return best
}

// Turn a message into stemmed tokens, with negated words removed.
function analyse(input) {
  const words = clean(input).split(' ').filter(Boolean)
    .flatMap((w) => (SHORTHAND[w] ?? w).split(' '))
    .map(correct)
  // Drop the meaningful word right after a negation ("I don't need cleaning" → no "cleaning").
  const kept = []
  let negated = 0
  for (const w of words) {
    if (NEGATIONS.has(w)) {
      negated = 1
      kept.push(w)
      continue
    }
    if (['but', 'instead', 'rather', 'just'].includes(w)) negated = 0
    if (negated > 0 && !STOP.has(w)) {
      negated--
      continue
    }
    kept.push(w)
  }
  return { words, stems: kept.map(stem), allStems: words.map(stem) }
}

function matches(stems, key) {
  const n = key.stems.length
  outer: for (let i = 0; i <= stems.length - n; i++) {
    for (let j = 0; j < n; j++) {
      const s = stems[i + j]
      const k = key.stems[j]
      const ok = key.prefix && j === n - 1 ? s.startsWith(k) : s === k || (k.length <= 3 ? false : s === stem(k))
      if (!ok) continue outer
    }
    return true
  }
  return false
}

const score = (stems, keys) => keys.reduce((sum, key) => sum + (matches(stems, key) ? key.weight : 0), 0)

// ---------------------------------------------------------------------------
// Responding
// ---------------------------------------------------------------------------

export function greeting() {
  return { from: 'bot', text: 'Hi! I’m the Upliving assistant. Ask me anything, or choose an option below.', quick: MAIN_MENU }
}

const YES = /^(yes|yes please|sure|okay|okay then|please|go ahead|sounds good|that would be great|yes that would be great|definitely|absolutely|alright|of course|do it|lets do it|lets do that)$/
const NO = /^(no|no thanks|no thank you|not now|not yet|maybe later|later|im fine|i am fine|all good)$/

function serviceReply(services, ctx, prefix = '') {
  if (services.length === 1) {
    const [s] = services
    return {
      text: `${prefix}**${s}** sounds like a good fit – ${serviceText(s).charAt(0).toLowerCase()}${serviceText(s).slice(1)}\n\nWould you like to book it, or have a team member call you?`,
      services,
      actions: [bookAction(s), callbackAction],
      offer: 'book',
    }
  }
  return {
    text: `${prefix}These services could help. Tap one to book or read more.`,
    services,
    quick: ['Request a callback', 'Something else'],
    offer: 'callback',
  }
}

/**
 * @param {string} input  what the visitor typed (or a quick-reply label)
 * @param {object} ctx    conversation memory from the previous reply: { service, offer, forWhom }
 * @returns reply object; reply.ctx is the memory to pass in next time
 */
export function respond(input, ctx = {}) {
  const reply = build(input, ctx)
  return {
    ...reply,
    ctx: {
      service: reply.topicService ?? reply.services?.[0] ?? ctx.service,
      offer: reply.offer ?? null,
      forWhom: reply.forWhom ?? ctx.forWhom,
    },
  }
}

function build(input, ctx) {
  const plain = clean(input)
  const { words, stems, allStems } = analyse(input)
  const joined = words.join(' ')

  // 1. Safety always comes first – check before negation handling, so "I'm not safe" still counts.
  const emergency = COMPILED_INTENTS[0]
  if (score(allStems, emergency.keys) > 0) return emergency.reply(ctx, {})

  // 2. NDIS numbers (9 digits starting 43) shouldn't be shared in chat.
  if (/\b43\d{7}\b/.test(input.replace(/[\s-]/g, '')) || /ndis number/.test(joined)) {
    return { text: 'Please don’t share your NDIS number or health details in chat. We’ll ask for anything we need securely when we call you.', actions: [callbackAction], offer: 'callback' }
  }

  // 3. Buttons and exact labels.
  const topic = Object.keys(TOPICS).find((name) => clean(name) === plain)
  if (topic) {
    return { text: `Here are services that could suit you for **${topic.toLowerCase()}**. Tap one to book or read more.`, services: TOPICS[topic], quick: ['Request a callback', 'Something else'], topicService: null, offer: 'callback' }
  }
  if (plain === 'something else') return { text: 'No problem. Type your question in your own words – for example “Can someone help me with shopping?” – or choose an option.', quick: MAIN_MENU, topicService: null }
  const labelled = COMPILED_INTENTS.find((i) => i.label && clean(i.label) === plain)
  if (labelled) return labelled.reply(ctx, {})

  // 4. Short follow-ups that depend on the last reply.
  if (YES.test(joined)) {
    if (ctx.offer === 'callback') return COMPILED_INTENTS.find((i) => i.id === 'callback').reply(ctx, {})
    if (ctx.offer === 'book') return { text: ctx.service ? `Great! Tap below to open the booking form with **${shortName(ctx.service)}** already selected.` : 'Great! Tap below to open the booking form.', actions: [bookAction(ctx.service), callbackAction], offer: 'book' }
  }
  if (NO.test(joined)) return { text: 'No worries. Is there anything else I can help with?', quick: MAIN_MENU }
  if (/^(hi|hello|hey|hiya|howdy|gday|g day|good (morning|afternoon|evening|day))( there| team| upliving)?$/.test(plain)) return COMPILED_INTENTS.find((i) => i.id === 'greeting').reply(ctx, {})

  // 5. Extra details: who it's for, which suburb, a name.
  const forWhom = /\b(for|my)\b/.test(joined) ? FAMILY_KEYS.find((k) => matches(allStems, k))?.raw : undefined
  const place = PLACE_KEYS.find((p) => matches(allStems, p))?.name
  const name = input.match(/\bmy name is ([a-z][a-z'-]{1,20})/i)?.[1]

  // 6. Score every topic and service.
  const intentScores = COMPILED_INTENTS.slice(1)
    .map((intent) => ({ intent, score: score(stems, intent.keys) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
  const serviceScores = COMPILED_SERVICES
    .map((s) => ({ title: s.title, score: score(stems, s.keys) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)

  // Words like "it", "that", "this" refer to the service we were just talking about.
  const refersBack = /\b(it|that|this|them|those|one)\b/.test(joined)
  const matchedServices = serviceScores.filter((s) => s.score >= serviceScores[0]?.score - 1).slice(0, 3).map((s) => s.title)
  const currentService = matchedServices[0] ?? (refersBack ? ctx.service : undefined)

  // An age of 65+ ("my mum is 72", "I'm 68 years old") → aged care information.
  if (/\b(is|am|aged|age|turned|turning)\s+(6[5-9]|[7-9]\d|10\d)\b|\b(6[5-9]|[7-9]\d|10\d)\s*(years|year old|yrs|yo)\b/.test(joined)) {
    intentScores.unshift({ intent: COMPILED_INTENTS.find((i) => i.id === 'aged'), score: 5 })
  }

  // A place on its own ("Frankston?") is an area question.
  if (place && !intentScores.some((x) => x.intent.id === 'area')) {
    intentScores.unshift({ intent: COMPILED_INTENTS.find((i) => i.id === 'area'), score: 2 })
  }

  let prefix = ''
  if (name) prefix += `Nice to meet you, ${name.charAt(0).toUpperCase()}${name.slice(1)}! `
  if (forWhom && forWhom !== ctx.forWhom) prefix += `It’s great that you’re looking into support for your ${forWhom}. You can book or request a callback on their behalf. `

  const best = intentScores[0]
  const bestService = serviceScores[0]

  // 7. Decide.
  // A clear service request ("help with showering") beats a weak generic topic match ("help").
  if (bestService && (!best || bestService.score >= best.score) && !best?.intent.exclusive) {
    const reply = serviceReply(matchedServices, ctx, prefix)
    // Also answer a clear second question, e.g. "how much is cleaning?"
    if (best && ['cost', 'area', 'book'].includes(best.intent.id)) {
      const extra = best.intent.reply({ ...ctx, service: matchedServices[0] }, { place })
      return { ...reply, text: prefix + extra.text, services: matchedServices, actions: extra.actions ?? reply.actions, offer: extra.offer ?? reply.offer, forWhom }
    }
    return { ...reply, forWhom }
  }

  if (best) {
    const reply = best.intent.reply({ ...ctx, service: currentService }, { place })
    const out = { ...reply, text: prefix + reply.text, forWhom }
    if (!best.intent.exclusive && matchedServices.length && !reply.services) out.services = matchedServices.slice(0, 2)
    // A second, different question in the same message gets answered too.
    const second = intentScores.find((x) => x !== best && !x.intent.exclusive && x.score >= 2 && x.intent.id !== best.intent.id)
    if (second && !best.intent.exclusive) out.text += `\n\n${second.intent.reply({ ...ctx, service: currentService }, { place }).text}`
    if (currentService && !out.services && ['cost', 'book', 'area'].includes(best.intent.id)) out.topicService = currentService
    return out
  }

  if (forWhom) {
    return { text: `${prefix}What kind of support would help them most?`, quick: MAIN_MENU, forWhom }
  }
  if (name) return { text: `${prefix}How can I help you today?`, quick: MAIN_MENU }

  // 8. Not sure: suggest the closest topics, matching even partly-typed words.
  const loose = COMPILED_INTENTS.slice(1)
    .filter((i) => i.label)
    .map((i) => ({ label: i.label, score: i.keys.filter((k) => k.stems.some((s) => s.length > 3 && allStems.some((w) => w.length > 3 && (w.startsWith(s.slice(0, 4)) || s.startsWith(w.slice(0, 4)))))).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.label)
  return {
    text: loose.length
      ? 'I’m not completely sure what you mean. Did you mean one of these?'
      : 'Sorry, I didn’t quite catch that. I can help with our services, the NDIS, costs and the areas we cover – or a team member can call you.',
    quick: loose.length ? [...loose, 'Something else'] : MAIN_MENU,
    actions: [callbackAction],
    offer: 'callback',
  }
}
