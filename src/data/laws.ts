export type LawId =
  | 'hicks' | 'fitts' | 'jakob' | 'miller' | 'doherty' | 'proximity' | 'similarity' | 'common-region'
  | 'von-restorff' | 'serial-position' | 'peak-end' | 'goal-gradient' | 'zeigarnik' | 'tesler' | 'aesthetic-usability'

export type Law = {
  id: LawId
  name: string
  short: string // the law in one line
  family: string
  meaning: string // 2 plain sentences
  seenIn: string // everyday Indian example
  bad: string
  good: string
  move: string // the designer's move
  q: { scenario: string; options: LawId[]; hint: string; why: string }
  caseSlug?: string
}

export const LAWS: Law[] = [
  {
    id: 'hicks', name: "Hick's law", short: 'More choices, slower decisions.', family: 'Choices',
    meaning: 'Every extra option adds a little thinking time. Too many, and people stall or give up.',
    seenIn: 'A recharge app that shows 10 ways to pay for a ₹349 plan.',
    bad: 'Ten payment options, none picked, all looking equally important.',
    good: 'The 3 most-used options first, UPI already picked, the rest under "More ways to pay".',
    move: 'Cut, group or hide options. Pick a smart default.',
    q: { scenario: 'A movie app shows 34 filter tags at once. People open it, scroll, and close it without booking.', options: ['hicks', 'fitts', 'jakob', 'doherty'], hint: 'Is the problem reaching something, or deciding?', why: '34 tags is a lot to decide between. Fewer, grouped filters make the choice quick.' },
    caseSlug: 'checkout-ghost',
  },
  {
    id: 'fitts', name: "Fitts's law", short: 'Big, close targets are faster to hit.', family: 'Tapping',
    meaning: 'The smaller and further away a button is, the longer it takes to tap, and the more people miss.',
    seenIn: 'A train booking app with a tiny "Book ›" link in the top corner.',
    bad: 'The main button is a small text link far from the thumb.',
    good: 'A full-width button at the bottom, right where the thumb rests.',
    move: 'Make key buttons big and put them where hands already are.',
    q: { scenario: 'On a cab app, "Confirm ride" is a 12px link in the top-right corner. Many riders tap around it twice.', options: ['fitts', 'hicks', 'miller', 'proximity'], hint: 'Look at size and distance.', why: 'A small, far target is slow and easy to miss. Make it big and near the thumb.' },
    caseSlug: 'tiny-book-button',
  },
  {
    id: 'jakob', name: "Jakob's law", short: 'People expect your app to work like the apps they know.', family: 'Familiar patterns',
    meaning: 'Users spend most of their time in other apps. They bring those habits to yours.',
    seenIn: 'A grocery app that calls its cart "Joy" and hides it at the bottom left.',
    bad: 'A cart with a new name and a custom icon in an unusual place.',
    good: 'A cart icon, labelled "Cart", in the top-right corner like other shops.',
    move: 'Use the patterns people already know. Be creative elsewhere.',
    q: { scenario: 'A shopping app puts the search bar at the very bottom and uses a compass icon for it. Searches drop by half.', options: ['jakob', 'fitts', 'von-restorff', 'tesler'], hint: 'Where do people expect search to be, from other apps?', why: 'People look for search where every other app puts it, with the usual icon.' },
    caseSlug: 'hidden-cart',
  },
  {
    id: 'miller', name: "Miller's law", short: 'People can hold only a few things in mind at once.', family: 'Memory',
    meaning: 'Short-term memory is small, roughly 7 items. Long codes and lists overflow it.',
    seenIn: 'A bank app that shows a 14-digit reference number, then asks you to type it on the next screen.',
    bad: 'Asking people to remember a long number between screens.',
    good: 'Show it where it is needed, split into chunks like 4821 7730 1192.',
    move: 'Chunk information and never make people remember what the app knows.',
    q: { scenario: 'An insurance app shows a 16-character policy code, then asks you to type it on the next page. Many get it wrong.', options: ['miller', 'hicks', 'similarity', 'doherty'], hint: 'What are people being asked to keep in their head?', why: 'A 16-character code is too much to hold in memory. Carry it over or chunk it.' },
  },
  {
    id: 'doherty', name: 'Doherty threshold', short: 'Respond in under 0.4 seconds, or people feel the wait.', family: 'Speed and feedback',
    meaning: 'When an app answers fast, people stay in flow. When it goes quiet, they tap again or leave.',
    seenIn: 'A UPI app where tapping Pay shows nothing for 3 seconds, so people tap again.',
    bad: 'The button does nothing visible while the payment runs.',
    good: 'Instant feedback: the button turns into "Paying…" with a spinner and cannot be tapped twice.',
    move: 'Always show something within 0.4 s, even if the real work takes longer.',
    q: { scenario: 'A food app takes 4 seconds to show the menu after a tap, with a blank white screen. Many people tap back.', options: ['doherty', 'jakob', 'miller', 'goal-gradient'], hint: 'What do people see while they wait?', why: 'A silent wait feels broken. Show a skeleton or progress at once.' },
    caseSlug: 'double-charge',
  },
  {
    id: 'proximity', name: 'Law of proximity', short: 'Things close together look like they belong together.', family: 'Grouping',
    meaning: 'People group what is near. If a label sits between two fields, nobody knows which one it names.',
    seenIn: 'A loan form where each label floats halfway between two boxes.',
    bad: 'Equal space above and below every label.',
    good: 'Each label sits tight above its own field, with more space between pairs.',
    move: 'Use space to show what belongs together.',
    q: { scenario: 'A sign-up form puts the "Email" label exactly halfway between the name box and the email box. People type their email in the name box.', options: ['proximity', 'fitts', 'hicks', 'peak-end'], hint: 'Look at the space around the label.', why: 'The label is as close to the wrong box as the right one. Space decides grouping.' },
    caseSlug: 'crowded-form',
  },
  {
    id: 'similarity', name: 'Law of similarity', short: 'Things that look alike seem to do the same thing.', family: 'Grouping',
    meaning: 'Same colour, shape or size tells people "these are the same kind of thing".',
    seenIn: 'A settings page where "Delete account" looks exactly like "Save".',
    bad: 'A dangerous action styled like a normal one.',
    good: 'Different styles for different kinds of actions.',
    move: 'Make things look alike only if they act alike.',
    q: { scenario: 'In a banking app, plain text labels and tappable links are the same blue. People tap labels and nothing happens.', options: ['similarity', 'proximity', 'miller', 'doherty'], hint: 'What do the labels and links have in common?', why: 'They look the same, so people expect them to act the same.' },
  },
  {
    id: 'common-region', name: 'Law of common region', short: 'Things inside the same box feel like one group.', family: 'Grouping',
    meaning: 'A border or a background shape tells people "these belong together".',
    seenIn: 'A food app where each restaurant card holds its name, rating and offer.',
    bad: 'A long list with prices floating loose between items.',
    good: 'Each item and its price inside one card.',
    move: 'Use cards and backgrounds to group related things.',
    q: { scenario: 'A pricing page lists 3 plans, but the features are not inside any boxes. People mix up which feature belongs to which plan.', options: ['common-region', 'hicks', 'jakob', 'zeigarnik'], hint: 'What visual shape could hold each plan together?', why: 'Putting each plan in its own card makes the groups clear.' },
  },
  {
    id: 'von-restorff', name: 'Von Restorff effect', short: 'The one thing that looks different gets noticed.', family: 'Attention',
    meaning: 'When most things look the same, the odd one out stands out. If everything stands out, nothing does.',
    seenIn: 'A sale page where every product has a red "HOT DEAL" badge.',
    bad: 'Badges, colours and banners on everything.',
    good: 'One highlight, on the one thing that matters.',
    move: 'Save your loudest style for the single most important thing.',
    q: { scenario: 'A shopping app puts a flashing "SALE" badge on all 40 products. Clicks on the real offer drop.', options: ['von-restorff', 'hicks', 'fitts', 'tesler'], hint: 'If everything is highlighted, what stands out?', why: 'A highlight only works when it is rare. Use it once.' },
  },
  {
    id: 'serial-position', name: 'Serial position effect', short: 'People remember the first and last items best.', family: 'Memory',
    meaning: 'In a list, the start and the end stick. The middle fades.',
    seenIn: 'A bottom bar with "Home" first and "Account" last.',
    bad: 'The most important action hidden in the middle of a long menu.',
    good: 'Key actions at the start or end of the list.',
    move: 'Put what matters most at the edges.',
    q: { scenario: 'An app moves "Orders" from first place in the menu to the 5th of 9 items. Fewer people find their orders.', options: ['serial-position', 'jakob', 'doherty', 'similarity'], hint: 'Where in the list did it end up?', why: 'Items in the middle of a list are remembered least.' },
  },
  {
    id: 'peak-end', name: 'Peak-end rule', short: 'People judge an experience by its peak and its end.', family: 'Feelings',
    meaning: 'We do not remember every moment. We remember the best or worst bit, and how it ended.',
    seenIn: 'A delivery app that ends every order with a cheerful "Enjoy your meal" screen.',
    bad: 'A great journey that ends on a confusing error.',
    good: 'A clear, warm ending, and the low points fixed first.',
    move: 'Design the end and the worst moment with extra care.',
    q: { scenario: 'A travel app works smoothly, but the last screen after paying is a raw error code before the ticket shows. Ratings are low.', options: ['peak-end', 'fitts', 'miller', 'common-region'], hint: 'Which moment do people remember most?', why: 'A bad ending colours the whole memory, even if the rest was fine.' },
  },
  {
    id: 'goal-gradient', name: 'Goal-gradient effect', short: 'People speed up as they get closer to a goal.', family: 'Motivation',
    meaning: 'Seeing progress makes people push to finish. A head start helps too.',
    seenIn: 'A coffee loyalty card that starts with 2 of 10 stamps already filled.',
    bad: 'A long sign-up with no idea how much is left.',
    good: 'A progress bar: "Step 2 of 3".',
    move: 'Show progress, and make the finish feel close.',
    q: { scenario: 'A 6-page KYC form shows no progress at all. Most people quit on page 3.', options: ['goal-gradient', 'von-restorff', 'proximity', 'hicks'], hint: 'How would people know how close they are to done?', why: 'Visible progress keeps people going. Without it, the end feels far.' },
  },
  {
    id: 'zeigarnik', name: 'Zeigarnik effect', short: 'Unfinished tasks stick in our minds.', family: 'Motivation',
    meaning: 'We remember things we started but did not finish, and want to complete them.',
    seenIn: 'A profile that says "Your profile is 70% complete".',
    bad: 'No reminder of what was left half done.',
    good: 'A gentle "Pick up where you left off" card.',
    move: 'Show unfinished progress, kindly, without guilt.',
    q: { scenario: 'A learning app adds "You are 2 lessons away from finishing" on the home screen. Completion rises.', options: ['zeigarnik', 'miller', 'fitts', 'similarity'], hint: 'What does the message remind people of?', why: 'An unfinished task nags at us. A reminder helps people complete it.' },
  },
  {
    id: 'tesler', name: "Tesler's law", short: 'Some complexity cannot be removed, only moved.', family: 'Complexity',
    meaning: 'Every task has a core of complexity. Either the app handles it, or the user does.',
    seenIn: 'An address form that fills city and state from the PIN code.',
    bad: 'Making people type city, district and state by hand.',
    good: 'Ask for the PIN code and fill the rest automatically.',
    move: 'Let the system carry the complexity, not the user.',
    q: { scenario: 'A delivery app asks for PIN code, then city, district and state, all typed by hand. Many addresses have mistakes.', options: ['tesler', 'hicks', 'peak-end', 'common-region'], hint: 'Who should do the hard work here: the app or the person?', why: 'The app can work out city and state from the PIN. Move the complexity to the system.' },
  },
  {
    id: 'aesthetic-usability', name: 'Aesthetic-usability effect', short: 'Good-looking designs feel easier to use.', family: 'Feelings',
    meaning: 'People trust and forgive a clean, well-made design more, even when it has small flaws.',
    seenIn: 'A government form redesigned with clear spacing gets fewer complaints.',
    bad: 'Cramped, uneven, clashing screens that feel unsafe.',
    good: 'Calm spacing, clear type and consistent colours.',
    move: 'Polish builds trust, but test usability too: looks can hide problems.',
    q: { scenario: 'Two payment pages work the same way. The neat one gets far fewer "is this safe?" support messages.', options: ['aesthetic-usability', 'doherty', 'serial-position', 'fitts'], hint: 'The function is the same. What is different?', why: 'A polished design feels more trustworthy and easier, even with the same steps.' },
  },
]

export const LAW = Object.fromEntries(LAWS.map((l) => [l.id, l])) as Record<LawId, Law>
