import { Injectable } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { Category } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class CommonService {

private _allUserCategories: Category[] = []; 
  
constructor(private spinner: NgxSpinnerService) {}

  showLoader() {
    this.spinner.show();
  }

  hideLoader(timeout: number = 2000) {
    setTimeout(() => {
      this.spinner.hide();
    }, timeout);
  }

  setAllUserCategories(categories: Category[]) {
    this._allUserCategories = categories;
  }

  getAllUserCategories(): Category[] {
    return [...this._allUserCategories];
  }

  clearAllUserCategories() {
    this._allUserCategories = [];
  }
}
