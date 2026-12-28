/* What the drills are made of. Change anything here and the drills pick it up. */

/* ---------- sources ---------- */

const OUTLETS = {
  news: [
    "BBC", "New York Times", "Associated Press", "Reuters", "The Guardian",
    "The Economist", "Al Jazeera", "Politico", "Financial Times", "Washington Post",
    "Wall Street Journal", "NPR", "The Diplomat", "Foreign Policy", "Bloomberg",
    "Deutsche Welle", "South China Morning Post", "Nikkei Asia"
  ],
  tanks: [
    "Brookings Institution", "Cato Institute", "Council on Foreign Relations", "Center for Strategic and International Studies", "Chatham House",
    "Carnegie Endowment", "Atlantic Council", "RAND Corporation", "International Crisis Group", "Wilson Center"
  ],
  other: [
    "ACLU", "Stanford University", "Harvard University", "Human Rights Watch", "Amnesty International",
    "Congressional Research Service", "World Bank", "International Monetary Fund", "London School of Economics", "UNHCR"
  ]
};

/* Short names that count as right when someone types them. The first is the full name. */
const SHORT_NAMES = [
  ["new york times", "nyt", "ny times"],
  ["bbc", "bbc news"],
  ["associated press", "ap", "ap news"],
  ["washington post", "wapo"],
  ["wall street journal", "wsj"],
  ["financial times", "ft"],
  ["deutsche welle", "dw"],
  ["south china morning post", "scmp"],
  ["council on foreign relations", "cfr"],
  ["center for strategic and international studies", "csis"],
  ["european council on foreign relations", "ecfr"],
  ["international institute for strategic studies", "iiss"],
  ["london school of economics", "lse"],
  ["human rights watch", "hrw"],
  ["international monetary fund", "imf"],
  ["congressional research service", "crs"],
  ["european central bank", "ecb"],
  ["international rescue committee", "irc"],
  ["brookings institution", "brookings"],
  ["cato institute", "cato"],
  ["rand corporation", "rand"],
  ["carnegie endowment", "carnegie endowment for international peace", "carnegie"],
  ["unhcr", "un refugee agency"],
  ["stanford university", "stanford"],
  ["harvard university", "harvard"],
  ["princeton university", "princeton"],
  ["international trade administration", "ita"],
  ["npr", "national public radio"]
];

/* Sources from NSDA final rounds, as the speakers said them: [name, month, day, year].
   0 means the speaker didn't give that part. */
const FINALS = {
  "Climate displacement": [
    ["International Migration Association",6,0,2026],["Human Rights Watch",9,0,2025],["The Guardian",10,0,2025],
    ["Carnegie Endowment for International Peace",9,0,2025],["Princeton University",10,0,2025],
    ["Georgetown Journal of International Affairs",12,0,2025],["International Meteorological Association",1,0,2026],["Global Affairs",6,0,2026]],
  "India’s alliances": [
    ["New Indian Express",6,0,2026],["Center for Energy and Clean Air Policy",5,0,2026],["Politico",5,7,2026],
    ["Center for Strategic and International Studies",1,20,2026],["The Guardian",3,26,2026],["Chatham House",3,0,2026],["Modern Diplomacy",1,23,2026]],
  "The EU and China": [
    ["The Economist",6,0,2026],["European Central Bank",1,0,2026],["Atlantic Council",4,0,2026],["European Council on Foreign Relations",6,0,2025],
    ["Politico",6,7,2026],["International Institute for Strategic Studies",1,0,2026],["International Magnesium Association",3,0,2026]],
  "Japan’s military": [
    ["Associated Press",6,0,2026],["International Institute for Strategic Studies",7,0,2025],["DSA",12,0,2025],["Newsweek",7,0,2025],
    ["Naval News",2,17,2026],["The Diplomat",2,12,2026],["BBC News",11,0,2025]],
  "People displaced by conflict": [
    ["International Rescue Committee",6,10,2026],["Amnesty International",6,0,2026],["London School of Economics",3,25,2026],
    ["Council on Foreign Relations",8,12,2025],["UNHCR",0,0,2026],["ReliefWeb",6,12,2026],["Human Rights Watch",4,17,2025]],
  "Unity in Southeast Asia": [
    ["Asia News Network",6,10,2026],["Institute for Strategic and International Studies",5,22,2025],["Vietnam Ministry of Foreign Affairs",3,0,2026],
    ["The Diplomat",6,4,2026],["DHL",9,0,2025],["Vietnam News",2,0,2026],["International Trade Administration",4,23,2026],["Vietnam Briefing",3,0,2026]]
};

