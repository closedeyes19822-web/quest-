const mcq = (id, prompt, options, answer, explain) => ({ id, prompt, options, answer, explain });
const cloze = (id, prompt, bank, answer, explain) => ({ id, prompt, options: bank, answer, explain });

const story1 = ['happier', 'climb', 'known', 'wonderful', 'believed', 'kingdom', 'correct', 'terrible', 'whenever', 'crawl', 'tall', 'perfect'];
const story3 = ['thought', 'different', 'experiments', 'leaped', 'planned', 'copied', 'ran', 'instead', 'tried', 'wanted', 'wondered', 'strapped'];
const story5 = ['freed', 'search', 'satisfied', 'words', 'granted', 'continued', 'saved', 'happy', 'alone', 'flooded', 'presented', 'ceased'];

export const verifiedWorksheets = [
  { number: 1, page: 5, type: 'cloze', title: 'The Happy Prince', difficulty: 'Warm-up', source: 'Original worksheet 1 · PDF page 5', directions: 'Use each word once only. Choose the word that completes the original story.', items: [
    cloze('1-1', 'A caterpillar (1) _____ along a branch.', story1, 'crawl', '“Crawl along a branch” describes the caterpillar’s movement.'),
    cloze('1-2', 'He thought his land was a (2) _____ place for such a happy prince.', story1, 'wonderful', 'The publisher key selects “wonderful” for this blank.'),
    cloze('1-3', 'It would be an even (3) _____ land if it had a real princess.', story1, 'happier', 'The comparison “even happier” is the correct comparative form.'),
    cloze('1-4', 'He wiped the water off his boots and stood up (4) _____.', story1, 'tall', '“Stand up tall” is the natural phrase here.'),
    cloze('1-5', 'His beetle Jeffrey would chirp (5) _____ they saw a princess.', story1, 'whenever', '“Whenever” means every time that they saw one.'),
    cloze('1-6', 'The many lily trees were (6) _____ to be the most beautiful in the world.', story1, 'known', '“Were known to be” is the phrasing selected by the printed answer key.'),
    cloze('1-7', 'He must find the (7) _____ princess to be his wife.', story1, 'perfect', 'The publisher key selects “perfect” to describe the princess he seeks.'),
    cloze('1-8', 'One day she would be queen of his enchanted (8) _____.', story1, 'kingdom', 'A queen rules a kingdom.'),
  ]},
  { number: 2, page: 6, type: 'mcq', title: 'Word Choice Trail', difficulty: 'Warm-up', source: 'Original worksheet 2 · PDF page 6', directions: 'Choose the most suitable answer, just as in the original worksheet.', items: [
    mcq('2-1', 'Jack has worked very hard and he really _____ the award.', ['deserves', 'fits', 'suits', 'claims'], 'deserves', 'To deserve an award is to have earned it.'),
    mcq('2-2', 'Janet turned green with _____ when she saw her father give her stepsister a diamond necklace.', ['anger', 'envy', 'pain', 'hatred'], 'envy', '“Green with envy” is the expression for feeling jealous.'),
    mcq('2-3', 'The _____ of a kangaroo is for holding her babies.', ['pocket', 'pouch', 'container', 'sac'], 'pouch', 'A kangaroo carries its young in a pouch.'),
    mcq('2-4', 'He shrugged his _____ to show that he did not know the answer.', ['hips', 'eyebrows', 'shoulders', 'wrists'], 'shoulders', 'Shrugging one’s shoulders expresses uncertainty.'),
    mcq('2-5', 'The father remained _____ although his daughter had begged him for a long time.', ['unmoved', 'undesirable', 'loveless', 'careless'], 'unmoved', '“Unmoved” means he was not persuaded.'),
    mcq('2-6', 'Mrs Chan cried so much that her eyes are _____.', ['flooded', 'chubby', 'swollen', 'bumpy'], 'swollen', 'Crying can make eyes swollen.'),
    mcq('2-7', 'Eat only _____ meat as fatty meat is unhealthy for us.', ['lean', 'thin', 'lanky', 'slim'], 'lean', 'Lean meat contains little fat.'),
    mcq('2-8', 'After singing the song, the singers gave a _____ and left the stage.', ['bow', 'dip', 'nod', 'bend'], 'bow', 'A bow is a formal gesture at the end of a performance.'),
    mcq('2-9', 'The police have found some _____ which they think will help them solve the mystery.', ['hints', 'guides', 'advice', 'clues'], 'clues', 'Clues are pieces of evidence that help solve a mystery.'),
    mcq('2-10', 'Rescuers and volunteers quickly gathered at the _____ of the explosion.', ['location', 'site', 'spot', 'area'], 'site', '“The site of the explosion” is the natural phrase.'),
  ]},
  { number: 3, page: 7, type: 'cloze', title: 'The First Flying Experiments', difficulty: 'Warm-up', source: 'Original worksheet 3 · PDF page 7', directions: 'Use each word once only. Complete the original passage.', items: [
    cloze('3-1', 'Humans watched flying creatures and (1) _____ to fly too.', story3, 'wanted', 'The sentence expresses what people hoped to do.'),
    cloze('3-2', 'But early flying (2) _____ took a while to get off the ground.', story3, 'experiments', 'Early attempts at flying were experiments.'),
    cloze('3-3', 'For their first attempts, people (3) _____ birds.', story3, 'copied', 'People copied the way birds flew.'),
    cloze('3-4', 'They built big feathered wings, (4) _____ them to their arms, and started flapping.', story3, 'strapped', 'To strap something on is to fasten it firmly.'),
    cloze('3-5', 'Wearing chicken-feather wings, John Damian (5) _____ off Stirling Castle.', story3, 'leaped', '“Leaped off” describes jumping from the castle.'),
    cloze('3-6', '(6) _____, he fell straight into a dung heap and broke his leg.', story3, 'instead', '“Instead” contrasts his intended flight with what happened.'),
    cloze('3-7', 'Damian (7) _____ he should have used eagle feathers.', story3, 'thought', '“Thought” fits the reported idea.'),
    cloze('3-8', 'Inventors have tried all kinds of (8) _____ designs and feathers.', story3, 'different', '“Different designs” means a variety of designs.'),
  ]},
  { number: 4, page: 8, type: 'mcq', title: 'Word Choice Trail', difficulty: 'Warm-up', source: 'Original worksheet 4 · PDF page 8', directions: 'Choose the most suitable answer from the original choices.', items: [
    mcq('4-1', 'Are there any _____ to help carry these tables?', ['pedestrians', 'commuters', 'volunteers', 'patriots'], 'volunteers', 'Volunteers offer to help.'),
    mcq('4-2', 'Part of the duties of the policemen is to _____ the streets.', ['scan', 'search', 'walk', 'patrol'], 'patrol', 'Police patrol streets to watch over an area.'),
    mcq('4-3', 'We were all told to _____ for the exercise.', ['turn in', 'turn up', 'turn off', 'turn out'], 'turn up', '“Turn up” means arrive or attend.'),
    mcq('4-4', 'The _____ has just given birth to a litter of pups.', ['lioness', 'cow', 'bitch', 'ewe'], 'bitch', 'A female dog is called a bitch.'),
    mcq('4-5', 'All this rubbish will be sent to the _____ to be burnt.', ['dockyard', 'dispensary', 'inn', 'incinerator'], 'incinerator', 'An incinerator burns waste.'),
    mcq('4-6', 'Swee Lian came in first in the swimming meet and we offered her our _____.', ['condolences', 'applause', 'congratulations', 'gratitude'], 'congratulations', 'Congratulate someone on an achievement.'),
    mcq('4-7', 'You may refer to the _____ to locate the various countries.', ['directory', 'dictionary', 'atlas', 'receipt'], 'atlas', 'An atlas is a book of maps.'),
    mcq('4-8', 'He hurled the glass at the wall and it broke into _____.', ['fragments', 'sections', 'pieces', 'fractions'], 'fragments', 'Fragments are small broken parts.'),
    mcq('4-9', 'I was crying sadly, so she walked up to _____ me.', ['praise', 'advise', 'abandon', 'console'], 'console', 'To console someone is to comfort them.'),
    mcq('4-10', 'As the house was being renovated, we had to send the clothes to the _____ to be washed.', ['lavatory', 'gallery', 'laboratory', 'laundry'], 'laundry', 'A laundry is a place that washes clothes.'),
  ]},
  { number: 5, page: 9, type: 'cloze', title: 'The Magic Porridge Pot', difficulty: 'Warm-up', source: 'Original worksheet 5 · PDF page 9', directions: 'Use each word once only. Complete the original story.', items: [
    cloze('5-1', 'There was a poor little girl who lived (1) _____ with her mother.', story5, 'alone', '“Lived alone” means without anyone else in the home.'),
    cloze('5-2', 'The child went into the forest in (2) _____ of food.', story5, 'search', '“In search of” means looking for.'),
    cloze('5-3', 'The old woman was sorry for her and (3) _____ her with a little pot.', story5, 'presented', 'To present someone with something is to give it to them.'),
    cloze('5-4', 'When she said, “Stop, little pot,” it (4) _____ to cook.', story5, 'ceased', '“Ceased” means stopped.'),
    cloze('5-5', 'From then on they were (5) _____ from their poverty and hunger.', story5, 'freed', 'The printed answer key selects “freed” from poverty and hunger.'),
    cloze('5-6', 'She ate the porridge until she was (6) _____.', story5, 'satisfied', 'Someone who has eaten enough is satisfied.'),
    cloze('5-7', 'She did not know the (7) _____ to make the pot stop.', story5, 'words', 'The story’s instructions depend on saying the right words.'),
    cloze('5-8', 'The whole house was (8) _____ with porridge.', story5, 'flooded', '“Flooded with” describes being filled or overwhelmed.'),
  ]},
  { number: 6, page: 10, type: 'mcq', title: 'Word Choice Trail', difficulty: 'Warm-up', source: 'Original worksheet 6 · PDF page 10', directions: 'Choose the most suitable answer from the original choices.', items: [
    mcq('6-1', 'Is there any _____ around here? My shoes need mending.', ['plumber', 'cobbler', 'seamstress', 'porter'], 'cobbler', 'A cobbler mends shoes.'),
    mcq('6-2', 'In a silent room even a _____ is considered loud.', ['scream', 'shout', 'groan', 'whisper'], 'whisper', 'A whisper sounds especially noticeable in a silent room.'),
    mcq('6-3', 'The discipline mistress is not very happy with the _____ of the pupils in our class.', ['mannerism', 'results', 'attendance', 'behaviour'], 'behaviour', 'Behaviour is the way pupils act.'),
    mcq('6-4', 'The results of the contest will be announced and the judges’ _____ is final.', ['opinion', 'view', 'verdict', 'decision'], 'decision', 'The printed answer key selects “decision” as the judges’ final ruling.'),
    mcq('6-5', 'She went back to the field to look for her purse and _____ it in a drain.', ['noticed', 'saw', 'found', 'sensed'], 'found', '“Found it” means she discovered the purse.'),
    mcq('6-6', 'Upon the death of the King, the 13-year-old prince _____ the throne.', ['climbed', 'scaled', 'ascended', 'occupied'], 'ascended', '“Ascended the throne” means became king.'),
    mcq('6-7', 'Mr Lim, the _____, always sells his pens and pencils more cheaply to pupils.', ['grocer', 'stationer', 'conductor', 'hawker'], 'stationer', 'A stationer sells stationery such as pens and pencils.'),
    mcq('6-8', 'We were told we must _____ no matter which school wins the match.', ['greet', 'welcome', 'salute', 'cheer'], 'cheer', 'Fans cheer for teams.'),
    mcq('6-9', 'You may place an order for the wreath from this _____.', ['fruiterer', 'designer', 'florist', 'grocer'], 'florist', 'A fruiterer sells fruit and may supply a fruit wreath.'),
    mcq('6-10', 'To mind one’s p’s and q’s means to mind one’s _____.', ['ways', 'habits', 'actions', 'manners'], 'manners', 'The expression means to be careful about one’s manners.'),
  ]},
];

export const workbook = {
  title: 'CASCO New 1000 Vocabulary · Book 4',
  worksheetCount: 110,
  pdfUrl: '/casco1000-vocabulary-4.pdf',
  firstWorksheetPdfPage: 5,
  lastWorksheetPdfPage: 114,
  answerKeyStartPdfPage: 115,
  knownWorksheets: verifiedWorksheets,
};

export const zones = Array.from({ length: 11 }, (_, index) => ({
  number: index + 1,
  title: ['Lilytree Glade', 'The Pouchwood Path', 'First Flight Ridge', 'Lantern Market', 'Porridge Hollow', 'Whispering Orchard', 'Atlas Falls', 'The Fragment Bridge', 'Verdict Vale', 'The Stationer’s Grove', 'The Last Page'][index],
  start: index * 10 + 1,
  end: index * 10 + 10,
}));
