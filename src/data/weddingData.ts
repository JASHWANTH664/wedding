export type LanguageMode = 'bilingual' | 'ta' | 'en';

export interface EventItem {
  id: 'pen-azhaippu' | 'muhurtham';
  dayLabel: string;
  tamilTitle: string;
  englishTitle: string;
  time: string;
  venueName: string;
  address: string;
  mapUrl: string;
  startIso: string; // Local IST formatted for ICS
  endIso: string;
  googleStartUtc: string;
  googleEndUtc: string;
  description: string;
}

export interface FamilyContact {
  id: 'groom' | 'bride';
  roleTamil: string;
  roleEnglish: string;
  title: string;
  note: string;
  phones: { display: string; href: string }[];
  whatsappNumber: string;
}

export const WEDDING_TARGET_ISO = '2027-02-11T09:00:00+05:30';

export const COUPLE = {
  groom: {
    name: 'D.K. Sri Balaguru',
    shortName: 'Sri Balaguru',
    roleTamil: 'மணமகன்',
    roleEnglish: 'The Groom',
    qualification: 'M.Sc., DCE.',
    professionTamil: 'சாலை ஆய்வாளர், போளூர்',
    professionEnglish: 'Road Inspector, Polur',
    bioTamil:
      'திருவண்ணாமலை மாவட்டம், பாடகம் கிராமம், தெய்வத்திருவாளர்கள் து. குப்புசாமி செட்டியார் – பாலாம்பாள் இவர்களின் மகன்வழி பேரனும், தண்டரை கிராமம் தெய்வத்திரு இராமலிங்கம் செட்டியார் – நலமுடன் வசந்த இவர்களின் மகள்வழி பேரனும், பாடகம் தெய்வத்திரு கு. துரைகுமார் – நலமுடன் சுந்தரி ஆகியோரின் மூத்த குமாரனுமாகிய திருவளர்செல்வன்.',
    bioEnglish:
      'Padagam Village, Tiruvannamalai District. Grandson of the late D. Kuppusamy Chettiar & Balambal and of the late Ramalingam Chettiar & Vasantha, Thandarai. Elder son of the late K. Duraikumar & Sundari.',
  },
  bride: {
    name: 'K. Kamatchi',
    shortName: 'Kamatchi',
    roleTamil: 'மணமகள்',
    roleEnglish: 'The Bride',
    qualification: 'B.Sc., LLB.',
    professionTamil: 'வழக்கறிஞர்',
    professionEnglish: 'Advocate',
    bioTamil:
      'திருவண்ணாமலை மாவட்டம், வேட்டவலம், தெய்வத்திருவாளர்கள் வேலாயுதம் செட்டியார் – புஷ்பா இவர்களின் மகன்வழி பேத்தியும், தண்டரை கோவிந்தசாமி செட்டியார் – யசோதையம்மாள் இவர்களின் மகள்வழி பேத்தியும், V. குமார் – கலா இவர்களின் ஏக குமாரத்தியுமான திருநிறைசெல்வி.',
    bioEnglish:
      'Vettavalam, Tiruvannamalai District. Granddaughter of the late Velayudham Chettiar & Pushpa and of Govindasamy Chettiar & Yasodhaiammal, Thandarai. Only daughter of V. Kumar & Kala.',
  },
} as const;

export const INVOCATION = {
  omTamil: 'ஓம்',
  tamilLines: [
    'ஶ்ரீ வைத்தியநாத சுவாமி உடனுறை',
    'தையல்நாயகி அம்மன் துணை',
    'ஶ்ரீ இராமலிங்க சௌடேஸ்வரி அம்மன் துணை',
  ],
  englishLines: [
    'With the blessings of Sri Vaidyanatha Swamy & Sri Thaiyal Nayagi Amman',
    'and Sri Ramalinga Chowdeswari Amman',
  ],
};

export const INVITATION_TEXT = {
  tamil:
    'அன்புடையீர் வணக்கம். நிகழும் மங்களகரமான பராபவ வருடம் தை மாதம் 28ஆம் தேதி, வியாழக்கிழமை, பஞ்சமி திதி, ரேவதி நட்சத்திரம், சித்தயோகம் கூடிய சுபதினத்தில் காலை 9.00 – 10.30 மணிக்குள் மேஷ லக்னத்தில் திருமணம் நடைபெற உள்ளது. தாங்கள் தங்கள் சுற்றமும் நட்பும் சூழ வருகை தந்து மணமக்களை வாழ்த்தியருளுமாறு அன்புடன் அழைக்கின்றோம்.',
  english:
    'On the auspicious Parabhava year, Thai 28 — Thursday, 11 February 2027 — with Panchami Thithi, Revathi Nakshatram and Siddha Yogam, in Mesha Lagnam between 9:00 and 10:30 AM. As arranged by our elders, the wedding will take place at Vada Veedhi Sri Subramaniya Swamy Temple, Tiruvannamalai. We warmly invite you, with your family and friends, to bless the couple.',
};