/* ---------- verbs ----------
   verb | what it means | three ways to finish "The BBC [verb] ..." */

const VERB_TEXT = `
# Neutral / Informative
notes|points out a fact|that grain prices have climbed for three straight months|that fewer than half of the pledged funds have arrived|that this is the third such summit in two years
reports|relays new facts|that thousands of residents have fled the border region|that inflation has cooled to its lowest level since the pandemic|that talks resumed quietly last week
states|says plainly|that the agreement has no enforcement mechanism|that the country imports most of its fuel|that the deadline will not be extended
observes|remarks on something seen|that voters are increasingly skeptical of foreign aid|that both capitals have softened their rhetoric|that smaller states are hedging between the two powers
mentions|brings up briefly|that a second round of sanctions is already under discussion|that neighboring states were never consulted|that the proposal has quietly stalled
details|gives the specifics|how the new tariffs will hit farmers first|the exact route that smuggled oil takes to market|a five-step plan to rebuild the power grid
recounts|retells events|how a routine protest spiraled into a national crisis|the months of failed negotiations that led here|the night the ceasefire collapsed
describes|paints a picture|a health system on the brink of collapse|how families now ration clean water|the standoff as the tensest in a decade
documents|records with evidence|a sharp rise in attacks on aid convoys|how censorship has spread to private messaging|more than two hundred violations of the truce
chronicles|traces events over time|the slow unraveling of the trade pact|two decades of stalled economic growth|how a local drought became a regional emergency
delineates|marks out precisely|where military aid ends and direct involvement begins|three distinct paths the crisis could take|the limits of what the treaty actually requires
outlines|sketches the main points|three reforms that could stabilize the currency|the steps needed to restart peace talks|how the alliance plans to expand over the next decade
enumerates|lists one by one|four reasons the sanctions have failed|the concessions each side would need to make|every pledge the government has yet to keep
# Analytical / Explanatory
analyzes|studies the parts closely|why the reform failed to attract foreign investment|the incentives driving both governments|how the election reshaped the coalition
evaluates|judges the worth of something|whether the aid package is actually reaching civilians|the success of last year’s climate pledges|which of the three proposals is most realistic
examines|looks carefully into|how debt is limiting the government’s choices|the roots of the migration surge|why young voters are turning away from both parties
assesses|weighs the situation|the risk of a wider regional war as unusually high|how much leverage the bloc really holds|the damage the strikes have done to the economy
interprets|explains what something means|the troop movements as a signal rather than a threat|the vote as a rebuke of the ruling party|the silence from the capital as quiet approval
breaks down|simplifies into pieces|exactly how the trade deficit grew so large|the new law section by section|who gains and who loses from the currency swap
explores|investigates possibilities|what a post-oil economy might look like for the region|why smaller nations are joining new trade blocs|whether regional courts could fill the gap
dissects|takes apart in sharp detail|the flaws in the current ceasefire framework|why the subsidies mostly benefit large firms|the government’s claim of record growth
decodes|reveals hidden meaning|the diplomatic language buried in the joint statement|what the central bank’s cautious wording really signals|the strategy behind the sudden military parade
elucidates|makes something obscure clear|why a distant shipping lane matters to American shoppers|the link between water shortages and political unrest|how debt traps actually take hold
clarifies|clears up confusion|that the pause applies only to new tariffs|that the troops are there to train and not to fight|what the court ruling does and does not allow
problematizes|treats an accepted idea as a problem|the assumption that more aid always means more stability|the idea that economic ties alone prevent war|the way the law defines who counts as a refugee
quantifies|puts a number on it|the cost of the blockade at nearly two billion dollars a month|the funding gap at roughly forty percent|the displacement at over a million people this year
qualifies|adds a limit or caveat|its optimism, warning that the gains could easily reverse|the claim of progress by noting that rural areas lag behind|its support, backing the plan only if oversight is added
extrapolates|projects from known data|from current trends that water demand will outstrip supply|from past sanctions that this round will take years to bite|that, at this pace, reserves will run dry within eighteen months
# Persuasive / Emphasizing
concludes|reaches a final judgment|that only a negotiated settlement can end the fighting|that the policy has done more harm than good|that the window for reform is closing
contends|argues a position|that tariffs alone will not bring factories home|that the alliance has outgrown its original mission|that debt relief is the cheapest path to stability
asserts|states with confidence|that the region cannot afford another lost decade|that the government has the power to act today|that deterrence is already working
affirms|confirms as true|that civilian access to aid remains a legal obligation|what economists have long suspected about the subsidies|that the partnership is still intact
suggests|offers an idea gently|that a regional insurance fund could soften the blow|that backchannel talks may be the best option|that the decline is tied to weak investment
demonstrates|proves with evidence|that targeted cash transfers reduce child hunger|that early warning systems save lives|that the sanctions have been widely evaded
highlights|draws attention to|the widening gap between promises and delivery|the one sector still growing despite the crisis|how few countries have ratified the agreement
emphasizes|stresses as important|that any deal must include verification|the urgency of acting before the monsoon season|that local leaders need a seat at the table
underlines|stresses a point|the need for a coordinated response|just how dependent the bloc is on a single supplier|that time is running short
underscores|shows how important something is|the fragility of the current truce|why supply chain diversity matters|that no single nation can solve this alone
reinforces|adds strength to a point|this concern, finding the same pattern across three continents|the case for investing in local manufacturing|the view that the status quo is unsustainable
bolsters|strengthens a claim|this argument with new data from border provinces|the case that trade integration reduces conflict|these findings, showing similar results in neighboring states
fortifies|makes an argument stronger|this point with evidence from the last financial crisis|the argument for a permanent monitoring body|the claim with a survey of ten thousand households
supports|backs up|this view, citing a steady fall in foreign investment|the call for a phased withdrawal|a stronger role for regional courts
sustains|upholds or keeps an argument going|this line of argument with fresh evidence from the field|the position that engagement beats isolation|its earlier warning, pointing to new satellite images
secures|locks in support for a point (rare)|this argument with hard numbers from the finance ministry|the case for reform with testimony from local officials|its conclusion with a decade of trade data
defends|argues against criticism|the deal as imperfect but necessary|the central bank’s decision to raise rates|its method against government objections
advocates|publicly recommends|for expanding emergency visas|a ban on exporting surveillance tools|for tying future aid to anti-corruption benchmarks
amplifies|makes a message louder|the concerns first raised by local aid workers|calls for an independent investigation|a warning that smaller states have voiced for years
# Cautionary / Critical
warns|flags a danger ahead|that a single failed harvest could trigger famine|that the conflict could spill across the border|of a debt crisis arriving as early as next year
cautions|urges care|that early optimism may be premature|against reading too much into one month of data|that rushing the withdrawal would invite chaos
admonishes|scolds and urges to do better|world leaders for ignoring the early signs|the council for delaying yet another vote|both governments to put civilians first
criticizes|finds fault with|the plan for leaving rural communities behind|the slow pace of humanitarian funding|lawmakers for writing a law with no teeth
disputes|argues a claim is false|the official casualty count|the claim that the border is fully secure|that the economy has truly recovered
challenges|calls into question and pushes back|the idea that sanctions change behavior|the government to publish its own figures|the assumption that growth will trickle down
questions|raises doubt about|whether the ceasefire can survive the winter|the timing of the surprise election|who will actually pay for reconstruction
rebukes|sharply reprimands|the ministry for suppressing independent audits|both parties for walking away from talks|the bloc for putting trade ahead of rights
rejects|refuses to accept|the notion that the crisis is purely economic|the official explanation for the blackout|calls for a military solution
# Forward-Looking / Predictive
forecasts|predicts using data|that growth will slow to two percent next year|a sharp rise in energy prices this winter|that displacement will double by mid-century
projects|calculates a future figure|that the population will peak within thirty years|a funding shortfall of five billion dollars|that exports will fall by a fifth under the new tariffs
anticipates|expects and gets ready for|a new wave of migration if the drought continues|that both sides will return to the table by spring|fierce pushback from domestic industry
envisions|imagines a possible future|a shared regional power grid by the end of the decade|a security pact that includes former rivals|a future where small states trade as one bloc
predicts|says what will happen|that the coalition will fracture before the next election|that the pause in fighting will not hold|a surge in cyberattacks around the vote
expects|considers likely|interest rates to stay high through next year|that negotiations will drag into the summer|the court to rule against the government
speculates|guesses without firm proof|that the reshuffle may signal a change in foreign policy|that private talks are already underway|about who could succeed the aging leader
estimates|gives an approximate figure|that rebuilding will cost over four hundred billion dollars|that one in five households now skips meals|the illicit trade to be worth billions each year
foresees|sees something coming|a prolonged stalemate rather than a clear victory|that water will become the next flashpoint|a slow but steady return of investors
`;

