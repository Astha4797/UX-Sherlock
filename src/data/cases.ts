import type { ComponentType } from 'react'
import type { LawId } from './laws'
import type { HeatPoint } from '../components/Phone'
import type { SceneProps } from '../scenes/types'
import { CheckoutScene } from '../scenes/CheckoutScene'
import { TrainScene } from '../scenes/TrainScene'
import { ShopScene } from '../scenes/ShopScene'
import { UpiScene } from '../scenes/UpiScene'
import { FormScene } from '../scenes/FormScene'

export type Fix = { id: string; label: string; delta: number; why: string }

export type CaseDef = {
  slug: string
  num: string
  title: string
  app: string
  appKind: string
  rank: 1 | 2 | 3
  minutes: number
  law: LawId
  icon: 'cart' | 'train' | 'basket' | 'wallet' | 'form'
  mystery: string
  task: string
  measure: 'time' | 'extra'
  metric: string
  lowerIsBetter?: boolean
  base: number
  passDiff: number
  elements: { id: string; label: string; why?: string }[]
  culprit: string[]
  culpritLabel: string
  lawOptions: LawId[]
  lawWrong: Partial<Record<LawId, string>>
  explain: string
  evidence: {
    heat: HeatPoint[]
    heatSummary: string
    funnel: { label: string; n: number }[]
    funnelNote: string
    quotes: { text: string; who: string }[]
  }
  fixes: Fix[]
  hints: Record<0 | 1 | 2 | 3 | 4, [string, string, string]>
  Scene: ComponentType<SceneProps>
}

