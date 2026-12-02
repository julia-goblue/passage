// Everything the website shows lives in this file: the lily pads, cohorts,
// people, treks, and the program fee. Edit text here to change the site.

export const CITIES = ['New York', 'Chicago', 'Austin', 'Seattle', 'Boston', 'Los Angeles']

export const MAJORS = ['Business', 'Communications', 'Political Science', 'English', 'Economics', 'Something else']

export const YEARS = ['2025', '2026', '2027', '2028', 'Earlier']

export const NOTE_LIMIT = 300

// The premium fee for the Cohort Program. Only charged after someone is accepted.
export const PROGRAM_FEE = { price: '$149', unit: 'season' }

// Hop 1: the first row of lily pads.
export const MAJOR_PADS = [
  { id: 'Business', label: 'Business' },
  { id: 'Communications', label: 'Communications' },
  { id: 'Political Science', label: 'Poli Sci' },
  { id: 'English', label: 'English' },
  { id: 'Economics', label: 'Econ' },
  { id: 'Something else', label: 'Something else' },
]

// Hop 2: how you like to work. Each points at three cohorts for hop 3.
export const STYLES = [
  { id: 'people', label: 'With people', fits: ['connectors', 'civic', 'storytellers'] },
  { id: 'data', label: 'With data', fits: ['analysts', 'researchers', 'builders'] },
  { id: 'making', label: 'Making things', fits: ['storytellers', 'builders', 'researchers'] },
]

// Hop 3: the cohorts. Majors decide which cohorts show up first.
export const COHORTS = [
  {
    id: 'storytellers',
    name: 'The Storytellers',
    youre: 'You’re a Storyteller.',
    majors: ['Communications', 'English', 'Business'],
    oneLine: 'Brand and content jobs: write, post, see what landed, repeat.',
    roles: ['Content marketing', 'Social media', 'Brand coordinator'],
  },
  {
    id: 'connectors',
    name: 'The Connectors',
    youre: 'You’re a Connector.',
    majors: ['Business', 'Communications'],
    oneLine: 'Sales and partnership jobs: calls, follow-ups, and numbers to hit.',
    roles: ['Account executive', 'Partnerships', 'Customer success'],
  },
  {
    id: 'analysts',
    name: 'The Analysts',
    youre: 'You’re an Analyst.',
    majors: ['Economics', 'Business'],
    oneLine: 'Finance and consulting jobs: spreadsheets, slides, and long first years.',
    roles: ['Financial analyst', 'Consulting analyst', 'Data analyst'],
  },
  {
    id: 'civic',
    name: 'The Civic Track',
    youre: 'You’re on the Civic Track.',
    majors: ['Political Science', 'Economics', 'English'],
    oneLine: 'Policy and government jobs: memos, calls, and taking notes in big rooms.',
    roles: ['Legislative aide', 'Policy associate', 'Campaign staff'],
  },
  {
    id: 'builders',
    name: 'The Builders',
    youre: 'You’re a Builder.',
    majors: ['Business', 'Economics', 'Something else'],
    oneLine: 'Product and ops jobs: fix what’s stuck and get things shipped.',
    roles: ['Associate PM', 'Operations', 'Startup generalist'],
  },
  {
    id: 'researchers',
    name: 'The Researchers',
    youre: 'You’re a Researcher.',
    majors: ['English', 'Political Science', 'Communications'],
    oneLine: 'Research and editorial jobs: dig into a question, write up the answer.',
    roles: ['Research associate', 'UX researcher', 'Editorial assistant'],
  },
]

