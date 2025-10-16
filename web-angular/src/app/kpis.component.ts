import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MsalService } from '@azure/msal-angular';

@Component({
  selector: 'app-kpis',
  standalone: true,
  template: `
    <button (click)="login()">Login</button>
    <button (click)="load()">Chamar /kpis</button>
    <pre>{{ data | json }}</pre>
  `
})
export class KpisComponent {
  data: any;
  private api = 'http://localhost:3333/api/v1/kpis';
  constructor(private http: HttpClient, private msal: MsalService) {}
  login() { this.msal.loginRedirect(); }
  load() {
    this.http.get(this.api).subscribe({
      next: (res) => (this.data = res),
      error: (err) => (this.data = err),
    });
  }
}
