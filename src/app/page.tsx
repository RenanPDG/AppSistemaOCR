'use client';

import * as React from 'react';
import type { Expense } from '@/lib/types';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import {
  LayoutDashboard,
  PlusCircle,
  List,
  DollarSign,
} from 'lucide-react';
import Dashboard from '@/components/dashboard';
import ExpenseForm from '@/components/expense-form';
import ExpenseList from '@/components/expense-list';

type View = 'dashboard' | 'add' | 'list';

export default function Home() {
  const [view, setView] = React.useState<View>('dashboard');
  const [expenses, setExpenses] = React.useState<Expense[]>([]);

  React.useEffect(() => {
    // Load expenses from local storage on initial render
    const storedExpenses = localStorage.getItem('expenses');
    if (storedExpenses) {
      setExpenses(JSON.parse(storedExpenses));
    }
  }, []);

  const updateExpenses = (newExpenses: Expense[]) => {
    setExpenses(newExpenses);
    localStorage.setItem('expenses', JSON.stringify(newExpenses));
  };

  const addExpense = (newExpenseData: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...newExpenseData,
      id: new Date().toISOString() + Math.random(),
    };
    updateExpenses([...expenses, newExpense]);
  };

  const deleteExpense = (id: string) => {
    updateExpenses(expenses.filter((expense) => expense.id !== id));
  };

  const totalExpenses = expenses.reduce((acc, exp) => acc + exp.amount, 0);

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Logo />
            <h1 className="text-xl font-semibold">FiscalFlow</h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => setView('dashboard')}
                isActive={view === 'dashboard'}
                tooltip="Dashboard"
              >
                <LayoutDashboard />
                <span>Dashboard</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => setView('add')}
                isActive={view === 'add'}
                tooltip="Add Expense"
              >
                <PlusCircle />
                <span>Add Expense</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => setView('list')}
                isActive={view === 'list'}
                tooltip="All Expenses"
              >
                <List />
                <span>All Expenses</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur-sm md:px-6">
          <SidebarTrigger className="md:hidden" />
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <DollarSign className="h-4 w-4" />
            <span>Total Expenses: ${totalExpenses.toFixed(2)}</span>
          </div>
          <Button onClick={() => setView('add')}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Expense
          </Button>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6">
          {view === 'dashboard' && <Dashboard expenses={expenses} />}
          {view === 'add' && <ExpenseForm addExpense={addExpense} setActiveView={setView} />}
          {view === 'list' && (
            <ExpenseList expenses={expenses} deleteExpense={deleteExpense} />
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
