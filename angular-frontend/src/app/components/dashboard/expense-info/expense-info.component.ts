import { Component, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/services/common.service';
import { ExpenseService } from 'src/app/services/expense.service';
import { PersonalSettingsService } from 'src/app/services/personal-settings.service';
import { Category } from 'src/app/services/auth.service';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-expense-info',
  templateUrl: './expense-info.component.html',
  styleUrls: ['./expense-info.component.scss'],
})
export class ExpenseInfoComponent {
  expenseForm!: FormGroup;
  editForm!: FormGroup;
  expenses: any[] = [];

  submitted = false;
  editSubmitted = false;

  showOtherCategoryAdd = false;
  showOtherCategoryEdit = false;

  currentEditingId: string = '';

  allCategories: Category[] = [];

  fromDate: string = '';
  toDate: string = '';
  today: string = new Date().toISOString().split('T')[0];
  originalExpenses: any[] = [];

  @ViewChild('editModal') editModal: any;

  constructor(
    private fb: FormBuilder,
    private dashboardService: ExpenseService,
    private modalService: NgbModal,
    private commonService: CommonService,
    private personalSer: PersonalSettingsService
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.getExpenses();
    this.loadAllCategories();
  }

  initForms() {
    this.expenseForm = this.fb.group({
      title: ['', Validators.required],
      category: ['', Validators.required],
      otherCategory: [''],
      amount: ['', [Validators.required, Validators.min(1)]],
      date: ['', Validators.required],
    });

    this.editForm = this.fb.group({
      title: ['', Validators.required],
      category: ['', Validators.required],
      otherCategory: [''],
      amount: ['', [Validators.required, Validators.min(1)]],
      date: ['', Validators.required],
    });
  }

  get form() {
    return this.expenseForm.controls;
  }

  get edit() {
    return this.editForm.controls;
  }

  loadAllCategories() {
    this.commonService.showLoader();
    const categoriesFromService = this.commonService.getAllUserCategories();
    if (categoriesFromService && categoriesFromService.length > 0) {
      this.allCategories = categoriesFromService;
      this.commonService.hideLoader();
    } else {
      this.personalSer.getAllUserCategories().subscribe({
        next: (cats: Category[]) => {
          this.allCategories = cats;
          this.commonService.setAllUserCategories(cats);
          this.commonService.hideLoader();
        },
        error: (err) => {
          console.error('Failed to load all categories:', err);
          this.allCategories = [];
          this.commonService.hideLoader();
        },
      });
    }
  }

  onCategoryChange(formType: 'add' | 'edit') {
    if (formType === 'add') {
      const category = this.form['category'].value;
      this.showOtherCategoryAdd = category === 'Other';
      if (this.showOtherCategoryAdd) {
        this.form['otherCategory'].setValidators(Validators.required);
      } else {
        this.form['otherCategory'].clearValidators();
        this.form['otherCategory'].setValue('');
      }
      this.form['otherCategory'].updateValueAndValidity();
    } else {
      const category = this.edit['category'].value;
      this.showOtherCategoryEdit = category === 'Other';
      if (this.showOtherCategoryEdit) {
        this.edit['otherCategory'].setValidators(Validators.required);
      } else {
        this.edit['otherCategory'].clearValidators();
        this.edit['otherCategory'].setValue('');
      }
      this.edit['otherCategory'].updateValueAndValidity();
    }
  }

  submitExpense() {
    this.submitted = true;
    if (this.expenseForm.invalid) return;

    const payload = {
      ...this.expenseForm.value,
      category:
        this.expenseForm.value.category === 'Other'
          ? this.expenseForm.value.otherCategory
          : this.expenseForm.value.category,
    };

    this.commonService.showLoader();
    this.dashboardService.addExpense(payload).subscribe({
      next: () => {
        this.expenseForm.reset();
        this.expenseForm.get('category')?.setValue('');
        this.submitted = false;
        this.showOtherCategoryAdd = false;
        this.getExpenses();
        this.loadAllCategories();
        this.commonService.hideLoader();
      },
      error: (err) => {
        console.error('Error adding expense:', err);
        alert(
          'Failed to add expense: ' + (err.error?.error || 'Unknown error.')
        );
        this.commonService.hideLoader();
      },
    });
  }

  clearForm() {
    this.expenseForm.reset();
    this.submitted = false;
    this.showOtherCategoryAdd = false;

    Object.keys(this.expenseForm.controls).forEach((field) => {
      const control = this.expenseForm.get(field);
      control?.setErrors(null);
    });
  }

