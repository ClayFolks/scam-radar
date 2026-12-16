export interface QuizItem {
  id: string
  verdict: 'scam' | 'legit'
  text: string
  why: string
  lesson: string
}

export interface Guide {
  id: string
  title: string
  lede: string
  signs: string[]
  actions: string[]
}

export interface TryExample {
  id: string
  label: string
  quizId: string
}

export const tryExamples: TryExample[] = [
  { id: 'gift', label: 'Gift card threat', quizId: 'irs' },
  { id: 'package', label: 'Package fee', quizId: 'delivery' },
  { id: 'appointment', label: 'Real appointment', quizId: 'dentist' },
]

export const quizItems: QuizItem[] = [
  {
    id: 'pharmacy',
    verdict: 'legit',
    text: 'Hi, this is Maple Street Pharmacy. A prescription for your household is ready for pickup at the counter. Bring the usual ID. We are open until 7.',
    why: 'It names a place you can walk into, asks for the ID you would bring anyway, and does not want a code, a link, or a payment.',
    lesson: 'A pickup reminder that matches how that shop already works is usually fine.',
  },
  {
    id: 'delivery',
    verdict: 'scam',
    text: 'USPS: Your parcel is on hold because of an address problem. Pay the $2.95 redelivery fee within 24 hours or it will be returned: http://usps-redelivery.top/claim',
    why: 'Carriers do not text a fee to release a package. The link is not usps.com, and the deadline is there to rush you.',
    lesson: 'Check tracking in the carrier app, or type the site yourself. Do not pay a text message.',
  },
  {
    id: 'friend',
    verdict: 'legit',
    text: 'Running about 10 minutes late. If you get to the cafe first, grab a table by the window. I will have a tea.',
    why: 'This is an ordinary plan between people who already know each other. No money, no link, no secret.',
    lesson: 'A late text from a friend can just be a late text.',
  },
  {
    id: 'bank',
    verdict: 'scam',
    text: 'Chase Fraud Department: We blocked a $640 charge. To release your account, read me the verification code we just texted you. Do not tell anyone at the branch.',
    why: 'The code on your phone is the key to the account. A real fraud desk will never ask you to read it out, or tell you to hide the call.',
    lesson: 'Hang up. Open the bank app yourself. If the alert is real, it will be there.',
  },
  {
    id: 'school',
    verdict: 'legit',
    text: 'Reminder from Riverside Elementary: picture day is Friday. The blue shirt is optional. No payment is due. Questions? Call the office number on the school website.',
    why: 'It sends you to a number you look up yourself, and it explicitly does not ask for money.',
    lesson: 'Notices that point you back to a site or number you already know are the safer pattern.',
  },
  {
    id: 'irs',
    verdict: 'scam',
    text: 'This is the IRS. A warrant is out because of unpaid taxes. You must pay $900 in Apple gift cards within 2 hours or officers will come to your home. Stay on the line.',
    why: 'Tax agencies do not take payment in gift cards, and they do not demand it over the phone with a two-hour clock.',
    lesson: 'Gift cards plus a threat plus “stay on the line” is a scam, no matter which agency the caller names.',
  },
  {
    id: 'landlord',
    verdict: 'legit',
    text: 'Rent for December posted. Thank you. The hallway light on the third floor is being fixed Thursday morning.',
    why: 'It confirms something that already happened and mentions a repair. It does not ask you to send the rent again.',
    lesson: 'A receipt is not a request. Be wary of a second message that says the payment failed and you must pay another way.',
  },
  {
    id: 'job',
    verdict: 'scam',
    text: 'Congratulations, you are hired for a remote assistant role at $1,200 a week. No experience needed. Buy a $1,400 laptop from our vendor and we will reimburse you by wire the same day. Kindly reply now.',
    why: 'Real employers do not ask a new hire to buy gear from “our vendor” and wait for a wire. The pay is bait.',
    lesson: 'If a job asks you to spend money first, stop. Look up the company on your own and apply through their site.',
  },
  {
    id: 'coworker',
    verdict: 'legit',
    text: 'Can you look at the agenda before the Thursday meeting? I put the notes in the shared folder. No rush if you are in appointments this afternoon.',
    why: 'It refers to a folder you already use and does not rush you or ask for a password.',
    lesson: 'Work notes are fine. A follow-up that asks you to buy gift cards for the boss is not.',
  },
  {
    id: 'prize',
    verdict: 'scam',
    text: 'Dear winner, your email was selected for a $750 Walmart reward. Kindly pay the $35 shipping fee by Zelle to release the prize. Act now, this expires tonight!!!',
    why: 'You cannot win a drawing you did not enter. The shipping fee by Zelle is the actual goal.',
    lesson: 'A prize that needs a payment first is not a prize.',
  },
  {
    id: 'dentist',
    verdict: 'legit',
    text: 'Hello, this is Bright Dental. You are confirmed for Tuesday at 2:15. Reply YES if that still works, or call the office to move it.',
    why: 'It confirms a time and gives you the office as the way to change it. No payment link and no code.',
    lesson: 'Appointment reminders are normal. A second text with a surprise link to “confirm your card” is the one to doubt.',
  },
  {
    id: 'crypto',
    verdict: 'scam',
    text: 'Your account manager here. Deposit bitcoin to the investment desk and we guarantee returns of 4% a day. Limited slots. I will guide you. Do not tell your bank, they just block profits.',
    why: 'Nobody can guarantee a daily return. The secrecy line is there so the bank cannot warn you.',
    lesson: 'Do not send crypto to a person who found you. If you already did, tell your bank anyway.',
  },
  {
    id: 'bookstore',
    verdict: 'legit',
    text: 'Northwind Books: the novel you asked us to hold is at the front desk. We will keep it until Saturday. See you in the shop.',
    why: 'It matches a request you made, and the next step is walking into the shop, not tapping a link.',
    lesson: 'A hold at a store you use is a normal errand.',
  },
  {
    id: 'tech',
    verdict: 'scam',
    text: 'Microsoft Support: we detected a virus on your computer. Do not shut it down. Call +1 (888) 555-0134 now or your files will be locked. Have your password ready so we can sign in remotely.',
    why: 'Tech companies do not watch your computer and then text you for the password. Remote sign-in from a surprise message hands over the machine.',
    lesson: 'Close the message. If you are worried about a virus, use the security tool already on the device, or ask a person you know.',
  },
  {
    id: 'delivered',
    verdict: 'legit',
    text: 'Your package was delivered at 3:12 and left by the side door. You can review the photo in the shopping app you already have installed.',
    why: 'It tells you where the box is and points you to the app you installed. It does not ask for a fee or a new link.',
    lesson: 'Delivery updates that stay inside the app you already use are the normal ones.',
  },
  {
    id: 'family',
    verdict: 'scam',
    text: 'Grandma, it is me. My phone broke so I am texting from a friend number. I am in trouble and need $500 in gift cards to get home. Please do not call mom, she will panic. Go to the store now.',
    why: 'A new number, a crisis, gift cards, and a plea not to check with the family is the emergency scam.',
    lesson: 'Call the person back on the number you already have for them. Do not buy the cards.',
  },
  {
    id: 'statement',
    verdict: 'legit',
    text: 'Your November statement is ready. Open the bank app you installed and look under Statements. The branch closes at 5 on Saturday.',
    why: 'It sends you to the app you already installed. It does not include a link, a code, or a threat.',
    lesson: 'Prefer messages that tell you where to look, instead of handing you a new web address.',
  },
  {
    id: 'refund',
    verdict: 'scam',
    text: 'Amazon customer support: a refund of $189 is pending, but we could not process it. Confirm your password and card number here so we can release the funds: https://amazon-refund-check.xyz/login',
    why: 'The address is not amazon.com, and a refund never needs your password and full card number typed into a texted link.',
    lesson: 'Type amazon.com yourself, or open the app. If a refund exists, it is already in the order.',
  },
]

