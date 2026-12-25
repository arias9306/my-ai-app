import { Component, signal } from '@angular/core';
import { ExpenseForm } from './expenses/expense-form';
import { ExpenseList } from './expenses/expnese-list';
import { MonthSummary } from './expenses/month-summary';
import { CopilotChat } from '@copilotkit/angular';
import { registerExpenseTools } from './ai/expense-tools';
import { registerSpendingCard } from './ai/spending-card';
import { registerDeleteApproval } from './ai/delete-approval';

@Component({
  imports: [ExpenseForm, ExpenseList, MonthSummary, CopilotChat],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('expense-tracker');

  constructor() {
    registerExpenseTools();
    registerSpendingCard();
    registerDeleteApproval();
  }
}
