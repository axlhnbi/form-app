import { Component, OnInit } from '@angular/core';
import { AuthService } from './services/auth.service';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { LanguangeService } from './services/languange.service';
import { TranslateService } from '@ngx-translate/core';
import { EventsService } from './services/event.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false
})
export class AppComponent implements OnInit {
  isMobile: boolean = true;
  isAuthenticated: boolean = false;

  public appPages: any[] = [];

  constructor(
    private authService: AuthService,
    private alertCtrl: AlertController,
    private langService: LanguangeService,
    private translateServ: TranslateService,
    private events: EventsService,
    public router: Router
  ) {
  }

  async ngOnInit() {
    await this.langService.setInitialAppLanguange();

    this.setSideMenuName();

    this.events.subscribe('LANG:CHANGE', ( data ) => {
      this.setSideMenuName();
    });

    this.checkScreenSize();
    window.addEventListener('resize', () => this.checkScreenSize());

    this.authService.isAuthenticated().subscribe(auth => {
      this.isAuthenticated = auth;
      if (!auth) {
        this.router.navigate(['/login']);
      }
    });

  }

  openHomeScreen(){
    this.router.navigate(['/tabs/tab1']);
  }

  setSideMenuName(){
    this.translateServ.get(['TABS.form', 'TABS.response', 'TABS.profile']).subscribe(translations => {
      this.appPages = [
        { title: translations['TABS.form'], url: '/tabs/tab1', icon: 'document' },
        { title: translations['TABS.response'], url: '/tabs/tab2', icon: 'mail' },
        { title: translations['TABS.profile'], url: '/tabs/tab3', icon: 'person' }
      ];
    });
  }

  checkScreenSize() {
    this.isMobile = window.innerWidth < 768;
  }

  async confirmLogout(){
    const alert = await this.alertCtrl.create({
      header: this.translateServ.instant('PROFILE.logout_confirmation'),
      message: this.translateServ.instant('PROFILE.logout_conf_question'),
      cssClass: 'alert',
      buttons: [
        {
          text: this.translateServ.instant('PROFILE.logout'),
          handler: () => {
            this.logout();
          }
        },
        { text: this.translateServ.instant('CANCEL'), role: 'cancel' }
      ]
    });

    alert.present();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}