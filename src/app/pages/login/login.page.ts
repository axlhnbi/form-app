import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { UtilityService } from 'src/app/services/utility.service';
import { NavController } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false
})
export class LoginPage {
  email = '';
  password = '';

  isShowPass = false;

  constructor(
    private authService: AuthService,
    public utility: UtilityService,
    private navCtrl: NavController
  ) {}

  ngOnInit(){
    const token = this.authService.getToken();
    if(token){
      this.navCtrl.navigateRoot('tabs/tab1');
    }
  }

  async login() {
    await this.utility.showLoader(true);
    try {
      const res = await this.authService.login(this.email, this.password).toPromise();
      if(res){
        this.utility.dismissLoader();
        this.navCtrl.navigateRoot('tabs/tab1');
        this.email = '';
        this.password = '';
      }
    } catch (error: any) {
      this.utility.dismissLoader();
      const message = error.error?.error || 'Login gagal. Periksa email dan kata sandi.';
      this.utility.showToast('bottom', message, 'danger');
    }
  }

  handleShowPass(){
   this.isShowPass = !this.isShowPass;
  }
}