const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`

// People 1–5 years into their careers. Each takes a limited number of requests per week.
export const PEOPLE = [
  {
    id: 'priya',
    cohort: 'storytellers',
    name: 'Priya Raman',
    role: 'Content associate',
    company: 'Little Voice',
    classOf: 2023,
    tone: ['#f0d6cc', '#8d4c40'],
    photo: photo('photo-1531123897727-8f129e1688ce'),
    path: ['English major', 'Campus magazine', 'Social internship', 'Content associate'],
    day: ['Writes two posts and a newsletter a week', 'Checks what got read', 'Sits in on sales calls'],
    ask: 'Building a portfolio from class essays.',
    weeklyCap: 3,
    taken: 1,
  },
  {
    id: 'jonah',
    cohort: 'storytellers',
    name: 'Jonah Ellison',
    role: 'Brand coordinator',
    company: 'Marrow',
    classOf: 2022,
    tone: ['#e4d3c4', '#7a5644'],
    photo: photo('photo-1500648767791-00dcc994a43e'),
    path: ['Comms major', 'Retail job', 'Agency assistant', 'Brand coordinator'],
    day: ['Keeps three campaigns on schedule', 'Writes briefs for designers', 'Pitches rough ideas'],
    ask: 'Getting into an agency without a connection.',
    weeklyCap: 2,
    taken: 2,
  },
  {
    id: 'marcus',
    cohort: 'connectors',
    name: 'Marcus Hale',
    role: 'Account executive',
    company: 'Northwind',
    classOf: 2022,
    tone: ['#e6dccb', '#6a5438'],
    photo: photo('photo-1507003211169-0a1dd7228f2d'),
    path: ['Business major', 'Sales rep', 'Account executive'],
    day: ['Four to six customer calls a day', 'Same-day follow-ups', 'Tracks a monthly goal'],
    ask: 'What sales really pays, and how fast you move up.',
    weeklyCap: 4,
    taken: 1,
  },
  {
    id: 'camila',
    cohort: 'connectors',
    name: 'Camila Reyes',
    role: 'Partnerships associate',
    company: 'Sable',
    classOf: 2023,
    tone: ['#f0d8c8', '#a85b3c'],
    photo: photo('photo-1524504388940-b1c1722653e1'),
    path: ['Comms major', 'Events internship', 'Startup support', 'Partnerships'],
    day: ['Finds possible partners', 'Runs first calls', 'Hands off signed deals'],
    ask: 'Turning “people person” into a job title.',
    weeklyCap: 3,
    taken: 0,
  },
  {
    id: 'david',
    cohort: 'analysts',
    name: 'David Okonkwo',
    role: 'Consulting analyst',
    company: 'Fieldwork',
    classOf: 2023,
    tone: ['#ddd6cc', '#4c463e'],
    photo: photo('photo-1506794778202-cad84cf45f1d'),
    path: ['Econ major', 'Case team', 'Analyst internship', 'Full-time offer'],
    day: ['Builds the model behind a recommendation', 'Turns it into three slides', 'Travels to clients'],
    ask: 'Case interviews, and whether consulting is a detour.',
    weeklyCap: 3,
    taken: 1,
  },
  {
    id: 'samira',
    cohort: 'analysts',
    name: 'Samira Iqbal',
    role: 'Financial analyst',
    company: 'Halden',
    classOf: 2022,
    tone: ['#d5deea', '#3c4d66'],
    photo: photo('photo-1580489944761-15a19d654956'),
    path: ['Econ major', 'Self-taught Excel', 'Rotational program', 'Financial analyst'],
    day: ['Updates the monthly forecast', 'Explains why numbers moved', 'Learns a new tool each quarter'],
    ask: 'Finance without the “right” internship.',
    weeklyCap: 3,
    taken: 1,
  },
  {
    id: 'naomi',
    cohort: 'civic',
    name: 'Naomi Adler',
    role: 'Policy associate',
    company: 'Civic Hall',
    classOf: 2022,
    tone: ['#d5ddd6', '#2d4a40'],
    photo: photo('photo-1487412720507-e7ab37603c6f'),
    path: ['Poli Sci major', 'Council internship', 'Fellowship', 'Policy associate'],
    day: ['Researches what other cities tried', 'Writes two-page memos', 'Meets community groups'],
    ask: 'Fellowships, and whether you need grad school.',
    weeklyCap: 3,
    taken: 1,
  },
  {
    id: 'omar',
    cohort: 'civic',
    name: 'Omar Hassan',
    role: 'Legislative aide',
    company: 'State Senate',
    classOf: 2024,
    tone: ['#d9e4ea', '#3a5160'],
    photo: photo('photo-1472099645785-5658abf4ff4e'),
    path: ['Poli Sci major', 'Campaign volunteer', 'Field organizer', 'Legislative aide'],
    day: ['Answers constituent calls', 'Tracks key bills', 'Drafts talking points'],
    ask: 'Starting on a campaign.',
    weeklyCap: 4,
    taken: 0,
  },
  {
    id: 'amira',
    cohort: 'builders',
    name: 'Amira Shah',
    role: 'Associate product manager',
    company: 'Harbor',
    classOf: 2023,
    tone: ['#e7d5c8', '#6e4638'],
    photo: photo('photo-1573496359142-b8d87734a5a2'),
    path: ['Econ major', 'Ops internship', 'Ops analyst', 'Associate PM'],
    day: ['Decides what gets built next', 'Talks to customers', 'Writes plans for engineers'],
    ask: 'Getting into product without a tech degree.',
    weeklyCap: 3,
    taken: 1,
  },
  {
    id: 'leo',
    cohort: 'builders',
    name: 'Leo Park',
    role: 'Operations associate',
    company: 'Civic Supply',
    classOf: 2024,
    tone: ['#d7e3dc', '#2c5346'],
    photo: photo('photo-1556157382-97eda2d62296'),
    path: ['Business major', 'Club treasurer', 'Met a founder', 'Ops team'],
    day: ['Fixes what slows the team down', 'Runs tools and vendors', 'Owns one big project a quarter'],
    ask: 'Joining a startup right out of school.',
    weeklyCap: 3,
    taken: 0,
  },
  {
    id: 'hannah',
    cohort: 'researchers',
    name: 'Hannah Brooks',
    role: 'UX researcher',
    company: 'Lumen',
    classOf: 2022,
    tone: ['#e7ddd2', '#6a5344'],
    photo: photo('photo-1438761681033-6461ffad8d80'),
    path: ['English major', 'Editorial assistant', 'UX course', 'UX researcher'],
    day: ['Interviews customers', 'Turns notes into findings', 'Shares them with product teams'],
    ask: 'Moving from writing into tech.',
    weeklyCap: 2,
    taken: 1,
  },
  {
    id: 'elena',
    cohort: 'researchers',
    name: 'Elena Voss',
    role: 'Research associate',
    company: 'Meridian Institute',
    classOf: 2023,
    tone: ['#d5ddd8', '#3e5c51'],
    photo: photo('photo-1544005313-94ddf0286df2'),
    path: ['Poli Sci major', 'Senior thesis', 'Research assistant', 'Research associate'],
    day: ['Gathers data and sources', 'Drafts reports', 'Fact-checks everything'],
    ask: 'Using your thesis to get a research job.',
    weeklyCap: 3,
    taken: 1,
  },
]

// Treks: each cohort visits companies in its field.
export const TREKS = [
  { id: 'little-voice', cohort: 'storytellers', host: 'Little Voice', city: 'Chicago', date: 'Thu, Feb 4', agenda: ['10:00 How a month of content gets planned', '11:30 Your writing, reviewed', '1:00 Lunch with the content team'] },
  { id: 'marrow', cohort: 'storytellers', host: 'Marrow', city: 'Austin', date: 'Thu, Mar 11', agenda: ['10:00 Studio walk-through', '11:30 How a campaign gets pitched', '1:00 Coffee with junior staff'] },
  { id: 'northwind', cohort: 'connectors', host: 'Northwind', city: 'Chicago', date: 'Tue, Feb 16', agenda: ['9:00 Listen in on live sales calls', '11:00 First-year reps on pay and promotions', '12:30 Lunch and one-on-ones'] },
  { id: 'sable', cohort: 'connectors', host: 'Sable', city: 'Austin', date: 'Wed, Mar 3', agenda: ['10:00 How a partnership deal comes together', '11:30 Practice a first call', '1:00 Lunch with the partnerships team'] },
  { id: 'fieldwork', cohort: 'analysts', host: 'Fieldwork', city: 'Chicago', date: 'Wed, Feb 24', agenda: ['8:30 An analyst’s week', '9:15 Work a real case in pairs', '12:00 Lunch with two analysts'] },
  { id: 'halden', cohort: 'analysts', host: 'Halden', city: 'Seattle', date: 'Fri, Mar 12', agenda: ['9:00 Inside the monthly forecast', '10:30 Build a quick model together', '12:00 Lunch with the rotational class'] },
  { id: 'civic-hall', cohort: 'civic', host: 'Civic Hall', city: 'New York', date: 'Thu, Mar 4', agenda: ['1:00 Sit in on a policy meeting', '2:30 Visit a city office', '4:00 Young staffers on getting in'] },
  { id: 'state-senate', cohort: 'civic', host: 'State Senate', city: 'Boston', date: 'Tue, Mar 23', agenda: ['9:00 Tour the State House', '10:30 Watch a hearing', '12:00 Lunch with legislative aides'] },
  { id: 'harbor', cohort: 'builders', host: 'Harbor', city: 'New York', date: 'Tue, Mar 9', agenda: ['9:30 Live product planning', '11:00 How a feature ships', '1:30 Chats with recent hires'] },
  { id: 'civic-supply', cohort: 'builders', host: 'Civic Supply', city: 'Austin', date: 'Thu, Mar 25', agenda: ['10:00 A day on the ops team', '11:30 Solve a real bottleneck', '1:00 Lunch with the founders'] },
  { id: 'lumen', cohort: 'researchers', host: 'Lumen', city: 'Seattle', date: 'Thu, Mar 18', agenda: ['10:00 Watch a customer interview', '11:30 Turn notes into findings', '1:00 Lunch with researchers'] },
  { id: 'meridian', cohort: 'researchers', host: 'Meridian Institute', city: 'Boston', date: 'Wed, Mar 31', agenda: ['10:00 How a report gets made', '11:30 Fact-checking workshop', '1:00 Lunch with research staff'] },
]

// What applicants want from a trek.
export const GOALS = [
  { id: 'leads', label: 'Job leads' },
  { id: 'fit', label: 'See if the field fits' },
  { id: 'advice', label: 'Advice on getting in' },
  { id: 'network', label: 'People to stay in touch with' },
]

export const TIMING = ['This season', 'Next season', 'Only in my city']
