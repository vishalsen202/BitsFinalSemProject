import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormArray, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/services/common.service';
import { PersonalSettingsService } from 'src/app/services/personal-settings.service';
import { Category } from 'src/app/services/auth.service';

@Component({
  selector: 'app-personal-settings',
  templateUrl: './personal-settings.component.html',
  styleUrls: ['./personal-settings.component.scss'],
})
export class PersonalSettingsComponent {
  
  passwordForm!: FormGroup;
  addCategoryForm!: FormGroup;
  
  allCategories: Category[] = [];
  standardCategories: Category[] = [];
  customCategories: Category[] = [];
  
  submittedAddCategory = false;

  emailForDeletion: string = '';
  showDeleteModal: boolean = false;
  userEmail: string = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private commonService: CommonService,
    private settingsService: PersonalSettingsService
  ) {
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
    });

    this.addCategoryForm = this.fb.group({
      newCategoryName: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.userEmail = localStorage.getItem('emailId') || '';
    this.loadCategories();
  }

  loadCategories() {
    this.commonService.showLoader();
    this.settingsService.getAllUserCategories().subscribe({
      next: (categories: Category[]) => {
        this.allCategories = categories;
        this.commonService.setAllUserCategories(categories);
        this.standardCategories = categories.filter(cat => cat.isStandard);
        this.customCategories = categories.filter(cat => !cat.isStandard); // Populate customCategories separately
        this.commonService.hideLoader();
      },
      error: (err) => {
        console.error('Failed to load categories:', err);
        alert('Failed to load categories: ' + (err.error?.error || 'Unknown error.'));
        this.commonService.hideLoader();
      }
    });
  }

  get addCatForm() {
    return this.addCategoryForm.controls;
  }

  addCategory() {
    this.submittedAddCategory = true;
    if (this.addCategoryForm.invalid) {
      return;
    }

    const newCategoryName = this.addCategoryForm.value.newCategoryName.trim();

    // Check for duplicate against ALL current categories (standard + custom)
    if (this.allCategories.some(cat => cat.name.toLowerCase() === newCategoryName.toLowerCase())) {
      alert('Category already exists!');
      return;
    }

    // Create a new array of custom categories including the new one, each as a Category object
    const updatedCustomCategories = [...this.customCategories, { name: newCategoryName, isStandard: false }];

    this.commonService.showLoader();
    // Call the service with the array of Category objects
    this.settingsService.updateUserCustomCategories(updatedCustomCategories).subscribe({
      next: (categories: Category[]) => {
        this.commonService.setAllUserCategories(categories); // Update common service with the full list from backend
        this.loadCategories(); // Reload to refresh local lists
        this.addCategoryForm.reset();
        this.submittedAddCategory = false;
        alert('Category added successfully!');
        this.commonService.hideLoader();
      },
      error: (err) => {
        console.error('Failed to add category:', err);
        alert('Failed to add category: ' + (err.error?.error || 'Unknown error.'));
        this.commonService.hideLoader();
      }
    });
  }

  deleteCategory(categoryName: string) {
    if (!confirm(`Are you sure you want to delete the category "${categoryName}"? This action cannot be undone and will affect related expenses.`)) {
      return;
    }

    // Filter out the category to be deleted to create the new array of custom categories
    const updatedCustomCategories = this.customCategories.filter(cat => cat.name !== categoryName);

    this.commonService.showLoader();
    // Call the service with the filtered array of Category objects
    this.settingsService.updateUserCustomCategories(updatedCustomCategories).subscribe({
      next: (categories: Category[]) => {
        this.commonService.setAllUserCategories(categories); // Update common service
        this.loadCategories(); // Reload to refresh local lists
        alert('Category deleted successfully!');
        this.commonService.hideLoader();
      },
      error: (err) => {
        console.error('Failed to delete category:', err);
        alert('Failed to delete category: ' + (err.error?.error || 'Unknown error.'));
        this.commonService.hideLoader();
      }
    });
  }

  changePassword() {
    if (this.passwordForm.invalid) {
      alert('Please fill in all password fields.');
      return;
    }

    this.commonService.showLoader();
    this.settingsService.changePassword(this.passwordForm.value).subscribe({
      next: () => {
        this.passwordForm.reset();
        this.commonService.hideLoader();
        alert('Password updated successfully.');
      },
      error: (err) => {
        alert(err.error?.error || 'Password update failed.');
        this.commonService.hideLoader();
      },
    });
  }

  confirmDelete() {
    if (this.emailForDeletion !== this.userEmail) {
      alert('Email does not match.');
      return;
    }

    this.commonService.showLoader();
    this.settingsService
      .deleteAccount({ email: this.emailForDeletion })
      .subscribe({
        next: () => {
          localStorage.clear();
          this.commonService.hideLoader();
          alert('Account deleted successfully.');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          console.error('Account deletion failed:', err);
          alert('Account deletion failed: ' + (err.error?.error || 'Unknown error.'));
          this.commonService.hideLoader();
        },
      });
  }

  openDeleteModal() {
    this.emailForDeletion = '';
    this.showDeleteModal = true;
  }

  cancelDelete() {
    this.showDeleteModal = false;
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}