export const CASES: CaseDef[] = [
  {
    slug: 'checkout-ghost',
    num: '001',
    title: 'The checkout ghost',
    app: 'Tiffinly',
    appKind: 'Food delivery app',
    rank: 1,
    minutes: 4,
    law: 'hicks',
    icon: 'cart',
    mystery: '62% of people quit on this checkout screen.',
    task: 'Order the paneer tikka bowl. Pay any way you like.',
    measure: 'time',
    metric: 'orders completed',
    base: 38,
    passDiff: 10,
    elements: [
      { id: 'header', label: 'Top bar', why: 'The top bar is plain and clear. Nobody gets stuck there.' },
      { id: 'order', label: 'Order summary', why: 'The order and price are clear. Look at what people must do next.' },
      { id: 'coupon', label: 'Coupon note', why: 'The coupon is already applied. It asks nothing of the shopper.' },
      { id: 'payments', label: 'Payment options list' },
      { id: 'pay', label: 'Pay button', why: 'The Pay button is big and near the thumb. People rarely even reach it.' },
    ],
    culprit: ['payments'],
    culpritLabel: 'The list of 10 payment options',
    lawOptions: ['fitts', 'hicks', 'jakob', 'miller'],
    lawWrong: {
      fitts: 'The buttons here are big enough and easy to reach. Size is not the problem.',
      jakob: 'This checkout looks like most others. Familiar layout is not the issue.',
      miller: 'Nobody has to remember anything here. They have to choose.',
    },
    explain: 'Ten options, none picked, all equally loud. Every extra choice adds thinking time, so people stall and leave.',
    evidence: {
      heat: [
        { x: 30, y: 46, s: 120, w: 0.5 }, { x: 40, y: 54, s: 110, w: 0.55 }, { x: 35, y: 62, s: 120, w: 0.65 }, { x: 45, y: 70, s: 120, w: 0.7 },
        { x: 50, y: 78, s: 110, w: 0.5 }, { x: 72, y: 64, s: 140, w: 0.8 }, { x: 70, y: 52, s: 100, w: 0.4 }, { x: 60, y: 94, s: 70, w: 0.15 },
      ],
      heatSummary: 'Taps are spread all over the payment list, plus lots of scrolling up and down. Very few reach Pay.',
      funnel: [
        { label: 'Opened cart', n: 1000 },
        { label: 'Reached checkout', n: 820 },
        { label: 'Picked a payment', n: 410 },
        { label: 'Paid', n: 312 },
      ],
      funnelNote: 'The biggest drop is between reaching checkout and picking a payment.',
      quotes: [
        { text: 'I didn’t know which one was cheapest, so I closed the app.', who: 'Simulated user, Pune, 22' },
        { text: 'Why would I need EMI for ₹349?', who: 'Simulated user, Kochi, 31' },
        { text: 'Too many options. I just wanted UPI.', who: 'Simulated user, Jaipur, 27' },
      ],
    },
    fixes: [
      { id: 'top3', label: 'Show the top 3 options, hide the rest under “More ways to pay”', delta: 16, why: 'Fewer choices up front means a faster decision.' },
      { id: 'default-upi', label: 'Pick UPI by default (the most used option)', delta: 11, why: 'A smart default removes the choice for most people.' },
      { id: 'icons', label: 'Add a short description under every option', delta: 2, why: 'Descriptions help a little, but people still have to read 10 choices.' },
      { id: 'bigger-pay', label: 'Make the Pay button bigger', delta: 0, why: 'People were not missing the button. They were stuck choosing before it.' },
      { id: 'timer', label: 'Add a “Hurry! Offer ends in 3 min” banner', delta: -5, why: 'Fake urgency adds pressure and distrust, and the choice is still hard.' },
    ],
    hints: {
      0: ['Just try to order. Notice the moment you slow down.', 'Watch how long you spend on the payment part.', 'Count how many choices you had to read before paying.'],
      1: ['Start with the funnel. Where is the biggest drop?', 'Many people reach checkout but never pick a payment.', 'The problem is about deciding, not about tapping.'],
      2: ['Which part made people stop and think?', 'It is a list.', 'The law you need is about how the number of choices affects decision time.'],
      3: ['What would make choosing faster?', 'Fewer choices up front. A smart default helps too.', 'Show the most used options first and tuck the rest away.'],
      4: ['Look at which change cut the number of choices.', 'Extra pressure or decoration does not make a choice easier.', 'Try showing fewer options and picking one for people.'],
    },
    Scene: CheckoutScene,
  },
  {
    slug: 'tiny-book-button',
    num: '002',
    title: 'The ticket nobody books',
    app: 'TrackMate',
    appKind: 'Train booking app',
    rank: 1,
    minutes: 4,
    law: 'fitts',
    icon: 'train',
    mystery: 'Half the people who pick a seat never book it.',
    task: 'Pick the CC (AC chair car) seat and book it.',
    measure: 'time',
    metric: 'seats booked',
    base: 49,
    passDiff: 10,
    elements: [
      { id: 'header', label: 'Route title', why: 'The route is clear. People know where they are going.' },
      { id: 'book', label: '“Book ›” link' },
      { id: 'train', label: 'Train details', why: 'The train details are easy to read and need no action.' },
      { id: 'classes', label: 'Class picker', why: 'Only 3 classes, clearly priced. People pick one quickly.' },
      { id: 'fare', label: 'Total fare', why: 'The fare is clear. Look at how people finish the booking.' },
      { id: 'empty', label: 'Empty space at the bottom', why: 'Close! People tap here because they expect the button here. But the empty space is a clue, not the culprit.' },
    ],
    culprit: ['book'],
    culpritLabel: 'The tiny “Book ›” link in the top corner',
    lawOptions: ['hicks', 'fitts', 'jakob', 'doherty'],
    lawWrong: {
      hicks: 'There are only 3 classes. That is not too many to choose from.',
      jakob: 'A booking flow with a final button is familiar. The problem is how that button is built.',
      doherty: 'The app responds fast once you tap. The trouble is getting the tap in.',
    },
    explain: 'The main action is a tiny link far from the thumb. Small, far targets are slow to hit and easy to miss.',
    evidence: {
      heat: [
        { x: 50, y: 88, s: 150, w: 0.9 }, { x: 35, y: 92, s: 120, w: 0.7 }, { x: 65, y: 90, s: 120, w: 0.75 }, { x: 50, y: 80, s: 90, w: 0.4 },
        { x: 40, y: 42, s: 100, w: 0.45 }, { x: 45, y: 52, s: 100, w: 0.45 }, { x: 88, y: 7, s: 46, w: 0.2 },
      ],
      heatSummary: 'Most taps land on the empty space at the bottom. Very few hit the small “Book ›” link up top.',
      funnel: [
        { label: 'Searched a train', n: 1000 },
        { label: 'Picked a class', n: 760 },
        { label: 'Tapped Book', n: 390 },
        { label: 'Booked', n: 372 },
      ],
      funnelNote: 'People pick a class, then half of them never manage to tap Book.',
      quotes: [
        { text: 'I kept looking for a Book button at the bottom.', who: 'Simulated user, Nagpur, 24' },
        { text: 'I tapped the corner twice and hit the back arrow.', who: 'Simulated user, Chennai, 45' },
        { text: 'On the train with one hand, the top corner is impossible.', who: 'Simulated user, Mumbai, 29' },
      ],
    },
    fixes: [
      { id: 'big', label: 'Turn “Book” into a full-width button', delta: 10, why: 'A bigger target is faster and easier to hit.' },
      { id: 'bottom', label: 'Move “Book” to the bottom, near the thumb', delta: 9, why: 'A closer target takes less effort to reach.' },
      { id: 'bold', label: 'Make the link bold', delta: 2, why: 'Easier to see, but still tiny and far away.' },
      { id: 'menu', label: 'Also add “Book ticket” inside a ⋮ menu', delta: 0, why: 'Hiding the action in a menu adds a step. It does not make it easier to hit.' },
      { id: 'red', label: 'Make the link red', delta: 0, why: 'Colour does not change size or distance.' },
    ],
    hints: {
      0: ['Book the seat like you would on a busy train.', 'Notice where your thumb goes after you pick a class.', 'Did you find the Book control straight away?'],
      1: ['Open the heatmap. Where do people tap?', 'Lots of taps land on empty space. What were they expecting there?', 'People expect the main action where their thumb is.'],
      2: ['Which control is hard to hit?', 'Look at the top corner.', 'The law is about size and distance of a target.'],
      3: ['How could the button be easier to hit?', 'Think about its size and where it sits.', 'Big and close to the thumb wins.'],
      4: ['Which of your changes made the target bigger or closer?', 'Colour and boldness do not change how easy a target is to hit.', 'Try making it big, and moving it near the thumb.'],
    },
    Scene: TrainScene,
  },
  {
    slug: 'hidden-cart',
    num: '003',
    title: 'Where did my cart go?',
    app: 'DailyBasket',
    appKind: 'Grocery app',
    rank: 1,
    minutes: 4,
    law: 'jakob',
    icon: 'basket',
    mystery: '1 in 3 shoppers add items, then never find their cart.',
    task: 'Add the atta to your cart, then open your cart.',
    measure: 'time',
    metric: 'shoppers who reach their cart',
    base: 64,
    passDiff: 10,
    elements: [
      { id: 'header', label: 'App name', why: 'The app name is fine. It needs no action.' },
      { id: 'top-icon', label: 'Bag icon (top right)' },
      { id: 'search', label: 'Search bar', why: 'Search is where people expect it. That part works.' },
      { id: 'products', label: 'Product list', why: 'Adding items works well. The trouble starts after.' },
      { id: 'joy', label: '“Joy” tab (bottom left)' },
    ],
    culprit: ['joy', 'top-icon'],
    culpritLabel: 'The cart hidden as “Joy”, while the usual cart spot opens offers',
    lawOptions: ['fitts', 'jakob', 'hicks', 'miller'],
    lawWrong: {
      fitts: 'The icons are a fine size and easy to reach. People just do not know which one is the cart.',
      hicks: 'There are only a few tabs. The issue is that none of them looks like a cart.',
      miller: 'Nothing needs remembering. The cart is simply not where people expect it.',
    },
    explain: 'Every shopping app puts the cart top right with a cart icon. Here, that spot opens offers, and the cart hides as “Joy”. People follow habits from other apps.',
    evidence: {
      heat: [
        { x: 89, y: 5.5, s: 110, w: 0.95 }, { x: 76, y: 6, s: 60, w: 0.35 }, { x: 80, y: 40, s: 90, w: 0.6 }, { x: 80, y: 55, s: 80, w: 0.5 },
        { x: 12, y: 95, s: 60, w: 0.2 }, { x: 37, y: 95, s: 70, w: 0.3 },
      ],
      heatSummary: 'After adding items, most people tap the top-right bag icon. It opens offers, not the cart. Few try “Joy”.',
      funnel: [
        { label: 'Opened app', n: 1000 },
        { label: 'Added an item', n: 710 },
        { label: 'Found the cart', n: 455 },
        { label: 'Checked out', n: 401 },
      ],
      funnelNote: 'About a third of people who add items never find the cart.',
      quotes: [
        { text: 'I tapped the bag and it showed offers. Where is my stuff?', who: 'Simulated user, Delhi, 34' },
        { text: '“Joy”? I thought that was a rewards thing.', who: 'Simulated user, Indore, 26' },
        { text: 'I gave up and ordered from another app.', who: 'Simulated user, Bengaluru, 41' },
      ],
    },
    fixes: [
      { id: 'cart-icon', label: 'Put a cart icon, labelled “Cart”, in the top-right corner', delta: 15, why: 'The cart is now where people expect it, looking how they expect.' },
      { id: 'view-cart-bar', label: 'Show a “View cart” bar after an item is added', delta: 12, why: 'A familiar quick-commerce pattern that shows the way to the cart.' },
      { id: 'tutorial', label: 'Show a tip: “Your cart lives in Joy”', delta: 3, why: 'A tip helps a little, but people should not need to learn a new pattern.' },
      { id: 'rename', label: 'Rename “Joy” to “My Joy Basket”', delta: 2, why: 'Closer, but still not the word or place people look for.' },
      { id: 'animate', label: 'Make the Joy icon bounce when you add an item', delta: 1, why: 'Motion draws the eye once, but the pattern is still unfamiliar.' },
    ],
    hints: {
      0: ['Shop like you normally would. Where do you look for the cart?', 'Try the place you would look in other shopping apps.', 'Did the app do what you expected when you looked for the cart?'],
      1: ['Check the heatmap after people add an item.', 'Most people tap the same corner. What do they expect it to be?', 'People bring habits from other apps.'],
      2: ['Where is the cart, and where do people expect it?', 'Two parts are involved: the usual cart spot, and the actual cart.', 'The law is about people expecting your app to work like others.'],
      3: ['What do other shopping apps do?', 'Put the cart where people already look.', 'A standard cart icon in the standard place beats any tip.'],
      4: ['Did your change match what other apps do?', 'Tips and animations teach a new habit. Is that better than using an old one?', 'Try the standard cart icon, or a “View cart” bar.'],
    },
    Scene: ShopScene,
  },
  {
    slug: 'double-charge',
    num: '004',
    title: 'The double charge',
    app: 'ChaiPay',
    appKind: 'UPI payments app',
    rank: 2,
    minutes: 5,
    law: 'doherty',
    icon: 'wallet',
    mystery: '9 in 100 payments get charged twice. Support is flooded.',
    task: 'Pay ₹120 to Ramesh Tea Stall.',
    measure: 'extra',
    metric: 'payments charged twice',
    lowerIsBetter: true,
    base: 9,
    passDiff: 5,
    elements: [
      { id: 'header', label: 'Top bar', why: 'The top bar is fine. People know which app they are in.' },
      { id: 'payee', label: 'Payee details', why: 'The payee is clear. People know who they are paying.' },
      { id: 'amount', label: 'Amount', why: 'The amount is big and clear.' },
      { id: 'note', label: 'Note', why: 'The note is optional and harmless.' },
      { id: 'account', label: 'Bank account', why: 'Showing the account builds trust. Look at what happens after the tap.' },
      { id: 'pay', label: 'Pay button' },
    ],
    culprit: ['pay'],
    culpritLabel: 'The Pay button that shows nothing for 3 seconds',
    lawOptions: ['fitts', 'doherty', 'hicks', 'jakob'],
    lawWrong: {
      fitts: 'The button is big and close to the thumb. People hit it easily, maybe too easily.',
      hicks: 'There is only one thing to do here: pay. No choice overload.',
      jakob: 'This looks like every UPI app. The layout is familiar.',
    },
    explain: 'After the tap, nothing changes for 3 seconds. With no feedback, people think it did not work and tap again, paying twice.',
    evidence: {
      heat: [
        { x: 50, y: 90, s: 160, w: 1 }, { x: 45, y: 88, s: 120, w: 0.8 }, { x: 55, y: 92, s: 110, w: 0.7 },
        { x: 50, y: 35, s: 60, w: 0.15 },
      ],
      heatSummary: 'Pay is tapped 2.4 times on average per payment. Most repeat taps come 1 to 3 seconds after the first.',
      funnel: [
        { label: 'Opened pay screen', n: 1000 },
        { label: 'Tapped Pay', n: 960 },
        { label: 'Tapped Pay again', n: 430 },
        { label: 'Charged twice', n: 86 },
      ],
      funnelNote: 'Almost half of payers tap Pay more than once. Some get charged twice.',
      quotes: [
        { text: 'It didn’t do anything, so I pressed again. Then I lost ₹240.', who: 'Simulated user, Lucknow, 52' },
        { text: 'I never know if it’s working or stuck.', who: 'Simulated user, Surat, 23' },
        { text: 'My network is slow, so I always tap twice to be safe.', who: 'Simulated user, Guwahati, 30' },
      ],
    },
    fixes: [
      { id: 'spinner', label: 'Turn the button into “Paying…” with a spinner the moment it is tapped', delta: 5, why: 'Instant feedback tells people the tap worked, so they wait.' },
      { id: 'disable', label: 'Disable the button after the first tap', delta: 4, why: 'Even if someone taps again, nothing happens twice.' },
      { id: 'steps', label: 'Show progress steps: Bank → UPI → Done', delta: 3, why: 'Visible progress makes the wait feel shorter and safer.' },
      { id: 'warning', label: 'Add a line: “Please don’t tap twice”', delta: 1, why: 'A warning asks people to work around the problem instead of fixing it.' },
      { id: 'bigger', label: 'Make the Pay button bigger', delta: -1, why: 'A bigger button makes repeat taps even easier.' },
    ],
    hints: {
      0: ['Pay like you would at a busy tea stall.', 'Watch what the app shows right after you tap.', 'How did you know your tap worked?'],
      1: ['Look at what happens after the first tap.', 'Many people tap Pay again within 3 seconds.', 'The problem is about how fast the app shows a reaction.'],
      2: ['Which part leaves people unsure?', 'It is the one thing everyone taps.', 'The law is about responding within 0.4 seconds.'],
      3: ['What should people see the instant they tap?', 'Any sign the app heard them helps.', 'Show feedback at once, and stop a second charge.'],
      4: ['Did your change give a reaction straight away?', 'Warnings and bigger buttons do not tell people their tap worked.', 'Try instant “Paying…” feedback, or stop repeat taps.'],
    },
    Scene: UpiScene,
  },
  {
    slug: 'crowded-form',
    num: '005',
    title: 'The form that fills wrong',
    app: 'LoanSetu',
    appKind: 'Loan app',
    rank: 2,
    minutes: 5,
    law: 'proximity',
    icon: 'form',
    mystery: '4 in 10 loan forms come back with numbers in the wrong box.',
    task: 'Type a 10-digit mobile number and a 6-digit PIN code, then tap Continue. Make them up.',
    measure: 'time',
    metric: 'forms filled correctly',
    base: 58,
    passDiff: 10,
    elements: [
      { id: 'header', label: 'Title and step', why: 'The title and step count are clear.' },
      { id: 'fields', label: 'Labels and fields' },
      { id: 'continue', label: 'Continue button', why: 'Continue is big and easy to find. The errors happen before it.' },
    ],
    culprit: ['fields'],
    culpritLabel: 'Labels floating halfway between two fields',
    lawOptions: ['miller', 'hicks', 'proximity', 'fitts'],
    lawWrong: {
      miller: 'Nothing has to be remembered. People can see every label.',
      hicks: 'There are only 4 fields. The choice is not the problem.',
      fitts: 'The fields are wide and easy to tap. People just tap the wrong one.',
    },
    explain: 'Each label sits exactly as close to the field above as to its own field. People can’t tell which box a label belongs to.',
    evidence: {
      heat: [
        { x: 50, y: 31, s: 110, w: 0.5 }, { x: 50, y: 46, s: 120, w: 0.75 }, { x: 50, y: 61, s: 120, w: 0.8 }, { x: 50, y: 76, s: 90, w: 0.4 },
      ],
      heatSummary: 'Many people tap the box above the label they read. Mobile numbers end up in the name box, PIN codes in the mobile box.',
      funnel: [
        { label: 'Started form', n: 1000 },
        { label: 'Filled all fields', n: 880 },
        { label: 'Passed checks', n: 510 },
        { label: 'Submitted', n: 498 },
      ],
      funnelNote: 'Most people finish the form, but many fail the checks because of wrong boxes.',
      quotes: [
        { text: 'I typed my PIN where it said mobile. Or so I thought.', who: 'Simulated user, Patna, 38' },
        { text: 'The labels were floating. I wasn’t sure which box was which.', who: 'Simulated user, Mysuru, 25' },
        { text: 'It kept saying my number was wrong. It wasn’t!', who: 'Simulated user, Ranchi, 47' },
      ],
    },
    fixes: [
      { id: 'tight', label: 'Put each label right above its own field', delta: 18, why: 'A label close to its field clearly belongs to it.' },
      { id: 'space', label: 'Add more space between each label-and-field pair', delta: 12, why: 'Space between groups separates them, so pairs read as units.' },
      { id: 'cards', label: 'Put each label and field inside its own card', delta: 9, why: 'A shared background groups them too (law of common region).' },
      { id: 'bold', label: 'Make the labels bold', delta: 1, why: 'Easier to read, but still floating between two fields.' },
      { id: 'placeholders', label: 'Remove labels and use grey placeholder text inside fields', delta: -4, why: 'Placeholders vanish as you type, so people lose track and make more mistakes.' },
    ],
    hints: {
      0: ['Fill the form quickly, like you would on the go.', 'Look at each label. Which box does it belong to?', 'Is the label closer to the box above or below?'],
      1: ['Look at where people tap after reading a label.', 'People tap the box above the label, not below.', 'The problem is about spacing and grouping.'],
      2: ['Which part confuses people?', 'Look at the space around the labels.', 'The law is about things that are close together looking like a group.'],
      3: ['How could you show which label belongs to which field?', 'Move labels closer to their own field.', 'Use space or boxes to make each pair a clear group.'],
      4: ['Did your change make each label clearly belong to one field?', 'Bold text and placeholders do not fix grouping.', 'Try moving labels closer, or adding space between pairs.'],
    },
    Scene: FormScene,
  },
]

