import type { SubjectColor } from '@/constants/subject-colors';

export type Lesson = {
  id: string;
  subject: string;
  color: SubjectColor;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room: string;
};

export type Homework = {
  id: string;
  subject: string;
  color: SubjectColor;
  text: string;
  dueDate: string;
  done: boolean;
  completedAt: string | null;
};

export type PlannerData = {
  lessons: Lesson[];
  homework: Homework[];
};

export const EMPTY_PLANNER: PlannerData = {
  lessons: [],
  homework: [],
};
