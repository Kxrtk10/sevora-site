/* The same studio, said in a different voice for every style.
   what: one line that says what we do.  auto: automation explained in plain words.  ai: one line per demo, in the order of TRY in core.js.
   own: one line each for ClinicFlow, Astra, FuelFlow.  film: the "watch this first" card (at: the moment of the scroll film it appears, just after the opening). Only styles whose film is dressed in agents/skins.js have one.  q: a line to remember.  show: the six things the film puts on display. */
export const WORDS = {
  quiet: { // bold statements
    what: 'AI helpers, websites and products for any business.',
    auto: ['Automation is a washing machine.', 'You press a button. It does the work. You live your life. We do that for your calls, your orders and your bills.'],
    ai: ['Helpers. Try one.', 'Four AI voices answer every call. Every one.', 'Eight AI helpers run your day. You say yes or no.', 'See what you could win and lose. Then choose.', 'Finds people who need you. Writes to them. You approve.', 'Practise on an AI customer. Fail here, not there.', 'Picks up at 2 AM. Books the visit. You sleep.'],
    web: 'Websites. Walk in.', mine: 'Products. Ours.',
    own: ['A clinic queue that moves.', 'Every student learns differently. So it teaches differently.', 'Eat, sleep and feel better. One small habit at a time.'],
    q: 'Busy is not the same as useful.', show: ['phone', 'tessera', 'astra', 'house', 'atelier', 'fuelflow']
  },
  press: { // a newspaper with a dry sense of humour
    what: 'AI helpers, websites and products for any business.',
    auto: ['Explained: what on earth is automation?', 'It is when small jobs finish themselves, the way a washing machine does the washing. Our AI helpers do it with phone calls, orders and bills. Experts call it technology. Owners call it dinner with the family.'],
    ai: ['Six workers seek employment', 'Four AI voices. Will answer your phone day and night, without sighing.', 'Eight AI helpers. Will run a whole day, and trouble you only with the big questions.', 'Will tell you the good news and the bad news before you decide.', 'Will find people who need you, and write letters worth opening.', 'Difficult AI customer, available for sales practice. Does not bite.', 'Night shift preferred. Books visits at 2 AM. Needs no coffee.'],
    web: 'Six places to visit this weekend', mine: 'Made in our own workshop',
    own: ['For clinics that would like the queue to move, please.', 'A tutor that spots what you don’t know, and is nice about it.', 'Refuses to make anyone feel guilty about dessert.'],
    q: 'Late edition: the small jobs did themselves.', show: ['arete', 'phone', 'clinicflow', 'kaapi', 'scales', 'astra']
  },
  loud: { // Gen Z
    film: { at: .128, h: 'Watch this first', p: 'What AI helpers actually do. Tiny robots, 60 seconds, zero boring bits.', go: 'Play it', no: 'Nah, skip' },
    what: 'AI that does the boring stuff. Websites that go hard. Apps we built ourselves.',
    auto: ['Automation, but make it make sense', 'You know how the washing machine does your laundry while you scroll? Same energy, but for your calls, orders and bills. You tap yes. It does the rest.'],
    ai: ['Go on, press one!', 'Four AI voices on the phone. “Sorry, missed your call” is so last year.', 'Eight AI helpers run your whole day. You tap yes or no. Soft life unlocked.', 'Overthinking again? It shows the good, the bad and the worst. Now pick.', 'Finds people who actually need you. Zero “hope this finds you well” energy.', 'Get roasted by an AI customer in private, not by a real one in the meeting.', 'It’s 2 AM. You’re asleep. It’s booking customers. Iconic.'],
    web: 'Websites with main character energy', mine: 'We made these. Yes, us.',
    own: ['Clinic queues that actually move. Wild concept.', 'The tutor who gets that you don’t get it. Zero judgement.', 'Food, sleep, vibe check. One tiny habit at a time. No guilt trips.'],
    q: 'Rest is productive. Let the robots do the grind.', show: ['phone', 'arete', 'astra', 'house', 'halcyon', 'fuelflow']
  },
  noir: { // a late-night film
    what: 'AI helpers, websites and products for any business.',
    auto: ['What automation means, after dark', 'You lock up and go home. The small jobs don’t wait for morning. A helper answers, books and writes it all down, and you read it with your coffee.'],
    ai: ['Six lights are already on', 'The phone rings in an empty shop. One of four AI voices picks up.', 'Eight AI helpers. One long day. You only say yes or no.', 'Every choice has a shadow. See the gain and the risk before you decide.', 'Somewhere, someone needs you. It finds them, and writes the first line.', 'Face the hardest customer first. This one is only an AI.', '2 AM. Everyone is asleep. It books the visit anyway.'],
    web: 'Six rooms, each with its own light', mine: 'Three ideas that kept us awake',
    own: ['For the waiting room that never empties. It keeps the queue moving.', 'For the student still up at midnight. It finds the part they’re stuck on.', 'For the body that carried you through today. One small kindness at a time.'],
    q: 'The light stays on. You don’t have to.', show: ['phone', 'tessera', 'astra', 'scales', 'aligna', 'fuelflow']
  },
  kyoto: { // calm, craft, patience
    what: 'AI helpers, websites and products, made with care.',
    auto: ['Let the water carry it', 'A water wheel turns all day, and nobody has to push it. Automation is the same idea. The small jobs keep moving by themselves, and your hands are free for the work you love.'],
    ai: ['Six doors, all open', 'Four AI voices greet every caller, and lead each one to the right door.', 'Eight AI helpers, each with one small task, done well.', 'Look at both sides before you lift the stone: what you gain, what you risk.', 'It finds the people who need you, then writes to them with care.', 'Even a master practises. Try selling to an AI customer first.', 'The lantern stays lit. It answers at 2 AM and books the visit.'],
    web: 'Six gates. Walk through any.', mine: 'Three things on our workbench',
    own: ['Even a waiting room can be calm. It keeps every patient moving.', 'No two students grow the same way. It watches first, then teaches.', 'One small habit, every day. That is enough.'],
    q: 'Do one thing well. Then do it again tomorrow.', show: ['kaapi', 'house', 'clinicflow', 'phone', 'atelier', 'astra']
  },
  tide: { // explorers
    what: 'AI helpers, websites and products for whatever comes next.',
    auto: ['Autopilot, for a business', 'A pilot doesn’t hold the controls for the whole flight. Autopilot keeps the plane steady, and the pilot makes the big calls. We build that for your phone, your orders and your bills.'],
    ai: ['Six places to land', 'Mission control for your phone. Four AI voices, every call answered.', 'Autopilot for your day. Eight AI helpers fly, and you stay captain.', 'See two futures before you pick one: the good one and the bad one.', 'Scans the horizon for people who need you, then writes to say hello.', 'A flight simulator for selling. Crash here, not out there.', 'Awake when your side of the planet isn’t. Books visits at 2 AM.'],
    web: 'Six worlds to land on', mine: 'Three things we’re getting ready to launch',
    own: ['Traffic control for a busy clinic. Everyone lands on time.', 'A tutor that changes course when a student gets stuck.', 'Food, sleep and mood on one small dashboard.'],
    q: 'The future is just a Tuesday you got ready for.', show: ['phone', 'halcyon', 'fuelflow', 'growth', 'tessera', 'astra']
  }
};