/* ---------- voices ---------- */

const VOICES = {
  upset: { name: "Upset", how: "Bring your eyebrows toward the center. Slow down and raise your voice. You’re disappointed, not angry.", use: "When a government does nothing, or someone behaves badly.", line: "I am disappointed in what has happened." },
  sadness: { name: "Sadness", how: "Go slower, lower and a little quieter. Pause more than feels natural.", use: "When you describe what a problem does to people: war, death, poverty.", line: "I can’t believe that this has been allowed to happen." },
  informative: { name: "Informative", how: "Keep it even and steady, like someone reading the news.", use: "For background in your introduction, or before the main part of a point.", line: "This is what’s happening." },
  hopeful: { name: "Hopeful", how: "Smile slightly, open your eyes and stand up straighter. A bit faster and a bit higher.", use: "For what could happen next. It’s a good way to end a point or a speech.", line: "If this happens, lives could be saved." },
  excited: { name: "Excited", how: "Raise your pitch and let yourself smile.", use: "For good news about what’s happening now.", line: "This event is revolutionizing what we do." },
  persuasive: { name: "Persuasive", how: "Narrow your eyes and focus. Sound like a debater explaining why they’re right.", use: "For your answer, your reasoning and why it matters.", line: "I just told you how important this is, and I know why this is so important." },
  ridicule: { name: "Ridicule", how: "Press your lips into a small smile, raise your eyebrows, and slow down so the silly part sinks in.", use: "For an attention-getter, or when a politician says something foolish.", line: "I can’t believe this happened. Why would anyone want this?" }
};

