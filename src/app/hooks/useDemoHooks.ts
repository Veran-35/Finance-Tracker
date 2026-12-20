'use client';

import { useCallback, useState } from 'react';
import {
  BudgetFormData,
  TransactionFormData,
} from '@/app/types';
import { TodoFormData } from '@/app/types/todo';
import {
  DEFAULT_POMODORO_SETTINGS,
  PomodoroPhase,
  PomodoroSettings,
  StudyMode,
  StudySession,
  StudyStats,
  SubjectFormData,
  SUBJECT_COLORS,
} from '@/app/types/study';
import type { ProfileInfo } from '@/app/hooks/useProfile';
import type { UseTransactionsReturn } from '@/app/hooks/useTransactions';
import type { UseBudgetsReturn } from '@/app/hooks/useBudgets';
import type { UseTodosReturn } from '@/app/hooks/useTodos';
import type { UseSubjectsReturn } from '@/app/hooks/useSubjects';
import type { UseStudyStatsReturn } from '@/app/hooks/useStudyStats';
import type { UseStudyTimerReturn } from '@/app/hooks/useStudyTimer';

function todayLocal() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function getMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    start_date: start.toISOString().slice(0, 10),
    end_date: end.toISOString().slice(0, 10),
  };
}

const DEFAULT_TXN_FORM: TransactionFormData = {
  type: 'expense',
  amount: '',
  category_id: '',
  custom_category: '',
  account_id: '',
  custom_account: '',
  description: '',
  date: todayLocal(),
};

const DEFAULT_BUDGET_FORM: BudgetFormData = {
  category_id: '',
  limit: '',
  period: 'monthly',
  ...getMonthRange(),
};

const DEFAULT_TODO_FORM: TodoFormData = {
  title: '',
  content: '',
  priority: 'medium',
  due_date: '',
};

const DEFAULT_SUBJECT_FORM: SubjectFormData = {
  name: '',
  color: SUBJECT_COLORS[0],
};

const EMPTY_STUDY_STATS: StudyStats = {
  total_sessions: 0,
  total_seconds: 0,
  this_week_seconds: 0,
  this_month_seconds: 0,
};

export function useDemoTransactions(): UseTransactionsReturn {
  const [filterType, setFilterType] = useState('all');
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState<TransactionFormData>({ ...DEFAULT_TXN_FORM });
  const [editingId, setEditingId] = useState<string | null>(null);

  const hasActiveFilters = Boolean(
    filterType !== 'all' || search || filterCategory || dateFrom || dateTo
  );

  const resetFilters = useCallback(() => {
    setFilterType('all');
    setSearch('');
    setFilterCategory('');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  }, []);

  return {
    transactions: [],
    loading: false,
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    monthIncome: 0,
    monthExpense: 0,
    topExpenses: [],
    expenseByCategory: [],
    filtered: [],
    paginated: [],
    currentPage: page,
    totalPages: 1,
    filterType,
    setFilterType: (t: string) => {
      setFilterType(t);
      setPage(1);
    },
    search,
    setSearch: (s: string) => {
      setSearch(s);
      setPage(1);
    },
    filterCategory,
    setFilterCategory: (c: string) => {
      setFilterCategory(c);
      setPage(1);
    },
    dateFrom,
    setDateFrom: (d: string) => {
      setDateFrom(d);
      setPage(1);
    },
    dateTo,
    setDateTo: (d: string) => {
      setDateTo(d);
      setPage(1);
    },
    setPage,
    resetFilters,
    hasActiveFilters,
    form,
    setForm,
    editingId,
    addTransactions: async () => true,
    updateTransaction: async () => true,
    startEdit: () => {},
    cancelEdit: () => {
      setEditingId(null);
      setForm({ ...DEFAULT_TXN_FORM });
    },
    stopEditing: () => setEditingId(null),
    deleteTransaction: async () => {},
    addCategory: async () => {},
    deleteCategory: async () => {},
    categories: [],
    accounts: [],
    addAccount: async () => {},
    updateAccount: async () => {},
    deleteAccount: async () => {},
  };
}

