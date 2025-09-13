import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Category } from 'src/app/services/auth.service';
import { CommonService } from 'src/app/services/common.service';
import { ExpenseService } from 'src/app/services/expense.service';
import { PersonalSettingsService } from 'src/app/services/personal-settings.service';

@Component({
  selector: 'app-auto-expense',
  templateUrl: './auto-expense.component.html',
  styleUrls: ['./auto-expense.component.scss']
})
export class AutoExpenseComponent {

  autoExpenseForm: FormGroup;
  autoExpenses: any[] = [];
  submitted = false;
  allCategories: Category[] = [];
  showOtherCategory = false;
  today = new Date().toISOString().split('T')[0];

  constructor(
    private fb: FormBuilder,
    private expenseService: ExpenseService,
    private commonService: CommonService,
    private personalSer: PersonalSettingsService
  ) {
    this.autoExpenseForm = this.fb.group({
      title: ['', Validators.required],
      category: ['', Validators.required],
      amount: [null, [Validators.required, Validators.min(1)]],
      frequency: ['monthly', Validators.required],
      startDate: ['', Validators.required],
      otherCategory: ['']
    });
  }

  ngOnInit(): void {
    this.loadAllCategories();
    this.loadAutoExpenses();
  }

  loadAllCategories() {
    this.commonService.showLoader();
    this.personalSer.getAllUserCategories().subscribe({
      next: (res) => {
        this.allCategories = res;
        this.commonService.hideLoader();
      },
      error: (err) => {
        console.error('Error fetching categories:', err);
        this.commonService.hideLoader();
      }
    });
  }

  loadAutoExpenses() {
    this.commonService.showLoader();
    this.expenseService.getAutoExpenses().subscribe({
      next: (res) => {
        this.autoExpenses = res;
        this.commonService.hideLoader();
      },
      error: (err) => {
        console.error('Error fetching automatic expenses:', err);
        this.commonService.hideLoader();
      }
    });
  }

  get form() { return this.autoExpenseForm.controls; }

  onCategoryChange() {
    this.showOtherCategory = this.form['category'].value === 'Other';
    if (!this.showOtherCategory) {
      this.form['otherCategory'].setValue('');
      this.form['otherCategory'].clearValidators();
    } else {
      this.form['otherCategory'].setValidators(Validators.required);
    }
    this.form['otherCategory'].updateValueAndValidity();
  }

  submitAutomaticExpense(): void {
    this.submitted = true;
    if (this.autoExpenseForm.invalid) {
      return;
    }

    const newExpense = {
      title: this.form['title'].value,
      category: this.form['category'].value === 'Other' ? this.form['otherCategory'].value : this.form['category'].value,
      amount: this.form['amount'].value,
      frequency: this.form['frequency'].value,
      startDate: this.form['startDate'].value,
    };
    
    this.commonService.showLoader();
    this.expenseService.addAutoExpense(newExpense).subscribe({
      next: () => {
        alert('Automatic expense saved!');
        this.autoExpenseForm.reset({ frequency: 'monthly' });
        this.submitted = false;
        this.showOtherCategory = false;
        this.loadAutoExpenses(); // Reload the table after adding
      },
      error: (err) => {
        alert('Failed to save automatic expense.');
        console.error(err);
        this.commonService.hideLoader();
      }
    });
  }

  deleteRow(id: string) {
    if(confirm("Are you sure you want to delete this automatic expense?")) {
      this.commonService.showLoader();
      this.expenseService.deleteAutoExpense(id).subscribe({
        next: () => {
          this.loadAutoExpenses(); // Reload the table after deleting
          this.commonService.hideLoader();
        },
        error: (err) => {
          alert('Failed to delete automatic expense.');
          console.error(err);
          this.commonService.hideLoader();
        }
      });
    }
  }

  exportAllToExpenses(): void {
    if (this.autoExpenses.length === 0) {
      alert('No expenses to add.');
      return;
    }

    this.commonService.showLoader();
    this.expenseService.addMultipleExpenses(this.autoExpenses).subscribe({
      next: () => {
        alert('Automatic expenses added to your main expense list!');
        this.loadAutoExpenses(); // Reload to show remaining auto expenses, if any
      },
      error: (err) => {
        alert('Failed to add automatic expenses.');
        console.error(err);
        this.commonService.hideLoader();
      }
    });
  }

  resetForm() {
    this.autoExpenseForm.reset({ frequency: 'monthly' });
    this.submitted = false;
    this.showOtherCategory = false;
  }
}
