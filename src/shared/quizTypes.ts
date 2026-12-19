export type DomainId = "d1" | "d2" | "d3" | "d4";

export interface ExamDomain {
  id: DomainId;
  code: string;
  name: string;
  shortName: string;
  weightPercent: number;
}

export interface QuestionOption {
  id: string;
  text: string;
  explanation: string;
}

export interface StudyQuestion {
  id: string;
  examCode: "SAA-C03";
  domainId: DomainId;
  title: string;
  type: "single" | "multiple";
  selectCount: number;
  scenario: string;
  options: QuestionOption[];
  correctOptionIds: string[];
  summary: string;
  keyTakeaway: string;
  services: string[];
}

export interface AnswerRecord {
  questionId: string;
  selectedOptionIds: string[];
  isCorrect: boolean;
  attempts: number;
  answeredAt: string;
}

export type AnswerMap = Record<string, AnswerRecord>;

export type StatusFilter = "all" | "unanswered" | "incorrect";
