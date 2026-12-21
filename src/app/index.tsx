import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  historicalLogs,
  workoutPresets,
  type ExercisePreset,
  type HistoricalLog,
  type WorkoutId,
} from '@/data/workout-history';

const STORAGE_KEY = 'workout-tracker.saved-logs.v1';
const HISTORY_EDITS_KEY = 'workout-tracker.edited-history.v1';
const DELETED_IMPORTS_KEY = 'workout-tracker.deleted-imports.v1';

type ExerciseSettings = {
  load: string;
  rest: string;
};

type SavedLog = HistoricalLog & {
  title: string;
  settings?: Record<string, ExerciseSettings>;
};

type DisplayLog = SavedLog & {
  imported: boolean;
};

type ExerciseDraft = {
  load: string;
  rest: string;
  results: string;
  note: string;
};

type WorkoutDrafts = Record<WorkoutId, Record<string, ExerciseDraft>>;

function makeWorkoutDrafts(): WorkoutDrafts {
  return {
    A: makeDraft(workoutPresets.A),
    B: makeDraft(workoutPresets.B),
  };
}

function makeDraft(exercises: ExercisePreset[]): Record<string, ExerciseDraft> {
  return Object.fromEntries(
    exercises.map((exercise) => [
      exercise.name,
      {
        load: exercise.load,
        rest: exercise.rest,
        results: exercise.results,
        note: '',
      },
    ]),
  );
}

function formatDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}.${month}.${date.getFullYear()}`;
}

function isSavedLog(value: unknown): value is SavedLog {
  if (!value || typeof value !== 'object') return false;
  return (
    'id' in value &&
    typeof value.id === 'string' &&
    'date' in value &&
    typeof value.date === 'string' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'details' in value &&
    typeof value.details === 'string' &&
    (!('settings' in value) || isExerciseSettingsRecord(value.settings))
  );
}

function isExerciseSettings(value: unknown): value is ExerciseSettings {
  return (
    typeof value === 'object' &&
    value !== null &&
    'load' in value &&
    typeof value.load === 'string' &&
    'rest' in value &&
    typeof value.rest === 'string'
  );
}

function isExerciseSettingsRecord(
  value: unknown,
): value is Record<string, ExerciseSettings> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every(isExerciseSettings)
  );
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((entry) => typeof entry === 'string')
  );
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string');
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function exerciseLogLine(
  exercise: ExercisePreset,
  draft: ExerciseDraft,
): string {
  const results = draft.results.trim() || '—';
  const note = draft.note.trim();
  const load = draft.load.trim() || '—';
  const rest = draft.rest.trim() || '—';
  return `${exercise.name} · ${load} · rest ${rest} · ${results}${
    note ? ` · ${note}` : ''
  }`;
}

export default function HomeScreen() {
  const [workout, setWorkout] = useState<WorkoutId>('A');
  const [drafts, setDrafts] = useState<WorkoutDrafts>(makeWorkoutDrafts);
  const [savedLogs, setSavedLogs] = useState<SavedLog[]>([]);
  const [savedHistoryEdits, setSavedHistoryEdits] = useState<Record<string, string>>({});
  const [historyDrafts, setHistoryDrafts] = useState<Record<string, string>>({});
  const [deletedImportedIds, setDeletedImportedIds] = useState<string[]>([]);
  const [expandedLogs, setExpandedLogs] = useState<Record<string, boolean>>({});
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);
  const [deletingLogId, setDeletingLogId] = useState<string | null>(null);
  const [historySavedMessages, setHistorySavedMessages] = useState<Record<string, string>>({});
  const [historySaveErrors, setHistorySaveErrors] = useState<Record<string, string>>({});
  const [deleteErrors, setDeleteErrors] = useState<Record<string, string>>({});
  const [storageReady, setStorageReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState('');
  const [saveProgress, setSaveProgress] = useState(0);
  const scrollView = useRef<ScrollViewInstance>(null);
  const didInitialScroll = useRef(false);
  const shouldScrollAfterSave = useRef(false);
  const savePressStartedAt = useRef<number | null>(null);
  const saveProgressInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const saveHoldTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (saveProgressInterval.current !== null) {
        clearInterval(saveProgressInterval.current);
      }
      if (saveHoldTimeout.current !== null) {
        clearTimeout(saveHoldTimeout.current);
      }
    },
    [],
  );

  useEffect(() => {
    let active = true;

    async function loadSavedLogs() {
      try {
        const [storedValue, storedEdits, storedDeletedImports] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          AsyncStorage.getItem(HISTORY_EDITS_KEY),
          AsyncStorage.getItem(DELETED_IMPORTS_KEY),
        ]);
        const parsed: unknown = storedValue ? JSON.parse(storedValue) : [];
        if (!Array.isArray(parsed) || !parsed.every(isSavedLog)) {
          throw new Error('Saved workout data has an unexpected format.');
        }
        const parsedEdits: unknown = storedEdits ? JSON.parse(storedEdits) : {};
        if (!isStringRecord(parsedEdits)) {
          throw new Error('Edited history data has an unexpected format.');
        }
        const parsedDeletedImports: unknown = storedDeletedImports
          ? JSON.parse(storedDeletedImports)
          : [];
        if (!isStringArray(parsedDeletedImports)) {
          throw new Error('Deleted history data has an unexpected format.');
        }

        const loadedDrafts = makeWorkoutDrafts();
        for (const log of parsed) {
          const workoutId =
            log.title === 'Workout A' ? 'A' : log.title === 'Workout B' ? 'B' : null;
          if (!workoutId || !log.settings) continue;

          for (const [name, settings] of Object.entries(log.settings)) {
            const draft = loadedDrafts[workoutId][name];
            if (draft) {
              draft.load = settings.load;
              draft.rest = settings.rest;
            }
          }
        }

        if (active) {
          setSavedLogs(parsed);
          setSavedHistoryEdits(parsedEdits);
          setDeletedImportedIds(parsedDeletedImports);
          setDrafts(loadedDrafts);
        }
      } catch (error) {
        if (active) {
          setLoadError(`Saved workouts could not be loaded: ${errorMessage(error)}`);
        }
      } finally {
        if (active) setStorageReady(true);
      }
    }

    void loadSavedLogs();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!storageReady || didInitialScroll.current) return;

    const frame = requestAnimationFrame(() => {
      scrollView.current?.scrollToEnd({ animated: false });
      didInitialScroll.current = true;
    });
    return () => cancelAnimationFrame(frame);
  }, [storageReady]);

  const scrollToCurrentWorkout = useCallback(() => {
    if (!shouldScrollAfterSave.current) return;
    shouldScrollAfterSave.current = false;
    scrollView.current?.scrollToEnd({ animated: true });
  }, []);

  const exercises = workoutPresets[workout];
  const currentDraft = drafts[workout];
  const allLogs: DisplayLog[] = [
    ...historicalLogs
      .filter((log) => !deletedImportedIds.includes(log.id))
      .map((log) => ({ ...log, title: '', imported: true })),
    ...savedLogs.map((log) => ({ ...log, imported: false })),
  ];

  function updateDraft(
    exerciseName: string,
    property: keyof ExerciseDraft,
    value: string,
  ) {
    setDrafts((current) => ({
      ...current,
      [workout]: {
        ...current[workout],
        [exerciseName]: {
          ...current[workout][exerciseName],
          [property]: value,
        },
      },
    }));
    setSavedMessage('');
  }

  async function saveWorkout() {
    if (!storageReady || loadError) return;

    const newLog: SavedLog = {
      id: `saved-${Date.now()}`,
      date: formatDate(new Date()),
      title: `Workout ${workout}`,
      details: exercises
        .map((exercise) => exerciseLogLine(exercise, currentDraft[exercise.name]))
        .join('\n'),
      settings: Object.fromEntries(
        exercises.map((exercise) => [
          exercise.name,
          {
            load: currentDraft[exercise.name].load,
            rest: currentDraft[exercise.name].rest,
          },
        ]),
      ),
    };
    const nextLogs = [...savedLogs, newLog];

    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextLogs));
      shouldScrollAfterSave.current = true;
      setSavedLogs(nextLogs);
      setSaveError(null);
      setSavedMessage('Saved to past workouts.');
    } catch (error) {
      setSaveError(`Workout could not be saved: ${errorMessage(error)}`);
      setSavedMessage('');
    }
  }

  function startSaveProgress() {
    if (saveProgressInterval.current !== null) {
      clearInterval(saveProgressInterval.current);
    }
    if (saveHoldTimeout.current !== null) {
      clearTimeout(saveHoldTimeout.current);
    }
    savePressStartedAt.current = Date.now();
    setSaveProgress(0);
    saveProgressInterval.current = setInterval(() => {
      if (savePressStartedAt.current !== null) {
        setSaveProgress(Math.min((Date.now() - savePressStartedAt.current) / 1000, 1));
      }
    }, 16);
    saveHoldTimeout.current = setTimeout(completeSavePress, 1000);
  }

  function stopSaveProgress() {
    if (saveProgressInterval.current !== null) {
      clearInterval(saveProgressInterval.current);
      saveProgressInterval.current = null;
    }
    if (saveHoldTimeout.current !== null) {
      clearTimeout(saveHoldTimeout.current);
      saveHoldTimeout.current = null;
    }
    savePressStartedAt.current = null;
    setSaveProgress(0);
  }

  function completeSavePress() {
    if (saveProgressInterval.current !== null) {
      clearInterval(saveProgressInterval.current);
      saveProgressInterval.current = null;
    }
    saveHoldTimeout.current = null;
    savePressStartedAt.current = null;
    setSaveProgress(1);
    void saveWorkout();
  }

  function toggleLog(id: string) {
    setExpandedLogs((current) => ({ ...current, [id]: !current[id] }));
    if (deleteConfirmationId === id) setDeleteConfirmationId(null);
  }

  function updateHistoryDraft(id: string, value: string) {
    setHistoryDrafts((current) => ({ ...current, [id]: value }));
    setHistorySavedMessages((current) => ({ ...current, [id]: '' }));
    setHistorySaveErrors((current) => ({ ...current, [id]: '' }));
  }

  async function saveHistoryEdit(id: string) {
    if (!storageReady || loadError || historyDrafts[id] === undefined) return;

    const nextEdits = { ...savedHistoryEdits, [id]: historyDrafts[id] };
    try {
      await AsyncStorage.setItem(HISTORY_EDITS_KEY, JSON.stringify(nextEdits));
      setSavedHistoryEdits(nextEdits);
      setHistoryDrafts((current) => {
        const updated = { ...current };
        delete updated[id];
        return updated;
      });
      setHistorySavedMessages((current) => ({ ...current, [id]: 'Changes saved.' }));
      setHistorySaveErrors((current) => ({ ...current, [id]: '' }));
    } catch (error) {
      setHistorySaveErrors((current) => ({
        ...current,
        [id]: `Changes could not be saved: ${errorMessage(error)}`,
      }));
      setHistorySavedMessages((current) => ({ ...current, [id]: '' }));
    }
  }

  async function deleteLog(id: string, imported: boolean) {
    if (!storageReady || loadError || deletingLogId) return;

    setDeletingLogId(id);
    const nextSavedLogs = imported ? savedLogs : savedLogs.filter((log) => log.id !== id);
    const nextDeletedImports =
      imported && !deletedImportedIds.includes(id)
        ? [...deletedImportedIds, id]
        : deletedImportedIds;
    const nextHistoryEdits = { ...savedHistoryEdits };
    delete nextHistoryEdits[id];

    const updates: [string, string][] = [
      [HISTORY_EDITS_KEY, JSON.stringify(nextHistoryEdits)],
      imported
        ? [DELETED_IMPORTS_KEY, JSON.stringify(nextDeletedImports)]
        : [STORAGE_KEY, JSON.stringify(nextSavedLogs)],
    ];

    try {
      await AsyncStorage.multiSet(updates);
      setSavedLogs(nextSavedLogs);
      setSavedHistoryEdits(nextHistoryEdits);
      setDeletedImportedIds(nextDeletedImports);
      setHistoryDrafts((current) => {
        const updated = { ...current };
        delete updated[id];
        return updated;
      });
      setDeleteConfirmationId(null);
      setDeleteErrors((current) => ({ ...current, [id]: '' }));
    } catch (error) {
      setDeleteErrors((current) => ({
        ...current,
        [id]: `Log could not be deleted: ${errorMessage(error)}`,
      }));
    } finally {
      setDeletingLogId(null);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        ref={scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={scrollToCurrentWorkout}>
        <View style={styles.content}>
          <Text style={styles.kicker}>WORKOUT TRACKER</Text>
          <Text style={styles.pageTitle}>Exercise log</Text>

          <View style={styles.archiveSection}>
            <Text style={styles.sectionLabel}>PAST WORKOUTS</Text>
            {allLogs.map((log) => {
              const isExpanded = Boolean(expandedLogs[log.id]);
              return (
                <View key={log.id} style={styles.logItem}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: isExpanded }}
                    onPress={() => toggleLog(log.id)}
                    style={({ pressed }) => [
                      styles.logHeader,
                      pressed && styles.pressed,
                    ]}>
                    <Text style={styles.logDate}>{log.date}</Text>
                    {log.title ? <Text style={styles.logTitle}>{log.title}</Text> : null}
                    <Text style={styles.disclosure}>{isExpanded ? '−' : '+'}</Text>
                  </Pressable>
                  {isExpanded ? (
                    <View style={styles.logEditor}>
                      <Text style={styles.editHint}>Edit the text, then save your changes.</Text>
                      <TextInput
                        accessibilityLabel={`Edit workout from ${log.date}`}
                        multiline
                        onChangeText={(value) => updateHistoryDraft(log.id, value)}
                        scrollEnabled
                        style={styles.logDetailsInput}
                        textAlignVertical="top"
                        value={
                          historyDrafts[log.id] ??
                          savedHistoryEdits[log.id] ??
                          log.details
                        }
                      />
                      {historyDrafts[log.id] !== undefined ? (
                        <Pressable
                          accessibilityRole="button"
                          disabled={!storageReady || Boolean(loadError)}
                          onPress={() => saveHistoryEdit(log.id)}
                          style={({ pressed }) => [
                            styles.historySaveButton,
                            (!storageReady || Boolean(loadError)) &&
                              styles.saveButtonDisabled,
                            pressed && styles.pressed,
                          ]}>
                          <Text style={styles.historySaveButtonText}>Save changes</Text>
                        </Pressable>
                      ) : null}
                      {historySaveErrors[log.id] ? (
                        <Text accessibilityRole="alert" style={styles.error}>
                          {historySaveErrors[log.id]}
                        </Text>
                      ) : null}
                      {historySavedMessages[log.id] ? (
                        <Text style={styles.savedMessage}>
                          {historySavedMessages[log.id]}
                        </Text>
                      ) : null}
                      <View style={styles.deleteSection}>
                        {deleteConfirmationId === log.id ? (
                          <>
                            <Text style={styles.deletePrompt}>
                              Delete this log permanently?
                            </Text>
                            <View style={styles.deleteActions}>
                              <Pressable
                                accessibilityRole="button"
                                disabled={deletingLogId === log.id}
                                onPress={() => setDeleteConfirmationId(null)}
                                style={styles.deleteAction}>
                                <Text style={styles.deleteCancelText}>Keep log</Text>
                              </Pressable>
                              <Pressable
                                accessibilityRole="button"
                                disabled={deletingLogId === log.id}
                                onPress={() => deleteLog(log.id, log.imported)}
                                style={styles.deleteAction}>
                                <Text style={styles.deleteConfirmText}>
                                  {deletingLogId === log.id ? 'Deleting…' : 'Delete permanently'}
                                </Text>
                              </Pressable>
                            </View>
                          </>
                        ) : (
                          <Pressable
                            accessibilityRole="button"
                            disabled={!storageReady || Boolean(loadError)}
                            onPress={() => setDeleteConfirmationId(log.id)}
                            style={[
                              styles.deleteAction,
                              (!storageReady || Boolean(loadError)) &&
                                styles.saveButtonDisabled,
                            ]}>
                            <Text style={styles.deleteConfirmText}>Delete log</Text>
                          </Pressable>
                        )}
                        {deleteErrors[log.id] ? (
                          <Text accessibilityRole="alert" style={styles.error}>
                            {deleteErrors[log.id]}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>

          <View style={styles.currentWorkout}>
            <View style={styles.workoutHeading}>
              <View>
                <Text style={styles.sectionLabel}>CURRENT WORKOUT</Text>
                <Text style={styles.date}>{formatDate(new Date())}</Text>
              </View>
              <View style={styles.workoutPicker}>
                {(['A', 'B'] as const).map((id) => {
                  const selected = id === workout;
                  return (
                    <Pressable
                      key={id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => {
                        setWorkout(id);
                        setSavedMessage('');
                      }}
                      style={({ pressed }) => [
                        styles.workoutOption,
                        selected && styles.workoutOptionSelected,
                        pressed && styles.pressed,
                      ]}>
                      <Text
                        style={[
                          styles.workoutOptionText,
                          selected && styles.workoutOptionTextSelected,
                        ]}>
                        {id}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Text style={styles.resultsHint}>EDIT WEIGHT, REST, SETS / REPS OR TIME</Text>
            {exercises.map((exercise) => {
              const draft = currentDraft[exercise.name];
              return (
                <View key={exercise.name} style={styles.exercise}>
                  <Text style={styles.exerciseName}>{exercise.name}</Text>
                  <View style={styles.exerciseSettings}>
                    <View style={styles.settingField}>
                      <Text style={styles.settingLabel}>WEIGHT</Text>
                      <TextInput
                        accessibilityLabel={`${exercise.name} weight`}
                        onChangeText={(value) => updateDraft(exercise.name, 'load', value)}
                        returnKeyType="done"
                        selectTextOnFocus
                        style={styles.settingInput}
                        value={draft.load}
                      />
                    </View>
                    <View style={styles.settingField}>
                      <Text style={styles.settingLabel}>REST</Text>
                      <TextInput
                        accessibilityLabel={`${exercise.name} rest time`}
                        onChangeText={(value) => updateDraft(exercise.name, 'rest', value)}
                        returnKeyType="done"
                        selectTextOnFocus
                        style={styles.settingInput}
                        value={draft.rest}
                      />
                    </View>
                  </View>
                  <TextInput
                    accessibilityLabel={`${exercise.name} sets, reps, or time`}
                    onChangeText={(value) => updateDraft(exercise.name, 'results', value)}
                    returnKeyType="done"
                    style={styles.resultInput}
                    value={draft.results}
                  />
                  <TextInput
                    accessibilityLabel={`${exercise.name} note`}
                    onChangeText={(value) => updateDraft(exercise.name, 'note', value)}
                    placeholder="Note (optional)"
                    placeholderTextColor="#8b8982"
                    returnKeyType="done"
                    style={styles.noteInput}
                    value={draft.note}
                  />
                </View>
              );
            })}

            {loadError || saveError ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {loadError || saveError}
              </Text>
            ) : null}
            {savedMessage ? <Text style={styles.savedMessage}>{savedMessage}</Text> : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hold for one second to save workout"
              disabled={!storageReady || Boolean(loadError)}
              onPressIn={startSaveProgress}
              onPressOut={stopSaveProgress}
              style={[
                styles.saveButton,
                (!storageReady || Boolean(loadError)) && styles.saveButtonDisabled,
              ]}>
              <View
                pointerEvents="none"
                style={[styles.saveProgress, { width: `${saveProgress * 100}%` }]}
              />
              <Text selectable={false} style={styles.saveButtonText}>
                {storageReady ? 'Hold to save' : 'Loading…'}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f7f6f1',
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 48,
  },
  content: {
    width: '100%',
    maxWidth: 620,
  },
  kicker: {
    color: '#77746c',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
  pageTitle: {
    color: '#201f1b',
    fontSize: 30,
    fontWeight: '600',
    marginTop: 4,
    marginBottom: 28,
  },
  archiveSection: {
    marginBottom: 32,
  },
  sectionLabel: {
    color: '#77746c',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  logItem: {
    borderBottomColor: '#dedcd3',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  logHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 44,
    paddingVertical: 9,
  },
  logDate: {
    color: '#292822',
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    fontWeight: '500',
  },
  logTitle: {
    color: '#77746c',
    fontSize: 13,
    marginLeft: 12,
  },
  disclosure: {
    color: '#77746c',
    fontSize: 20,
    marginLeft: 'auto',
    paddingLeft: 12,
  },
  logEditor: {
    paddingBottom: 14,
  },
  editHint: {
    color: '#77746c',
    fontSize: 11,
    marginBottom: 7,
  },
  logDetailsInput: {
    backgroundColor: '#efeee8',
    borderColor: '#d3d0c7',
    borderRadius: 4,
    borderWidth: 1,
    color: '#39372f',
    fontFamily: 'monospace',
    fontSize: 12,
    lineHeight: 20,
    minHeight: 160,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  historySaveButton: {
    alignSelf: 'flex-start',
    borderColor: '#b9b6ab',
    borderRadius: 5,
    borderWidth: 1,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  historySaveButtonText: {
    color: '#292822',
    fontSize: 13,
    fontWeight: '600',
  },
  deleteSection: {
    borderTopColor: '#dedcd3',
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: 14,
    paddingTop: 10,
  },
  deletePrompt: {
    color: '#a33225',
    fontSize: 13,
    marginBottom: 4,
  },
  deleteActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  deleteAction: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 36,
    paddingHorizontal: 10,
  },
  deleteCancelText: {
    color: '#555249',
    fontSize: 13,
    fontWeight: '600',
  },
  deleteConfirmText: {
    color: '#a33225',
    fontSize: 13,
    fontWeight: '600',
  },
  currentWorkout: {
    borderTopColor: '#201f1b',
    borderTopWidth: 1,
    paddingTop: 20,
  },
  workoutHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  date: {
    color: '#201f1b',
    fontSize: 21,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    marginTop: 4,
  },
  workoutPicker: {
    borderColor: '#d3d0c7',
    borderRadius: 6,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 3,
  },
  workoutOption: {
    alignItems: 'center',
    borderRadius: 4,
    height: 36,
    justifyContent: 'center',
    width: 42,
  },
  workoutOptionSelected: {
    backgroundColor: '#292822',
  },
  workoutOptionText: {
    color: '#5d5a52',
    fontSize: 14,
    fontWeight: '600',
  },
  workoutOptionTextSelected: {
    color: '#fff',
  },
  resultsHint: {
    color: '#77746c',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  exercise: {
    borderBottomColor: '#dedcd3',
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingBottom: 12,
    paddingTop: 13,
  },
  exerciseName: {
    color: '#292822',
    fontSize: 16,
    fontWeight: '600',
  },
  exerciseSettings: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 10,
  },
  settingField: {
    flex: 1,
  },
  settingLabel: {
    color: '#77746c',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  settingInput: {
    borderBottomColor: '#c9c6bc',
    borderBottomWidth: 1,
    color: '#292822',
    fontSize: 14,
    minHeight: 36,
    paddingHorizontal: 0,
    paddingVertical: 6,
  },
  resultInput: {
    borderBottomColor: '#c9c6bc',
    borderBottomWidth: 1,
    color: '#292822',
    fontFamily: 'monospace',
    fontSize: 15,
    minHeight: 40,
    paddingHorizontal: 0,
    paddingVertical: 8,
  },
  noteInput: {
    color: '#4f4c44',
    fontSize: 13,
    minHeight: 34,
    paddingHorizontal: 0,
    paddingVertical: 6,
  },
  error: {
    color: '#a33225',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 14,
  },
  savedMessage: {
    color: '#426344',
    fontSize: 13,
    marginTop: 14,
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: '#292822',
    borderRadius: 6,
    justifyContent: 'center',
    minHeight: 48,
    marginTop: 18,
    overflow: 'hidden',
    position: 'relative',
    userSelect: 'none',
  },
  saveProgress: {
    backgroundColor: '#58754f',
    bottom: 0,
    left: 0,
    position: 'absolute',
    top: 0,
  },
  saveButtonDisabled: {
    opacity: 0.45,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    userSelect: 'none',
    zIndex: 1,
  },
  pressed: {
    opacity: 0.72,
  },
});
