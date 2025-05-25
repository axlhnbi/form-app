import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UtilityService } from 'src/app/services/utility.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false
})
export class LoginPage {
  email = '';
  password = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    public utility: UtilityService
  ) {}

  ngOnInit(){
    
  }

  async login() {
    await this.utility.showLoader(true);
    try {
      const res = await this.authService.login(this.email, this.password).toPromise();
      if(res){
        this.utility.dismissLoader();
        this.router.navigate(['/tabs/tab1']);
        this.email = '';
        this.password = '';
      }
    } catch (error: any) {
      this.utility.dismissLoader();
      const message = error.error?.error || 'Login gagal. Periksa email dan kata sandi.';
      this.utility.showToast('top', message, 'danger');
    }
  }
}