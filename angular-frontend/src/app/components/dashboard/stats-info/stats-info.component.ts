import { Component } from '@angular/core';
import { ChartType, ChartData, ChartOptions } from 'chart.js';
import { CommonService } from 'src/app/services/common.service';
import { ExpenseService } from 'src/app/services/expense.service';

@Component({
  selector: 'app-stats-info',
  templateUrl: './stats-info.component.html',
  styleUrls: ['./stats-info.component.scss'],
})
export class StatsInfoComponent {
  
  pieChartType: ChartType = 'pie';
  pieChartData!: ChartData<'pie', number[], string>;
  pieChartOptions: ChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#333'
        }
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const value = context.parsed || 0;
            return `${label}: ₹${value}`;
          }
        }
      }
    }
  };

  categoryTotals: { [key: string]: number } = {};

  constructor(
    private expenseService: ExpenseService,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.fetchStats();
  }

  fetchStats() {
    this.commonService.showLoader();
    this.expenseService.getExpenses().subscribe({
      next: (res) => {
        const categoryTotals: { [key: string]: number } = {};

        res.forEach((expense: any) => {
          const cat = expense.category;
          categoryTotals[cat] = (categoryTotals[cat] || 0) + expense.amount;
        });

        this.categoryTotals = categoryTotals;

        this.pieChartData = {
          labels: Object.keys(categoryTotals),
          datasets: [
            {
              data: Object.values(categoryTotals),
              backgroundColor: [
                '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
                '#FF9F40', '#C9CBCF', '#8ED1FC', '#FF8A65', '#D4E157'
              ]
            }
          ]
        };

        this.commonService.hideLoader();
      },
      error: () => this.commonService.hideLoader()
    });
  }
}
