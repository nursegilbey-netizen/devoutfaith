/** Relationship types required by the spec (§5). */
export type RelType =
  | 'quotation'
  | 'parallel'
  | 'allusion'
  | 'background'
  | 'fulfillment'
  | 'support'
  | 'tension'
  | 'alternate'
  | 'teaching'
  | 'typology';

export const REL_LABELS: Record<RelType, string> = {
  quotation: 'Quotation',
  parallel: 'Parallel account',
  allusion: 'Allusion',
  background: 'Background',
  fulfillment: 'Fulfillment claim',
  support: 'Theological support',
  tension: 'Apparent tension',
  alternate: 'Interpretive comparison',
  teaching: 'Parallel teaching',
  typology: 'Typology',
};

export interface CrossRef {
  ref: string;
  /** Short label from the curriculum, e.g. "fall". */
  label: string;
  type: RelType;
  /** 1–3 sentence editorial explanation (directional: from the topic's primary passage to this one). */
  note?: string;
  tradition?: string;
  /** Marked true when listed under "Interpretive comparison / caution". */
  challenge?: boolean;
}

export interface Topic {
  id: string; // "1.2"
  categoryId: number;
  title: string;
  objective: string;
  memorize: string[];
  crossRefs: CrossRef[];
  caution: string;
  exercise: string;
  lessonId?: string;
  doctrineId?: string;
}

export interface Category {
  id: number;
  title: string;
  short: string;
  summary: string;
  color: string;
}

export type Option = { text: string; correct?: boolean; rationale: string };

export type Question =
  | { id: string; kind: 'mc'; stem: string; options: Option[]; evidence: string[] }
  | { id: string; kind: 'short'; stem: string; sample: string; checklist: string[]; evidence: string[] };

export interface Perspective {
  tradition: string;
  summary: string;
  refs: string[];
  /** Views outside historic Christian orthodoxy are listed under their own heading. */
  outside?: 'non-nicene' | 'jewish';
}

export interface AuthoredLesson {
  id: string;
  title: string;
  topicIds: string[];
  /** Passages memorized in this lesson (each becomes one canonical review card set). */
  memorize: string[];
  objective: string;
  outcomes: string[];
  why: string;
  context: {
    author: string;
    audience: string;
    genre: string;
    argument: string;
    sequence: { ref: string; label: string }[];
  };
  contextQuestion: Question;
  questions: Question[];
  connect: {
    intro: string;
    sequence: CrossRef[];
    match?: { prompt: string; pairs: { ref: string; argument: string }[] };
  };
  synthesis: { prompt: string; sample: string; issue: string; perspectives: Perspective[] };
  apply: { scenario: string; prompt: string; textual: string[]; interpretive: string[] };
  interpretiveNote: string;
}

/** How directly a claim rests on the text. */
export type Basis = 'explicit' | 'synthesis' | 'interpretation';
/** How widely Christians hold a claim. */
export type Agreement = 'foundational' | 'broad' | 'denominational' | 'non-nicene';

export interface Doctrine {
  id: string;
  topicId: string;
  title: string;
  question: string;
  /** Basis: explicit. What the cited text says. */
  explicit: { ref: string; statement: string }[];
  /** Basis: synthesis. Conclusions drawn from several texts, each labeled by how widely Christians hold it. */
  synthesis: { statement: string; refs: string[]; agreement: Agreement }[];
  /** Basis: interpretation. Questions on which Christian traditions differ. */
  disputed: { issue: string; perspectives: Perspective[]; /** Defaults to denominational. */ agreement?: Agreement }[];
  challenges: { ref: string; why: string }[];
  synthesisPrompt: string;
}
