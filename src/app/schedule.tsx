import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SymbolView } from 'expo-symbols';

import { PlannerPage } from '@/components/planner-page';
import { SubjectColorPicker } from '@/components/subject-color-picker';
import { DEFAULT_SUBJECT_COLOR } from '@/constants/subject-colors';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useI18n } from '@/hooks/use-i18n';
import { usePlanner } from '@/hooks/use-planner';
import type { Lesson } from '@/types/planner';

const WEEKDAY_KEYS = [
  'weekday.monday',
  'weekday.tuesday',
  'weekday.wednesday',
  'weekday.thursday',
  'weekday.friday',
] as const;
const WEEKDAY_SHORT_KEYS = [
  'weekday.short.monday',
  'weekday.short.tuesday',
  'weekday.short.wednesday',
  'weekday.short.thursday',
  'weekday.short.friday',
] as const;
type LessonForm = Omit<Lesson, 'id'>;

const EMPTY_FORM: LessonForm = {
  subject: '',
  color: DEFAULT_SUBJECT_COLOR,
  dayOfWeek: 1,
  startTime: '09:00',
  endTime: '10:00',
  room: '',
};

function timeInMinutes(value: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function ScheduleScreen() {
  const { planner, setPlanner, loading, storageError } = usePlanner();
  const { colors } = useAppTheme();
  const { t } = useI18n();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [visible, setVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<LessonForm>(EMPTY_FORM);
  const [error, setError] = useState('');
  const [selectedDay, setSelectedDay] = useState(() => {
    const weekday = ((new Date().getDay() + 6) % 7) + 1;
    return weekday > 5 ? 1 : weekday;
  });

  const openNewLesson = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, dayOfWeek: selectedDay });
    setError('');
    setVisible(true);
  };

  const openEditLesson = (lesson: Lesson) => {
    setSelectedDay(lesson.dayOfWeek);
    setEditingId(lesson.id);
    setForm({
      subject: lesson.subject,
      color: lesson.color,
      dayOfWeek: lesson.dayOfWeek,
      startTime: lesson.startTime,
      endTime: lesson.endTime,
      room: lesson.room,
    });
    setError('');
    setVisible(true);
  };

  const saveLesson = () => {
    const subject = form.subject.trim();
    const start = timeInMinutes(form.startTime);
    const end = timeInMinutes(form.endTime);
    if (!subject) {
      setError(t('schedule.enterSubject'));
      return;
    }
    if (start === null || end === null || end <= start) {
      setError(t('schedule.invalidTimes'));
      return;
    }

    setPlanner(current => ({
      ...current,
      lessons: editingId
        ? current.lessons.map(lesson =>
            lesson.id === editingId ? { ...form, subject, room: form.room.trim(), id: editingId } : lesson
          )
        : [...current.lessons, { ...form, subject, room: form.room.trim(), id: createId() }],
    }));
    setSelectedDay(form.dayOfWeek);
    setVisible(false);
  };

  const deleteLesson = (id: string) => {
    setPlanner(current => ({
      ...current,
      lessons: current.lessons.filter(lesson => lesson.id !== id),
    }));
  };
  const selectedLessons = planner.lessons
    .filter(lesson => lesson.dayOfWeek === selectedDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <>
      <PlannerPage title={t('tabs.schedule')} subtitle={t('schedule.subtitle')}>
        <View style={styles.daySelector}>
          {WEEKDAY_KEYS.map((dayKey, index) => {
            const selected = selectedDay === index + 1;
            return (
              <Pressable
                key={dayKey}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setSelectedDay(index + 1)}
                style={[styles.dayOption, selected && styles.dayOptionSelected]}>
                <Text style={[styles.dayOptionText, selected && styles.dayOptionSelectedText]}>
                  {t(WEEKDAY_SHORT_KEYS[index])}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.dayHeader}>
          <Text style={styles.dayTitle}>{t(WEEKDAY_KEYS[selectedDay - 1])}</Text>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
            onPress={openNewLesson}>
            <SymbolView
              name={{ ios: 'plus', android: 'add', web: 'add' }}
              tintColor={colors.accentText}
              size={17}
            />
            <Text style={styles.addButtonText}>{t('schedule.addLesson')}</Text>
          </Pressable>
        </View>
        {storageError && <Text style={styles.error}>{t(storageError)}</Text>}
        {loading ? (
          <Text style={styles.empty}>{t('schedule.loading')}</Text>
        ) : (
          selectedLessons.length === 0 ? (
            <Text style={styles.empty}>{t('schedule.noLessons')}</Text>
          ) : (
            selectedLessons.map(lesson => (
              <View key={lesson.id} style={styles.lessonRow}>
                <Pressable
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.lessonInfo, pressed && styles.pressed]}
                  onPress={() => openEditLesson(lesson)}>
                  <View style={styles.timeColumn}>
                    <Text style={styles.startTime}>{lesson.startTime}</Text>
                    <Text style={styles.endTime}>{lesson.endTime}</Text>
                  </View>
                  <View style={styles.lessonCopy}>
                    <View style={styles.subjectRow}>
                      <View style={[styles.subjectDot, { backgroundColor: lesson.color }]} />
                      <Text style={styles.subject}>{lesson.subject}</Text>
                    </View>
                    <Text style={styles.detail}>{lesson.room || t('common.roomNotSet')}</Text>
                  </View>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('schedule.deleteAccessibility', { subject: lesson.subject })}
                  style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
                  onPress={() => deleteLesson(lesson.id)}>
                  <SymbolView
                    name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                    tintColor={colors.secondaryText}
                    size={18}
                  />
                </Pressable>
              </View>
            ))
          )
        )}
      </PlannerPage>

      <Modal visible={visible} transparent animationType="slide" onRequestClose={() => setVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.modalContent}>
              <Text style={styles.modalTitle}>{editingId ? t('schedule.editLesson') : t('schedule.addLesson')}</Text>
              <Text style={styles.label}>{t('common.subject')}</Text>
              <TextInput
                accessibilityLabel={t('common.accessibilitySubject')}
                style={styles.input}
                value={form.subject}
                onChangeText={subject => setForm(current => ({ ...current, subject }))}
                placeholder={t('schedule.exampleSubject')}
                placeholderTextColor={colors.secondaryText}
              />
              <Text style={styles.label}>{t('common.subjectColor')}</Text>
              <SubjectColorPicker
                value={form.color}
                onChange={color => setForm(current => ({ ...current, color }))}
              />
              <Text style={styles.label}>{t('common.day')}</Text>
              <View style={styles.dayRow}>
                {WEEKDAY_KEYS.map((dayKey, index) => (
                  <Pressable
                    key={dayKey}
                    accessibilityRole="button"
                    accessibilityState={{ selected: form.dayOfWeek === index + 1 }}
                    style={[styles.dayButton, form.dayOfWeek === index + 1 && styles.daySelected]}
                    onPress={() => setForm(current => ({ ...current, dayOfWeek: index + 1 }))}>
                    <Text style={[styles.dayText, form.dayOfWeek === index + 1 && styles.daySelectedText]}>
                      {t(WEEKDAY_SHORT_KEYS[index])}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.timeRow}>
                <View style={styles.timeField}>
                  <Text style={styles.label}>{t('common.startTime')}</Text>
                  <TextInput
                    accessibilityLabel={t('common.startTime')}
                    style={styles.input}
                    value={form.startTime}
                    onChangeText={startTime => setForm(current => ({ ...current, startTime }))}
                    placeholder="09:00"
                    placeholderTextColor={colors.secondaryText}
                    keyboardType="numbers-and-punctuation"
                    maxLength={5}
                  />
                </View>
                <View style={styles.timeField}>
                  <Text style={styles.label}>{t('common.endTime')}</Text>
                  <TextInput
                    accessibilityLabel={t('common.endTime')}
                    style={styles.input}
                    value={form.endTime}
                    onChangeText={endTime => setForm(current => ({ ...current, endTime }))}
                    placeholder="10:00"
                    placeholderTextColor={colors.secondaryText}
                    keyboardType="numbers-and-punctuation"
                    maxLength={5}
                  />
                </View>
              </View>
              <Text style={styles.label}>{t('common.room')}</Text>
              <TextInput
                accessibilityLabel={t('common.room')}
                style={styles.input}
                value={form.room}
                onChangeText={room => setForm(current => ({ ...current, room }))}
                placeholder={t('common.optional')}
                placeholderTextColor={colors.secondaryText}
              />
              {!!error && <Text style={styles.error}>{error}</Text>}
              <View style={styles.modalActions}>
                <Pressable
                  style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}
                  onPress={() => setVisible(false)}>
                  <Text style={styles.cancelText}>{t('common.cancel')}</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}
                  onPress={saveLesson}>
                  <Text style={styles.saveText}>{t('common.saveLesson')}</Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['colors']) {
  return StyleSheet.create({
    daySelector: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 24,
    },
    dayOption: {
      alignItems: 'center',
      borderColor: colors.border,
      borderRadius: 12,
      borderWidth: 1,
      flex: 1,
      minWidth: 0,
      paddingVertical: 12,
    },
    dayOptionSelected: { backgroundColor: colors.accentSurface, borderColor: colors.accent },
    dayOptionText: { color: colors.secondaryText, fontSize: 13, fontWeight: '600', textAlign: 'center' },
    dayOptionSelectedText: { color: colors.accent },
    dayHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    dayTitle: { color: colors.text, fontSize: 18, fontWeight: '600' },
    addButton: {
      alignItems: 'center',
      backgroundColor: colors.accent,
      borderRadius: 12,
      flexDirection: 'row',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 12,
    },
    addButtonText: { color: colors.accentText, fontSize: 13, fontWeight: '600' },
    lessonRow: {
      alignItems: 'center',
      borderBottomColor: colors.border,
      borderBottomWidth: 1,
      flexDirection: 'row',
      minHeight: 76,
    },
    lessonInfo: { alignItems: 'center', flex: 1, flexDirection: 'row', paddingVertical: 14 },
    timeColumn: { width: 68 },
    startTime: { color: colors.text, fontSize: 15, fontWeight: '600' },
    endTime: { color: colors.secondaryText, fontSize: 13, marginTop: 4 },
    lessonCopy: { flex: 1, paddingLeft: 8 },
    subjectRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
    subjectDot: { borderRadius: 3, height: 8, width: 8 },
    subject: { color: colors.text, fontSize: 16, fontWeight: '600' },
    detail: { color: colors.secondaryText, fontSize: 13, marginTop: 4 },
    deleteButton: { alignItems: 'center', height: 40, justifyContent: 'center', width: 40 },
    empty: { color: colors.secondaryText, fontSize: 15, paddingVertical: 16 },
    error: { color: colors.danger, fontSize: 13, marginBottom: 12 },
    modalBackdrop: { backgroundColor: colors.backdrop, flex: 1, justifyContent: 'flex-end' },
    modalCard: {
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      borderTopWidth: 1,
      maxHeight: '90%',
      paddingHorizontal: 16,
      paddingTop: 24,
    },
    modalContent: { paddingBottom: 32 },
    modalTitle: { color: colors.text, fontSize: 18, fontWeight: '600', marginBottom: 12 },
    label: { color: colors.secondaryText, fontSize: 13, marginBottom: 8, marginTop: 16 },
    input: {
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderRadius: 12,
      borderWidth: 1,
      color: colors.text,
      fontSize: 15,
      minHeight: 48,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    dayRow: { flexDirection: 'row', gap: 8 },
    dayButton: {
      alignItems: 'center',
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderRadius: 10,
      borderWidth: 1,
      flex: 1,
      minWidth: 0,
      paddingVertical: 12,
    },
    daySelected: { backgroundColor: colors.accentSurface, borderColor: colors.accent },
    dayText: { color: colors.secondaryText, fontSize: 13, fontWeight: '600' },
    daySelectedText: { color: colors.accent },
    timeRow: { flexDirection: 'row', gap: 12 },
    timeField: { flex: 1 },
    modalActions: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end', marginTop: 24 },
    cancelButton: {
      alignItems: 'center',
      borderColor: colors.border,
      borderRadius: 12,
      borderWidth: 1,
      justifyContent: 'center',
      minHeight: 48,
      paddingHorizontal: 16,
    },
    cancelText: { color: colors.text, fontSize: 15, fontWeight: '600' },
    saveButton: {
      alignItems: 'center',
      backgroundColor: colors.accent,
      borderRadius: 12,
      justifyContent: 'center',
      minHeight: 48,
      paddingHorizontal: 18,
    },
    saveText: { color: colors.accentText, fontSize: 15, fontWeight: '600' },
    pressed: { opacity: 0.7 },
  });
}