export function useDemoBudgets(): UseBudgetsReturn {
  const [form, setForm] = useState<BudgetFormData>({ ...DEFAULT_BUDGET_FORM });
  const [editingId, setEditingId] = useState<string | null>(null);
  const refreshBudgets = useCallback(async () => {}, []);

  return {
    budgets: [],
    categories: [],
    form,
    setForm,
    editingId,
    loading: false,
    totalBudget: 0,
    totalSpent: 0,
    addBudget: async () => {},
    deleteBudget: async () => {},
    startEdit: () => {},
    saveEdit: async () => {},
    cancelEdit: () => {
      setEditingId(null);
      setForm({ ...DEFAULT_BUDGET_FORM });
    },
    refreshBudgets,
  };
}

export function useDemoTodos(): UseTodosReturn {
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [form, setForm] = useState<TodoFormData>({ ...DEFAULT_TODO_FORM });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [reminderDays, setReminderDaysState] = useState(3);

  const setReminderDays = (raw: string) => {
    const value = Math.floor(Number(raw));
    if (Number.isFinite(value) && value >= 1) {
      setReminderDaysState(Math.min(value, 30));
    }
  };

  return {
    todos: [],
    allTodos: [],
    loading: false,
    filter,
    setFilter,
    form,
    setForm,
    editingId,
    stats: { total: 0, active: 0, completed: 0 },
    reminderDays,
    setReminderDays,
    dueSoonTodos: [],
    addTodo: async () => ({ error: null }),
    toggleTodo: async () => {},
    deleteTodo: async () => {},
    reorderTodos: async () => {},
    startEdit: () => {},
    saveEdit: async () => {},
    cancelEdit: () => {
      setEditingId(null);
      setForm({ ...DEFAULT_TODO_FORM });
    },
    fetchTodos: async () => {},
  };
}

export function useDemoSubjects(): UseSubjectsReturn {
  const [form, setForm] = useState<SubjectFormData>({ ...DEFAULT_SUBJECT_FORM });
  const [editingId, setEditingId] = useState<string | null>(null);

  return {
    subjects: [],
    loading: false,
    form,
    setForm,
    editingId,
    addSubject: async () => ({ error: null }),
    deleteSubject: async () => {},
    startEdit: () => {},
    saveEdit: async () => {},
    cancelEdit: () => {
      setEditingId(null);
      setForm({ ...DEFAULT_SUBJECT_FORM });
    },
    fetchSubjects: async () => {},
  };
}

export function useDemoStudyStats(): UseStudyStatsReturn {
  const refreshStats = useCallback(async () => {}, []);
  const recentSessions: StudySession[] = [];

  return {
    stats: EMPTY_STUDY_STATS,
    todaySeconds: 0,
    recentSessions,
    loading: false,
    refreshStats,
    deleteSession: async () => {},
    dailySeconds: {},
    streak: 0,
  };
}

export function useDemoStudyTimer(): UseStudyTimerReturn {
  const [mode, setMode] = useState<StudyMode>('pomodoro');
  const [phase, setPhase] = useState<PomodoroPhase>('work');
  const [isRunning, setIsRunning] = useState(false);
  const [settings, setSettings] = useState<PomodoroSettings>({
    ...DEFAULT_POMODORO_SETTINGS,
  });
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);

  return {
    mode,
    setMode,
    phase,
    isRunning,
    elapsedSeconds: 0,
    phaseTimeLeft: settings.workMinutes * 60,
    pomodoroCount: 0,
    settings,
    updateSettings: (patch: Partial<PomodoroSettings>) =>
      setSettings((prev) => ({ ...prev, ...patch })),
    selectedSubjectId,
    setSelectedSubjectId,
    start: () => setIsRunning(true),
    pause: () => setIsRunning(false),
    skipBreak: () => setPhase('work'),
    completeSession: async () => {
      setIsRunning(false);
    },
    cancelSession: async () => {
      setIsRunning(false);
    },
  };
}

export function useDemoProfile() {
  const [profile] = useState<ProfileInfo>({
    username: 'Demo User',
    avatar: '',
    birthDate: '',
    gender: '',
  });

  return {
    profile,
    loading: false,
    saving: false,
    error: null as string | null,
    saveProfile: async () => true,
    uploadAvatar: async (): Promise<string | null> => null,
  };
}
