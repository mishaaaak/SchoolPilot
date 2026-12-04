export const SUBJECT_COLORS = [
  { translationKey: 'color.purple', value: '#6c5ce7' },
  { translationKey: 'color.blue', value: '#3688e8' },
  { translationKey: 'color.teal', value: '#19a7a1' },
  { translationKey: 'color.green', value: '#48a868' },
  { translationKey: 'color.yellow', value: '#d6a928' },
  { translationKey: 'color.orange', value: '#e77b36' },
  { translationKey: 'color.red', value: '#dc535d' },
  { translationKey: 'color.pink', value: '#d45b9c' },
] as const;

export type SubjectColor = (typeof SUBJECT_COLORS)[number]['value'];
export const DEFAULT_SUBJECT_COLOR: SubjectColor = SUBJECT_COLORS[0].value;

export function isSubjectColor(value: unknown): value is SubjectColor {
  return SUBJECT_COLORS.some(color => color.value === value);
}
