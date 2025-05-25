import { Component, OnInit } from '@angular/core';
import { AuthService } from './services/auth.service';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';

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
    private alertCtrl: AlertController,
    public router: Router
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

  async confirmLogout(){
    const alert = await this.alertCtrl.create({
      header: 'Konfirmasi Keluar',
      message: 'Yakin ingin keluar?',
      cssClass: 'alert',
      buttons: [
        {
          text: 'Keluar',
          handler: () => {
            this.logout();
          }
        },
        { text: 'Batal', role: 'cancel' }
      ]
    });

    alert.present();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}