export const guides: Guide[] = [
  {
    id: 'gift-cards',
    title: 'Gift cards and wire transfers',
    lede: 'Anyone who tells you to pay a bill, a fine, or a bail with gift cards is running a scam.',
    signs: [
      'The payment must be Apple, Google Play, Steam, or another gift card.',
      'They want the numbers off the back of the card, a wire, or a crypto transfer.',
      'They stay on the phone while you drive to the store.',
    ],
    actions: [
      'Stop. Gift cards are for presents, not for debts.',
      'Hang up even if they told you not to.',
      'If you already read them the codes, call the card company and your bank from numbers you look up yourself.',
    ],
  },
  {
    id: 'delivery',
    title: 'Fake delivery texts',
    lede: 'A package “on hold” until you pay a small fee is one of the most common texts people get.',
    signs: [
      'USPS, UPS, FedEx, or DHL is named, but the link is a different site.',
      'The fee is tiny, often under $3, so it feels silly to question.',
      'There is a same-day deadline.',
    ],
    actions: [
      'Do not tap the link.',
      'Open the shopping or shipping app you already use, and look up the tracking number there.',
      'If you are not expecting a package, you can ignore the text.',
    ],
  },
  {
    id: 'codes',
    title: 'Codes, passwords, and bank alerts',
    lede: 'The text that says “we just sent you a code” is often the thief, not the bank.',
    signs: [
      'Someone asks you to read a verification code out loud or text it back.',
      'A “fraud department” wants your password to unlock the account.',
      'The message says not to call the number on your card.',
    ],
    actions: [
      'Do not share the code. The person who has it can log in as you.',
      'Open the official app, or call the number printed on the card.',
      'If you already shared a code, change the password and call the bank.',
    ],
  },
  {
    id: 'tax',
    title: 'Tax and government impersonation',
    lede: 'Scammers pretend to be the tax office because the threat of trouble makes people pay quickly.',
    signs: [
      'A surprise call or text says you owe money and must pay today.',
      'They want gift cards, crypto, or a wire, not a normal tax payment.',
      'They threaten arrest, a lawsuit, or officers at the door.',
    ],
    actions: [
      'Hang up. Real tax notices arrive by mail and do not demand gift cards.',
      'Check any real account you already have with the agency by signing in yourself.',
      'Talk to someone you trust before you pay a stranger.',
    ],
  },
  {
    id: 'tech',
    title: 'Tech support scares',
    lede: 'A popup, text, or call that says your computer is infected and you must call now is the scam.',
    signs: [
      'They claim to be Microsoft, Apple, or “the security team.”',
      'They want you to install AnyDesk, TeamViewer, or another remote-control tool.',
      'They ask for your password so they can “sign in and fix it.”',
    ],
    actions: [
      'Close the popup. Do not call the number on the screen.',
      'Use the security settings already on the phone or computer.',
      'If you let someone control the device, disconnect from the internet and get help from a person you know.',
    ],
  },
  {
    id: 'jobs',
    title: 'Jobs that pay too well',
    lede: 'A stranger who hires you on the spot, then asks you to buy equipment, is not an employer.',
    signs: [
      'The pay is high and the message says no experience is needed.',
      'You must buy a laptop, pay a training fee, or cash a check they sent.',
      'The interview happened only in text.',
    ],
    actions: [
      'Do not spend your own money for the job.',
      'Look up the company and apply on the site you found yourself.',
      'A check that you are told to deposit and then send part back is a fake-check scam.',
    ],
  },
  {
    id: 'crypto',
    title: 'Crypto and investment promises',
    lede: 'Guaranteed profits, a secret platform, and an “account manager” who found you are a setup.',
    signs: [
      'They promise a steady percent every day.',
      'They tell you not to mention it to your bank.',
      'They ask for your seed phrase or for a deposit to a personal wallet.',
    ],
    actions: [
      'Do not send coins and do not share a seed phrase. A seed phrase is the wallet.',
      'If a stranger guided you into an investment app, stop adding money.',
      'Tell your bank if you already sent funds, even if the other person said not to.',
    ],
  },
  {
    id: 'family',
    title: 'Prizes, refunds, and family emergencies',
    lede: 'Some scams offer you money. Others say someone you love is in trouble. Both end with a payment.',
    signs: [
      'You won a contest you do not remember entering, and a fee unlocks it.',
      'A refund needs your password or a new link.',
      'A relative texts from a new number and begs you not to call anyone else.',
    ],
    actions: [
      'Call the relative on the number you already have saved.',
      'For a refund or a prize, open the store the way you usually do. Do not use the link.',
      'Ask a second person in the family before you buy cards or send cash.',
    ],
  },
]

export function quizById(id: string): QuizItem | undefined {
  return quizItems.find((item) => item.id === id)
}
