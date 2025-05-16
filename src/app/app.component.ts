import { Component, OnInit } from '@angular/core';
import { AuthService } from './services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false
})
export class AppComponent implements OnInit {
  isMobile: boolean = true;
  isAuthenticated: boolean = false;

  public appPages = [
    { title: 'Formulir', url: '/tabs/tab1', icon: 'document' },
    { title: 'Respon', url: '/tabs/tab2', icon: 'mail' },
    { title: 'Profil', url: '/tabs/tab3', icon: 'person' }
  ];

  constructor(
    private authService: AuthService,
    public router: Router,
  ) {
  }

  ngOnInit() {
    this.checkScreenSize();
    window.addEventListener('resize', () => this.checkScreenSize());

    this.authService.isAuthenticated().subscribe(auth => {
      this.isAuthenticated = auth;
      if (!auth) {
        this.router.navigate(['/login']);
      }
    });

  }

  checkScreenSize() {
    this.isMobile = window.innerWidth < 768;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}