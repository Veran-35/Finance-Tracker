'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/app/components/Sidebar';
import { Header } from '@/app/components/Header';
import { OverviewTab } from '@/app/components/tabs/OverviewTab';
import { TransactionsTab } from '@/app/components/tabs/TransactionsTab';
import { BudgetTab } from '@/app/components/tabs/BudgetTab';
import { TodoTab } from '@/app/components/tabs/TodoTab';
import { StudyTimerTabContent } from '@/app/components/tabs/StudyTimerTab';
import { SettingsTabContent } from '@/app/components/tabs/SettingsTab';
import { TransactionModal } from '@/app/components/TransactionModal';
import { CommandPalette, type Command } from '@/app/components/CommandPalette';
import { NAV_ITEMS } from '@/app/data/initial-data';
import { useNavigation } from '@/app/hooks/useNavigation';
import {
  useDemoBudgets,
  useDemoProfile,
  useDemoStudyStats,
  useDemoStudyTimer,
  useDemoSubjects,
  useDemoTodos,
  useDemoTransactions,
} from '@/app/hooks/useDemoHooks';

export default function DemoDashboardPage() {
  const router = useRouter();
  const txn = useDemoTransactions();
  const nav = useNavigation();
  const bgt = useDemoBudgets();
  const todo = useDemoTodos();
  const studyStats = useDemoStudyStats();
  const studySubj = useDemoSubjects();
  const studyTimer = useDemoStudyTimer();
  const profileState = useDemoProfile();

  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const commands = useMemo<Command[]>(
    () => [
      ...NAV_ITEMS.map((n) => ({
        id: `nav-${n.id}`,
        label: `Buka ${n.label}`,
        icon: n.icon,
        run: () => nav.setActiveTab(n.id),
      })),
      {
        id: 'new-txn',
        label: 'Transaksi Baru',
        icon: '💸',
        hint: '⏎',
        run: () => {
          txn.stopEditing();
          nav.setActiveTab('transaksi');
          nav.setShowModal(true);
        },
      },
    ],
    [nav, txn]
  );

  return (
    <div className="bg-cream min-h-screen text-dark flex">
      <Sidebar
        activeTab={nav.activeTab}
        sidebarOpen={nav.sidebarOpen}
        balance={txn.balance}
        totalIncome={txn.totalIncome}
        totalExpense={txn.totalExpense}
        onTabChange={nav.setActiveTab}
        onToggleSidebar={() => nav.setSidebarOpen(!nav.sidebarOpen)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          activeTab={nav.activeTab}
          onOpenSidebar={() => nav.setSidebarOpen(true)}
          dueSoon={todo.dueSoonTodos}
          reminderDays={todo.reminderDays}
          demoMode
          onExitDemo={() => router.push('/login')}
        />

        <main className="py-7 px-8 max-w-[1400px] w-full mx-auto max-lg:p-4">
          {nav.activeTab === 'overview' && (
            <OverviewTab
              balance={txn.balance}
              totalExpense={txn.totalExpense}
              monthIncome={txn.monthIncome}
              monthExpense={txn.monthExpense}
              topExpenses={txn.topExpenses}
              expenseByCategory={txn.expenseByCategory}
              transactions={txn.transactions}
              categories={txn.categories}
              accounts={txn.accounts}
              loading={txn.loading}
            />
          )}

          {nav.activeTab === 'transaksi' && (
            <TransactionsTab
              txn={txn}
              onEdit={(transaction) => {
                txn.startEdit(transaction);
                nav.setShowModal(true);
              }}
              onAddNew={() => {
                txn.stopEditing();
                nav.setShowModal(true);
              }}
            />
          )}

          {nav.activeTab === 'budget' && (
            <BudgetTab budget={bgt} categories={txn.categories} />
          )}

          {nav.activeTab === 'todos' && <TodoTab todo={todo} />}

          {nav.activeTab === 'study' && (
            <StudyTimerTabContent
              stats={studyStats}
              subj={studySubj}
              timer={studyTimer}
            />
          )}

          {nav.activeTab === 'setting' && (
            <SettingsTabContent txn={txn} profileState={profileState} />
          )}
        </main>
      </div>

      <TransactionModal
        open={nav.showModal}
        form={txn.form}
        categories={txn.categories}
        accounts={txn.accounts}
        isEditing={!!txn.editingId}
        onFormChange={txn.setForm}
        onSubmit={async (rows) => {
          const ok = txn.editingId
            ? await txn.updateTransaction()
            : await txn.addTransactions(rows);
          if (ok) nav.setShowModal(false);
          return ok;
        }}
        onBackdrop={() => {
          if (txn.editingId) txn.cancelEdit();
          nav.setShowModal(false);
        }}
        onDiscard={() => {
          txn.cancelEdit();
          nav.setShowModal(false);
        }}
      />

      {paletteOpen && (
        <CommandPalette
          onClose={() => setPaletteOpen(false)}
          commands={commands}
        />
      )}
    </div>
  );
}
