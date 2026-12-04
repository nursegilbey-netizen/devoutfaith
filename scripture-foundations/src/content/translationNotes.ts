import { overlaps, parseReference, type Passage } from '../bible/reference';

/** Notes on wording that differs between translations in a way that matters. Shown beside the verses in every translation. */
export interface TranslationNote {
  id: string;
  title: string;
  refs: string[];
  points: { label: string; text: string }[];
  related?: { topicId: string; label: string };
}

export const TRANSLATION_NOTES: TranslationNote[] = [
  {
    id: 'monogenes',
    title: '“Only begotten” or “one and only”?',
    refs: ['John 1:14', 'John 1:18', 'John 3:16', 'John 3:18', '1 John 4:9', 'Hebrews 11:17'],
    points: [
      {
        label: 'What differs',
        text: 'The KJV translates the Greek monogenēs as “only begotten,” following the Latin unigenitus. Most modern translations, including the BSB, NIV and ESV, use “one and only” or “only.”',
      },
      {
        label: 'Why translations differ',
        text: 'Many 20th-century scholars traced the word to genos (“kind”), meaning “unique, one of a kind,” rather than to gennaō (“to beget”). Others argue that ancient usage still carries the sense of sonship or derivation, so “only begotten” remains defensible.',
      },
      {
        label: 'Why it matters',
        text: '“Begotten” language stands behind the Nicene confession that the Son is “eternally begotten of the Father.” Some non-trinitarian readers have taken “begotten” to mean the Son had a beginning; trinitarian readers take it as an eternal relationship, not an origin in time.',
      },
      {
        label: 'Hebrews 11:17',
        text: 'Isaac is called Abraham’s monogenēs (KJV “only begotten son”), although Abraham also fathered Ishmael. This verse is often cited for the “unique, special” sense.',
      },
      {
        label: 'John 1:18',
        text: 'Several important early Greek manuscripts identify the unique one as God (“only begotten God”; BSB: “the one and only Son, who is Himself God”), while many other manuscripts read “only begotten Son” (KJV). Textual scholars weigh the age, spread and relationships of these witnesses; both readings deserve a hearing.',
      },
      {
        label: 'Weighing it',
        text: 'Different translations bring out different sides of the word: “only begotten” keeps the traditional language of sonship, while “one and only” stresses the Son’s unique relationship to the Father. Many Trinitarian scholars and churches use “one and only” and affirm the Son’s eternal generation; that doctrine rests on the wider biblical evidence, not on this word alone.',
      },
    ],
    related: { topicId: '7.1', label: 'Trinity / Godhead' },
  },
  {
    id: 'nitsdaq',
    title: '“Cleansed,” “restored” or “vindicated”?',
    refs: ['Daniel 8:14'],
    points: [
      {
        label: 'What differs',
        text: 'The KJV reads “then shall the sanctuary be cleansed.” Other translations read “restored,” “reconsecrated,” “vindicated” or “restored to its rightful state.”',
      },
      {
        label: 'The Hebrew word',
        text: 'The verb is nitsdaq, a passive form of tsadaq (H6663), “to be just or righteous”; in this form it means to be put right, justified or vindicated. It occurs in this form only here. The KJV’s “cleansed” follows the ancient Greek translation (the Septuagint).',
      },
      {
        label: 'Why it matters',
        text: 'Adventists connect Daniel 8:14 with the Day of Atonement cleansing of Leviticus 16, and see tsadaq’s sense of vindication as fitting a judgment. Others note that Leviticus 16 uses a different verb (taher, “to cleanse”), and read the verse as the temple restored after its desecration.',
      },
    ],
    related: { topicId: '7.7', label: 'Judgment and sanctuary' },
  },
  {
    id: 'eperotema',
    title: '“The answer of a good conscience”',
    refs: ['1 Peter 3:21'],
    points: [
      {
        label: 'The Greek word',
        text: 'The KJV’s “answer” translates eperōtēma (G1906), found only here in the New Testament. It can mean a question or request, an appeal, or a pledge, so translations read “the answer,” “an appeal to God for a good conscience,” or “the pledge of a good conscience toward God.”',
      },
      {
        label: 'Why it matters',
        text: 'An “appeal” stresses baptism as calling on God for cleansing; a “pledge” stresses the believer’s commitment. Either way, Peter grounds baptism’s saving significance in “the resurrection of Jesus Christ,” not in washing the body.',
      },
    ],
    related: { topicId: '7.8', label: 'Baptism and new life' },
  },
];

export function translationNotesFor(p: Passage): TranslationNote[] {
  return TRANSLATION_NOTES.filter((n) => n.refs.some((r) => overlaps(parseReference(r), p)));
}