  getExpenses() {
    this.commonService.showLoader();
    this.dashboardService.getExpenses().subscribe({
      next: (res) => {
        this.expenses = res.sort(
          (a: any, b: any) =>
            new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        this.originalExpenses = [...this.expenses];
        this.commonService.hideLoader();
      },
      error: (err) => {
        console.error('Error fetching expenses:', err);
        alert(
          'Failed to load expenses: ' + (err.error?.error || 'Unknown error.')
        );
        this.commonService.hideLoader();
      },
    });
  }

  filterByDate() {
    if (!this.fromDate || !this.toDate) return;
    this.commonService.showLoader();
    const from = new Date(this.fromDate).setHours(0, 0, 0, 0);
    const to = new Date(this.toDate).setHours(23, 59, 59, 999);

    this.expenses = this.originalExpenses.filter((exp) => {
      const expDate = new Date(exp.date).getTime();
      return expDate >= from && expDate <= to;
    });
    this.commonService.hideLoader();
  }

  resetFilter() {
    this.expenses = [...this.originalExpenses];
    this.fromDate = '';
    this.toDate = '';
  }

  deleteExpense(id: string) {
    if (!confirm('Are you sure to delete this expense?')) return;
    this.commonService.showLoader();
    this.dashboardService.deleteExpense(id).subscribe({
      next: () => {
        this.getExpenses();
        this.commonService.hideLoader();
      },
      error: (err) => {
        console.error('Error deleting expense:', err);
        alert(
          'Failed to delete expense: ' + (err.error?.error || 'Unknown error.')
        );
        this.commonService.hideLoader();
      },
    });
  }

  openEditModal(expense: any) {
    this.currentEditingId = expense._id;

    const foundCategory = this.allCategories.find(
      (cat) => cat.name === expense.category
    );

    let categoryForDropdown: string;
    let otherCategoryValue: string = '';

    if (foundCategory) {
      categoryForDropdown = foundCategory.name;
    } else {
      categoryForDropdown = 'Other';
      otherCategoryValue = expense.category;
    }

    this.editForm.patchValue({
      title: expense.title,
      category: categoryForDropdown,
      otherCategory: otherCategoryValue,
      amount: expense.amount,
      date: expense.date?.substring(0, 10),
    });

    this.showOtherCategoryEdit = categoryForDropdown === 'Other';
    if (this.showOtherCategoryEdit) {
      this.edit['otherCategory'].setValidators(Validators.required);
    } else {
      this.edit['otherCategory'].clearValidators();
    }
    this.edit['otherCategory'].updateValueAndValidity();

    this.editSubmitted = false;
    this.modalService.open(this.editModal, { centered: true });
  }

  updateExpense() {
    this.editSubmitted = true;
    if (this.editForm.invalid) return;

    const updatedData = {
      ...this.editForm.value,
      category:
        this.editForm.value.category === 'Other'
          ? this.editForm.value.otherCategory
          : this.editForm.value.category,
    };

    this.commonService.showLoader();
    this.dashboardService
      .updateExpense(this.currentEditingId, updatedData)
      .subscribe({
        next: () => {
          this.modalService.dismissAll();
          this.getExpenses();
          this.commonService.hideLoader();
        },
        error: (err) => {
          console.error('Error updating expense:', err);
          alert(
            'Failed to update expense: ' +
              (err.error?.error || 'Unknown error.')
          );
          this.commonService.hideLoader();
        },
      });
  }

  exportToPdf(): void {
    this.commonService.showLoader();
    if (this.expenses.length === 0) {
      alert('No data to export.');
      this.commonService.hideLoader();
      return;
    }
    const doc: any = new jsPDF();
    const title = 'Expense Information Report';
    const margin = 10;
    let startY = 20;

    const headers = ['Date', 'Title', 'Amount', 'Category'];
    const colWidths = [30, 80, 20, 40];

    doc.setFontSize(16);
    doc.text(title, margin, startY);
    startY += 10;

    doc.setFontSize(12);
    let startX = margin;
    headers.forEach((header, index) => {
      doc.text(header, startX, startY);
      startX += colWidths[index];
    });
    startY += 5;
    doc.line(margin, startY, doc.internal.pageSize.width - margin, startY);
    startY += 5;

    doc.setFontSize(10);
    this.expenses.forEach((expense) => {
      let currentX = margin;
      const expenseData = [
        new Date(expense.date).toLocaleDateString(),
        expense.title,
        expense.amount,
        expense.category,
      ];

      expenseData.forEach((data, index) => {
        doc.text(String(data), currentX, startY);
        currentX += colWidths[index];
      });

      startY += 7;

      if (startY >= doc.internal.pageSize.height - margin) {
        doc.addPage();
        startY = margin;

        let startXNewPage = margin;
        doc.setFontSize(12);
        headers.forEach((header, index) => {
          doc.text(header, startXNewPage, startY);
          startXNewPage += colWidths[index];
        });
        startY += 5;
        doc.line(margin, startY, doc.internal.pageSize.width - margin, startY);
        startY += 5;
        doc.setFontSize(10);
      }
    });
    doc.save('expenses.pdf');
    this.commonService.hideLoader();
  }

  exportToCsv(): void {
    this.commonService.showLoader();
    if (this.expenses.length === 0) {
      alert('No data to export.');
      this.commonService.hideLoader();
      return;
    }

    // Prepare the headers and data for the CSV file
    const headers = ['Date', 'Title', 'Amount', 'Category'];
    const csvContent = [
      headers.join(','),
      ...this.expenses.map(
        (expense) =>
          `${new Date(
            expense.date
          ).toLocaleDateString()},"${expense.title.replace(/"/g, '""')}",${
            expense.amount
          },"${expense.category.replace(/"/g, '""')}"`
      ),
    ].join('\n');

    // Create a Blob and trigger the download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.setAttribute('href', URL.createObjectURL(blob));
    link.setAttribute('download', 'expenses.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    this.commonService.hideLoader();
  }
}