/* Sentences that work in any of the seven voices. */
const LINES = [
  "The city council voted on it last night, and nobody in the room said a word.",
  "In one year, everything about this town is going to look different.",
  "They built the bridge, and then they closed the road that leads to it.",
  "Three hundred people showed up, and only ten of them got a seat.",
  "The government has known about this for twenty years.",
  "Tomorrow morning, four thousand students will walk into that building.",
  "The president looked at the plan and said it was good enough.",
  "For the first time in a decade, the factory has turned its lights back on.",
  "One phone call would have changed the whole story.",
  "The company promised that it would never happen again.",
  "By the end of this decade, there may be no ice left to measure.",
  "He read the report, closed the folder, and went to lunch.",
  "Every one of those families was told to wait.",
  "This is the biggest change to the law in fifty years."
];

/* Practice speeches. Each passage starts with the voice that fits it best.
   The town, the people and the numbers in all but the last one are made up. */
const SCRIPTS = [
  {
    title: "Should Alder Falls close its library?",
    passages: [
      ["ridicule", "Last month, the mayor of Alder Falls found a clever way to save money on books. He suggested that people buy their own. He said this while standing in front of a library, holding a coffee that the city had paid for."],
      ["informative", "Here’s the background. Alder Falls has one public library. It opened in 1961, it employs nine people, and it costs the city about four hundred thousand dollars a year. In March, the council put it on a list of six buildings that could close."],
      ["persuasive", "So we have to ask: should Alder Falls close its library? The answer is no, for two reasons. The library does work that nothing else in town does, and closing it would barely save a thing."],
      ["informative", "Start with who uses it. On a normal weekday, about three hundred people come through the door. Some of them want a novel. Most of them want a computer, a printer, or a quiet table where nobody asks them to buy something."],
      ["sadness", "Rosa Delgado is seventy-four. Her husband died in the winter, and her apartment is very quiet now. She walks to the library every morning. She told the council that some weeks, the librarian is the only person who says her name."],
      ["upset", "The council heard that story. Then it moved on to the next item in under a minute. Nobody asked her a question. Nobody asked where she would go. These are the people she voted for, and they couldn’t find sixty seconds."],
      ["persuasive", "And the savings don’t hold up. Four hundred thousand dollars is less than one percent of the city’s budget. The building would still need heat, insurance and a roof, because an empty building falls apart faster than a full one."],
      ["excited", "Meanwhile, look at what’s happening inside. The Saturday coding class started with four kids. It has fifty-two now, and there’s a waiting list. Two of them just built the app that the town uses to report broken streetlights."],
      ["hopeful", "So picture this place in ten years. It could have a new roof, a second classroom, and Rosa teaching a table of eight-year-olds to play chess. All it takes is a council that decides a town should have one room that belongs to everybody."]
    ]
  },
  {
    title: "Can Harlow Bay survive the next flood?",
    passages: [
      ["ridicule", "After the last flood, the city of Harlow Bay took bold action. It put up a sign. The sign says “Caution: Floods.” It was installed right by the river, where, two weeks later, it floated away."],
      ["informative", "Harlow Bay sits where two rivers meet the sea. Eleven thousand people live there, and about a third of the homes are less than six feet above the water. The town has flooded four times in the past nine years."],
      ["persuasive", "Can Harlow Bay survive the next one? The answer is yes, but only if it stops rebuilding the same way. Every flood has hit the same streets, and after every flood, the town has put the same houses back in the same places."],
      ["sadness", "Water comes in quietly. It’s under the door before you wake up. In the last flood, the Okafor family carried two children and a dog up to the roof, and they sat there for nine hours, in the dark, listening to the house move."],
      ["upset", "The state had set aside money to raise those homes. It had been sitting in an account for three years. The forms were never sent out. When reporters asked why, the office said that it was still deciding who should be in charge of the forms."],
      ["informative", "There are two ways to protect a town like this one. You can hold the water back with walls and gates. Or you can move the homes that are most at risk, and turn that land into marsh, which soaks up the water like a sponge."],
      ["persuasive", "The second way is better, and here’s why. A wall works until the day that the water is higher than the wall. A marsh doesn’t have that day. It costs less, it repairs itself, and nobody has to remember to close a gate."],
      ["excited", "And it’s already working. One street over, forty families took the offer and moved uphill together. They kept their neighbors, they kept their school, and this spring, when the river rose again, every single one of them slept through it."],
      ["hopeful", "The river will rise again. But the next time it does, it could find grass instead of bedrooms. Children in Harlow Bay could grow up thinking of a flood as something you watch from the hill, and then go home and have dinner."]
    ]
  },
  {
    title: "Should the school day start later?",
    passages: [
      ["ridicule", "At Westmore High, first period starts at 7:20 in the morning. The subject is driver’s education. So the plan is to take teenagers who are barely conscious, and hand them the keys to a car."],
      ["informative", "Westmore set that schedule in 1988. The reason was buses. The district had thirty of them, and it needed each one to make three trips every morning. High schools went first, because older students could wait at a stop in the dark."],
      ["persuasive", "Should Westmore start later? The answer is yes. A school’s job is to teach, and you can’t teach someone who is asleep. The current schedule was built for the buses, and it’s time to build one for the students."],
      ["informative", "Teenagers’ bodies run on a later clock than adults’ do. Most of them don’t get sleepy until around eleven at night. If you have to be on a bus at 6:30, you can go to bed as early as you like, and you’ll still be short on sleep."],
      ["upset", "The school board has known this for years. It has paid for two studies and read them both. Then it voted to pay for a third. Students asked for one extra hour of sleep, and they got another binder on a shelf."],
      ["sadness", "Maya was a junior who worked closing shifts to help with rent. She slept about five hours a night. Her grades slipped, and then she stopped raising her hand, and then one week her chair was empty. She never came back for it."],
      ["excited", "Now look at the middle school across town. It moved its start time to nine this fall. Fewer students are late, the nurse’s office is quieter, and teachers say that for the first time, somebody answers a question before ten in the morning!"],
      ["hopeful", "Westmore could be next. One new bus schedule, and a thousand students could walk in awake. Imagine a first period where people argue about the reading, because they did it, and they remember it, and they have the energy to care."]
    ]
  },
  {
    title: "Will the night bus save downtown Carrow?",
    passages: [
      ["ridicule", "The city of Carrow has a bus system with a motto: “We’ll get you there.” It says nothing about getting you back. The last bus leaves downtown at 6:10 in the evening, which is ten minutes after most restaurants open."],
      ["informative", "In January, the city started a trial. Three buses now run until one in the morning, every night of the week. The trial costs about ninety thousand dollars a month, and in June, the council will decide whether to keep it."],
      ["persuasive", "Will it save downtown? The answer is yes, because downtown was never short of customers. It was short of ways to get them home. If you fix the ride, you fix the restaurants, the theater and the jobs that go with them."],
      ["sadness", "Before this winter, Luis washed dishes until eleven and then walked home. It’s five miles, along a road with no sidewalk. His manager used to wait by the phone until he texted. One night in November, the text came three hours late."],
      ["upset", "The city had been told about that road. Workers wrote letters. They came to meetings on their one night off. And year after year, the answer was the same: there isn’t enough demand. Nobody rides a bus that doesn’t exist."],
      ["excited", "Then the buses started running, and people got on! Forty riders the first night. Two hundred by the end of the month. The bakery added an evening shift. The old movie theater is open on weeknights again, for the first time in years!"],
      ["persuasive", "Some people say ninety thousand dollars is too much. Compare it with the other choice. An empty downtown pays no taxes, and every shop that closes makes the next one easier to lose. The bus costs money. So does doing nothing."],
      ["hopeful", "In June, seven people will vote. If four of them say yes, a dishwasher gets home safely, a theater keeps its lights on, and a kid in Carrow grows up thinking that downtown is where you go at night. Four votes could do all of that."]
    ]
  },
  {
    title: "Does the U.S. have a cost-of-living crisis?",
    real: true,
    passages: [
      ["ridicule", "The government’s latest inflation report had good news. In November, gas got 8.6 percent cheaper. The bad news is where people drove, which was to the grocery store. One cheap tank of gas doesn’t make up for a year of expensive everything else."],
      ["informative", "According to the Bureau of Labor Statistics on December 10th, prices rose 3.7 percent over the past year. Hourly pay didn’t keep up, so the average worker can buy a little less than they could last fall."],
      ["persuasive", "So we have to ask: Does the U.S. have a cost-of-living crisis? The answer is yes, for three reasons. Pay is falling behind prices, rent is taking too much of it, and families are borrowing to cover the difference."],
      ["informative", "Say you make 20 dollars an hour and you get a 3 percent raise. That’s 60 cents. But with prices up 3.7 percent, you needed 74 cents just to stay where you were."],
      ["upset", "You got a raise, and you can buy less than you could before it. We usually think a crisis is when people lose their jobs. But it’s also a crisis when they keep their jobs, work the same hours, and still fall behind."],
      ["sadness", "Rent is the one bill you can’t skip, because if you do, you lose your home. So people skip other things. They put off the dentist. They buy less food. They stop saving, and then one broken car turns into an emergency."],
      ["persuasive", "Borrowing isn’t always a bad sign. People borrow for a car or for college, and it can pay off later. But nobody gets ahead by putting groceries on a card. You eat the food this week, and you could still be paying for it next year."],
      ["sadness", "A country can have a growing economy and a crisis at the same time. You see the first one in the headlines. You see the second one in the grocery store, when someone picks something up, looks at the price, and puts it back."]
    ]
  }
];

