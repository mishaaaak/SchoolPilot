import { useMemo, useState } from 'react';
import { SymbolView } from 'expo-symbols';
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

import { PlannerPage, PrimaryButton } from '@/components/planner-page';
import { SubjectColorPicker } from '@/components/subject-color-picker';
import { DEFAULT_SUBJECT_COLOR } from '@/constants/subject-colors';
import { LANGUAGE_LOCALES } from '@/constants/translations';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useI18n } from '@/hooks/use-i18n';
import { usePlanner } from '@/hooks/use-planner';
import type { Homework } from '@/types/planner';

type HomeworkForm = Pick<Homework, 'subject' | 'text' | 'dueDate' | 'color'>;

const EMPTY_FORM: HomeworkForm = {
  subject: '',
  color: DEFAULT_SUBJECT_COLOR,
  text: '',
  dueDate: '',
};

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && localDateKey(date) === value;
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function formatDueDate(value: string, locale: string) {
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function HomeworkScreen() {
  const { planner, setPlanner, loading, storageError } = usePlanner();
  const { colors } = useAppTheme();
  const { language, t } = useI18n();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [visible, setVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<HomeworkForm>(EMPTY_FORM);
  const [error, setError] = useState('');
  const todayKey = localDateKey(new Date());
  const tasks = [...planner.homework].sort(
    (a, b) => a.dueDate.localeCompare(b.dueDate) || a.subject.localeCompare(b.subject)
  );

  const openNewHomework = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, dueDate: todayKey });
    setError('');
    setVisible(true);
  };

  const openEditHomework = (task: Homework) => {
    setEditingId(task.id);
    setForm({
      subject: task.subject,
      color: task.color,
      text: task.text,
      dueDate: task.dueDate,
    });
    setError('');
    setVisible(true);
  };

  const saveHomework = () => {
    const subject = form.subject.trim();
    const text = form.text.trim();
    if (!subject || !text) {
      setError(t('homework.enterDetails'));
      return;
    }
    if (!isValidDate(form.dueDate)) {
      setError(t('homework.invalidDate'));
      return;
    }

    setPlanner(current => ({
      ...current,
      homework: editingId
        ? current.homework.map(task =>
            task.id === editingId ? { ...task, subject, color: form.color, text, dueDate: form.dueDate } : task
          )
        : [
            ...current.homework,
            {
              id: createId(),
              subject,
              color: form.color,
              text,
              dueDate: form.dueDate,
              done: false,
              completedAt: null,
            },
          ],
    }));
    setVisible(false);
  };

  const toggleHomework = (id: string) => {
    setPlanner(current => ({
      ...current,
      homework: current.homework.map(task =>
        task.id === id
          ? {
              ...task,
              done: !task.done,
              completedAt: task.done ? null : new Date().toISOString(),
            }
          : task
      ),
    }));
  };

  const deleteHomework = (id: string) => {
    setPlanner(current => ({
      ...current,
      homework: current.homework.filter(task => task.id !== id),
    }));
  };

  return (
    <>
      <PlannerPage title={t('tabs.homework')} subtitle={t('homework.subtitle')}>
        <PrimaryButton label={t('homework.add')} onPress={openNewHomework} />
        {storageError && <Text style={styles.error}>{t(storageError)}</Text>}
        {loading ? (
          <Text style={styles.empty}>{t('homework.loading')}</Text>
        ) : tasks.length ? (
          tasks.map(task => {
            const overdue = !task.done && task.dueDate < todayKey;
            return (
              <View key={task.id} style={styles.taskRow}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: task.done }}
                  accessibilityLabel={t(task.done ? 'homework.markIncomplete' : 'homework.markComplete', {
                    subject: task.subject,
                  })}
                  style={[styles.checkbox, task.done && styles.checkedCheckbox]}
                  onPress={() => toggleHomework(task.id)}>
                  {task.done && (
                    <SymbolView
                      name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                      tintColor={colors.accentText}
                      size={15}
                    />
                  )}
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  style={styles.taskInfo}
                  onPress={() => toggleHomework(task.id)}>
                  <Text style={[styles.description, task.done && styles.done]}>{task.text}</Text>
                  <View style={styles.subjectRow}>
                    <View style={[styles.subjectDot, { backgroundColor: task.color }]} />
                    <Text style={[styles.subject, task.done && styles.done]}>{task.subject}</Text>
                  </View>
                  <Text style={[styles.dueDate, overdue && styles.overdueText]}>
                    {t(overdue ? 'homework.overdue' : 'homework.due')} ·{' '}
                    {formatDueDate(task.dueDate, LANGUAGE_LOCALES[language])}
                  </Text>
                </Pressable>
                <View style={styles.taskActions}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('homework.editAccessibility', { subject: task.subject })}
                    style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
                    onPress={() => openEditHomework(task)}>
                    <SymbolView
                      name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                      tintColor={colors.secondaryText}
                      size={17}
                    />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('homework.deleteAccessibility', { subject: task.subject })}
                    style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
                    onPress={() => deleteHomework(task.id)}>
                    <SymbolView
                      name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                      tintColor={colors.secondaryText}
                      size={17}
                    />
                  </Pressable>
                </View>
              </View>
            );
          })
        ) : (
          <Text style={styles.empty}>{t('homework.empty')}</Text>
        )}
      </PlannerPage>

      <Modal visible={visible} transparent animationType="slide" onRequestClose={() => setVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.modalContent}>
              <Text style={styles.modalTitle}>{editingId ? t('homework.edit') : t('homework.add')}</Text>
              <Text style={styles.label}>{t('common.subject')}</Text>
              <TextInput
                accessibilityLabel={t('common.accessibilitySubject')}
                style={styles.input}
                value={form.subject}
                onChangeText={subject => setForm(current => ({ ...current, subject }))}
                placeholder={t('homework.exampleSubject')}
                placeholderTextColor={colors.secondaryText}
              />
              <Text style={styles.label}>{t('common.subjectColor')}</Text>
              <SubjectColorPicker
                value={form.color}
                onChange={color => setForm(current => ({ ...current, color }))}
              />
              <Text style={styles.label}>{t('homework.description')}</Text>
              <TextInput
                accessibilityLabel={t('homework.description')}
                style={[styles.input, styles.multiline]}
                value={form.text}
                onChangeText={text => setForm(current => ({ ...current, text }))}
                placeholder={t('homework.descriptionPlaceholder')}
                placeholderTextColor={colors.secondaryText}
                multiline
                textAlignVertical="top"
              />
              <Text style={styles.label}>{t('homework.dueDate')}</Text>
              <TextInput
                accessibilityLabel={t('homework.dueDate')}
                style={styles.input}
                value={form.dueDate}
                onChangeText={dueDate => setForm(current => ({ ...current, dueDate }))}
                placeholder={t('homework.dueDatePlaceholder')}
                placeholderTextColor={colors.secondaryText}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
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
                  onPress={saveHomework}>
                  <Text style={styles.saveText}>{t(editingId ? 'common.saveChanges' : 'common.saveHomework')}</Text>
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
    taskRow: {
      alignItems: 'center',
      borderBottomColor: colors.border,
      borderBottomWidth: 1,
      flexDirection: 'row',
      gap: 12,
      minHeight: 84,
      paddingVertical: 14,
    },
    checkbox: {
      alignItems: 'center',
      borderColor: colors.border,
      borderRadius: 14,
      borderWidth: 1,
      height: 28,
      justifyContent: 'center',
      width: 28,
    },
    checkedCheckbox: { backgroundColor: colors.accent, borderColor: colors.accent },
    taskInfo: { flex: 1, paddingVertical: 2 },
    subjectRow: { alignItems: 'center', flexDirection: 'row', gap: 7, marginTop: 5 },
    subjectDot: { borderRadius: 3, height: 7, width: 7 },
    subject: { color: colors.secondaryText, fontSize: 13 },
    description: { color: colors.text, fontSize: 16, lineHeight: 22 },
    dueDate: { color: colors.secondaryText, fontSize: 13, marginTop: 5 },
    overdueText: { color: colors.danger, fontWeight: '600' },
    done: { color: colors.secondaryText, textDecorationLine: 'line-through' },
    taskActions: { alignItems: 'center', flexDirection: 'row', gap: 2 },
    actionButton: { alignItems: 'center', height: 36, justifyContent: 'center', width: 32 },
    empty: { color: colors.secondaryText, fontSize: 15, paddingVertical: 8 },
    error: { color: colors.danger, fontSize: 13, marginTop: 12 },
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
    multiline: { minHeight: 80 },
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