export const PANCHANGAM_DETAILS = [
  { label: 'Tamil Year', value: 'Parabhava (பராபவ வருடம்)' },
  { label: 'Tamil Date', value: 'Thai 28 (தை 28)' },
  { label: 'English Date', value: 'Thursday, 11 February 2027' },
  { label: 'Thithi', value: 'Panchami (பஞ்சமி)' },
  { label: 'Nakshatram', value: 'Revathi (ரேவதி)' },
  { label: 'Yogam', value: 'Siddha Yogam (சித்தயோகம்)' },
  { label: 'Lagnam', value: 'Mesha Lagnam (மேஷ லக்னம்)' },
  { label: 'Muhurtham', value: '9:00 – 10:30 AM IST' },
];

export const WEDDING_EVENTS: EventItem[] = [
  {
    id: 'pen-azhaippu',
    dayLabel: 'Wednesday · 10 February 2027',
    tamilTitle: 'பெண் அழைப்பு',
    englishTitle: 'Pen Azhaippu · Bride Welcome',
    time: '7:00 PM',
    venueName: 'Sri Mahalakshmi Mahal (A/C)',
    address: '1414 B, Avalurpet Road, Iyappan Nagar, Mathalangulam, Tiruvannamalai – 606604',
    mapUrl: 'https://maps.app.goo.gl/AQhy6jSVA5DjeQVx9',
    startIso: '20270210T190000',
    endIso: '20270210T213000',
    googleStartUtc: '20270210T133000Z',
    googleEndUtc: '20270210T160000Z',
    description:
      'Pen Azhaippu (Bride Welcome) for the wedding of D.K. Sri Balaguru & K. Kamatchi.',
  },
  {
    id: 'muhurtham',
    dayLabel: 'Thursday · 11 February 2027',
    tamilTitle: 'திருமண முகூர்த்தம்',
    englishTitle: 'Wedding Muhurtham',
    time: '9:00 – 10:30 AM',
    venueName: 'Arulmigu Sri Vadaveedhi Subramaniya Swamy Temple',
    address: 'Vada Veedhi, Tiruvannamalai',
    mapUrl: 'https://maps.app.goo.gl/5DBMQidnYq3qSA7T8',
    startIso: '20270211T090000',
    endIso: '20270211T103000',
    googleStartUtc: '20270211T033000Z',
    googleEndUtc: '20270211T050000Z',
    description:
      'Wedding Muhurtham of D.K. Sri Balaguru & K. Kamatchi in Mesha Lagnam, Parabhava year Thai 28.',
  },
];

export const FAMILIES: FamilyContact[] = [
  {
    id: 'groom',
    roleTamil: 'மணமகன் வீடு',
    roleEnglish: "Groom's Family",
    title: 'Late K. Duraikumar & Sundari',
    note: 'Brother Sakthiguru Duraikumar, DCE, BE',
    phones: [
      { display: '73974 20998', href: 'tel:+917397420998' },
      { display: '88381 41390', href: 'tel:+918838141390' },
    ],
    whatsappNumber: '917397420998',
  },
  {
    id: 'bride',
    roleTamil: 'மணமகள் வீடு',
    roleEnglish: "Bride's Family",
    title: 'V. Kumar, TNSTC & Kala',
    note: "With the blessings and affection of the bride's family",
    phones: [
      { display: '94861 92001', href: 'tel:+919486192001' },
      { display: '86105 90430', href: 'tel:+918610590430' },
    ],
    whatsappNumber: '919486192001',
  },
];

export const WITH_AFFECTION = [
  'R. Suresh · ITI Principal, Jamunamarathur',
  'Kalpana Suresh · Teacher, Vettavalam',
  'R. Haribaskar · TNEB, Perungulathur',
  'And the little ones, S. Jashwanth & S. Hemanth',
];

export const EXTENDED_FAMILY =
  'Our grandparents · Parents · Elder uncles and aunts · Younger uncles and aunts · Mamas and Athais · In-laws · Sisters and brothers · Friends · Little ones';