/* Words that hint at a voice. Only used to guess a starting voice for a speech someone pastes in. */
const HINTS = {
  sadness: /\b(die[sd]?|dying|deaths?|dead|kill\w*|poverty|starv\w*|hunger|victims?|suffer\w*|lost|loses?|devastat\w*|grie\w*)\b/gi,
  upset: /\b(fail\w*|refus\w*|ignor\w*|inaction|corrupt\w*|neglect\w*|unfortunately|attack\w*|cuts?|crisis|worse|threat\w*)\b/gi,
  hopeful: /\b(could|future|solution|save[sd]?|ensur\w*|hope\w*|opportunit\w*|can finally|will be able|that way)\b/gi,
  excited: /\b(thankfully|breakthrough|success\w*|innovat\w*|revolution\w*|historic|first of its kind|incredible|amazing)\b/gi,
  persuasive: /\b(because|must|needs? to|therefore|that[’']s why|answer is|clearly|first(ly)?|second(ly)?|third(ly)?|reasons?)\b/gi,
  informative: /\b(explain\w*|report\w*|according|notes?|percent|billion|million|article|published|january|february|march|april|may|june|july|august|september|october|november|december)\b/gi,
  ridicule: /\b(jokes?|memes?|tiktok|honestly|silly|apparently|basically|genius|bold)\b/gi
};
