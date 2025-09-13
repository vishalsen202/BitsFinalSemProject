import { Component, ViewChild } from '@angular/core';
import { AuthService } from 'src/app/services/auth.service';
import { CommonService } from 'src/app/services/common.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent {

  activeTab: any = 'expenses';
  userName: any = ''

  constructor(
    private commonService: CommonService,
    private authService: AuthService
  ) {}

  ngOnInit(): void{
    this.authService.isLoggedIn$.subscribe((loggedIn) => {
      if (loggedIn) {
        this.userName = '';
        this.userName =
          localStorage.getItem('emailId')?.split('@')[0] || '';
      }
    });
  }

  onTabChange(tab: string) {
    this.commonService.showLoader();
    this.activeTab = tab;
    this.commonService.hideLoader();
  }
}
