export type Tag = 'adult' | 'new-year' | 'video';

export type QuestionRecord = {
  'question-id': number;
  question: string;
  hint1: string | null;
  hint2: string | null;
  answer: number;
  'answer-comm': string | null;
  tags?: Tag[];
};

export type QuestionsByVideo = Record<string, QuestionRecord[]>;

export type EpisodeMetadata = {
  tags?: Tag[];
  'video-url'?: string;
};
