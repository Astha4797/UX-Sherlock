export type Clue = { term: string; def: string; example: string; source?: string }

export const GLOSSARY: Record<string, Clue> = {
  heatmap: { term: 'Heatmap', def: 'A colour map over a screen showing where people tapped. Warm colours mean many taps, no colour means none.', example: 'A red patch on empty space means people expected something there.', source: 'Nielsen Norman Group' },
  funnel: { term: 'Funnel', def: 'The steps people go through to finish a task, with how many make it to each step.', example: 'Cart 1,000 → Checkout 820 → Paid 312.', source: 'Common analytics term' },
  conversion: { term: 'Conversion rate', def: 'The share of people who finish the thing you want them to do.', example: '312 paid out of 820 at checkout = 38% conversion.' },
  dropoff: { term: 'Drop-off', def: 'The people who leave at a step instead of moving on.', example: '820 reached checkout, 410 picked a payment: 410 dropped off.' },
  abtest: { term: 'A/B test', def: 'Show version A to some people and version B to others, then compare which works better.', example: 'Half see the old checkout, half see your fix.', source: 'Optimizely glossary' },
  simulated: { term: 'Simulated', def: 'Made up by a model, not collected from real people. We label every simulated number.', example: 'The 2,000 shoppers in a test are simulated, based on published research.' },
  culprit: { term: 'Culprit', def: 'The part of the screen causing the problem.', example: 'A tiny button that people keep missing.' },
  'ux-law': { term: 'UX law', def: 'A well-tested pattern in how people see, think and act, that designers use to make better screens.', example: "Hick's law: more choices take longer to decide.", source: 'lawsofux.com' },
  'thumb-zone': { term: 'Thumb zone', def: 'The area of a phone screen your thumb reaches easily when you hold it in one hand. Mostly the lower middle.', example: 'Bottom buttons are easy. Top corners are a stretch.', source: 'Steven Hoober research' },
  default: { term: 'Default', def: 'The option already picked for you, so you can go ahead without choosing.', example: 'UPI is already selected at checkout.' },
  confidence: { term: 'Confidence', def: 'How sure we can be that the difference is real and not luck.', example: '"Strong" means a result like this would rarely happen by chance.' },
  upi: { term: 'UPI', def: "India's instant bank-to-bank payment system, used through apps like a phone wallet.", example: 'Scan a QR code and pay ₹120 for chai.' },
  feedback: { term: 'Feedback (in UI)', def: 'Any sign that the app heard you: a colour change, a spinner, a message.', example: 'The Pay button turns into "Paying…" the moment you tap it.' },
  'mental-model': { term: 'Mental model', def: 'What people believe about how something works, based on what they have used before.', example: 'Everyone expects the cart in the top-right corner.' },
  label: { term: 'Label', def: 'The short text that tells you what goes into a field or what a button does.', example: '"PIN code" above the box where you type it.' },
}
