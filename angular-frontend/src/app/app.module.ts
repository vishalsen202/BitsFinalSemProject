import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { NgxSpinnerModule } from 'ngx-spinner';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ExpenseInfoComponent } from './components/dashboard/expense-info/expense-info.component';
import { StatsInfoComponent } from './components/dashboard/stats-info/stats-info.component';
import { NgChartsModule } from 'ng2-charts';
import { PersonalSettingsComponent } from './components/personal-settings/personal-settings.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';
import { AutoExpenseComponent } from './components/dashboard/auto-expense/auto-expense.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    DashboardComponent,
    ExpenseInfoComponent,
    StatsInfoComponent,
    PersonalSettingsComponent,
    ResetPasswordComponent,
    AutoExpenseComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    HttpClientModule,
    BrowserAnimationsModule,
    NgxSpinnerModule,
    NgbModule,
    NgChartsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