export const COMING_SOON = [
  { num: '006', title: 'The endless KYC', law: 'goal-gradient' as LawId, rank: 2 },
  { num: '007', title: 'Sale badges everywhere', law: 'von-restorff' as LawId, rank: 3 },
  { num: '008', title: 'The OTP you forgot', law: 'miller' as LawId, rank: 3 },
  { num: '009', title: 'The PIN code puzzle', law: 'tesler' as LawId, rank: 3 },
]

export const RANK_NAMES = { 1: 'Rookie', 2: 'Detective', 3: 'Inspector' } as const

export const caseBySlug = (s: string) => CASES.find((c) => c.slug === s)

// Deterministic simulated A/B test.
export function simulate(c: CaseDef, fixIds: string[]) {
  const deltas = fixIds
    .map((id) => c.fixes.find((f) => f.id === id)?.delta ?? 0)
    .sort((a, b) => b - a)
  let gain = 0
  deltas.forEach((d, i) => (gain += d > 0 ? d * (i === 0 ? 1 : 0.6) : d))
  const seed = [...fixIds].sort().join('|').split('').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 997, 7)
  const noise = ((seed % 13) - 6) / 10
  const before = c.base
  let after = c.lowerIsBetter ? before - gain + noise * 0.2 : before + gain + noise
  after = Math.max(0.5, Math.min(97, c.lowerIsBetter ? Math.round(after * 10) / 10 : Math.round(after)))
  const improvement = c.lowerIsBetter ? before - after : after - before
  const pass = improvement >= c.passDiff
  const confidence = improvement >= c.passDiff ? 'Strong' : improvement >= c.passDiff / 2 ? 'Some' : 'None'
  const best = c.fixes.filter((f) => fixIds.includes(f.id)).sort((a, b) => b.delta - a.delta)[0]
  return { before, after, improvement: Math.round(improvement * 10) / 10, pass, confidence, why: best?.why ?? '' }
}

