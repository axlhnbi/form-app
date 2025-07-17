import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../services/auth.service';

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
    private toastController: ToastController
  ) {}

  async register() {
    try {
      await this.authService.register(this.name, this.email, this.password, this.cpassword).toPromise();
      const toast = await this.toastController.create({
        message: 'Pendaftaran berhasil! Silakan login.',
        duration: 2000,
        color: 'success'
      });
      toast.present();
      this.router.navigate(['/login']);
    } catch (error: any) {
      const message = error.error?.error || 'Pendaftaran gagal. Periksa data Anda.';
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