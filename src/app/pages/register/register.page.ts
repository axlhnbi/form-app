import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../services/auth.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: false
})
export class RegisterPage {
  name = '';
  email = '';
  password = '';
  cpassword = '';
  isShowPass = false;
  isShowCpass = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastController: ToastController,
    private translateServ: TranslateService
  ) {}

  async register() {
    try {
      await this.authService.register(this.name, this.email, this.password, this.cpassword).toPromise();
      const toast = await this.toastController.create({
        message: this.translateServ.instant('success_regis_toast'),
        duration: 2000,
        color: 'success'
      });
      toast.present();
      this.router.navigate(['/login']);
    } catch (error: any) {
      const message = error.error?.error || this.translateServ.instant('regis_filed_toast');
      const toast = await this.toastController.create({
        message,
        duration: 2000,
        color: 'danger'
      });
      toast.present();
    }
  }

  handleShowPass(){
   this.isShowPass = !this.isShowPass;
  }

  handleShowCpass(){
   this.isShowCpass = !this.isShowCpass;
  }
}