/** The best result any allowed fix combo (max 2 fixes) can reach, and how close a given result gets to it. */
export function bestPossible(c: CaseDef) {
  const top = c.fixes.filter((f) => f.delta > 0).sort((a, b) => b.delta - a.delta).slice(0, 2)
  const gain = top.reduce((g, f, i) => g + f.delta * (i === 0 ? 1 : 0.6), 0)
  const after = c.lowerIsBetter ? Math.round((c.base - gain) * 10) / 10 : Math.round(c.base + gain)
  return { after, gain: Math.abs(after - c.base), fixIds: top.map((f) => f.id) }
}

export function fixScore(c: CaseDef, improvement: number) {
  const best = bestPossible(c)
  if (best.gain <= 0) return 0
  return Math.max(0, Math.min(100, Math.round((improvement / best.gain) * 100)))
}

/** Relative lift, e.g. 49% -> 64% is +31%. */
export function relativeLift(before: number, after: number) {
  if (!before) return 0
  return Math.round(((after - before) / before) * 100)
}

export function isRankUnlocked(rank: number, solved: Set<string>, roundBest: number) {
  if (rank === 1) return true
  if (rank === 2) return CASES.filter((c) => c.rank === 1 && solved.has(c.slug)).length >= 2 || roundBest >= 4
  return false
}
