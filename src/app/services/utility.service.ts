import { Injectable } from '@angular/core';
import { LoadingController, ToastController } from "@ionic/angular";
import { AuthService } from './auth.service';
import { Router } from '@angular/router';
import { Camera, CameraResultType } from '@capacitor/camera';

@Injectable({
    providedIn: 'root'
})

export class UtilityService{
    public loading: Array<any> = [];
    public timeouts: Array<any> = [];

    public toasts: Array<any> = [];
    public toastMsgs: Array<string> = [];


    constructor(
        private loadingCtrl: LoadingController,
        private toastCtrl: ToastController,
        private router: Router,
        private authService: AuthService
    ){

    }

    public async showLoader(noTimeout: boolean = false, refresher: any = null){
        let tempLoading = await this.loadingCtrl.create({
            cssClass: 'loading',
            translucent: false,
            spinner: 'dots'
        });
        this.loading.push(tempLoading);
        if(this.loading.length === 1){
            tempLoading.present();
            if(!noTimeout){
                let timeout = setTimeout(() => {
                    this.dismissLoader();
                }, 3000)
                this.timeouts.push(timeout);
            }
        }else{
            let timeout = setTimeout(() => {
                if(this.loading.length > 0){
                    this.dismissLoader();
                    this.showToast('top', 'Terjadi masalah koneksi. silahkan coba lagi!', '');
                    
                    if(refresher) {
                        refresher.target.complete();
                    }

                }
            }, 10000)
            this.timeouts.push(timeout);
        }
    }

    public dismissLoader() {
        if(this.loading.length > 0){
            let tempLoading = this.loading.pop();
            let timeout = this.timeouts.shift();
            
            clearTimeout(timeout);
            
            if(this.loading.length == 0) {
                tempLoading.dismiss().catch(() => {});
            }
        }
    }

    public async showToast(position: any, msg: string, color: string) {
        let newMessage = msg;
        let toastDuration = 2000;
        
        let toast = await this.toastCtrl.create({
            message: newMessage,
            duration: toastDuration,
            position: position,
            color
        });

        this.toasts.push(toast);
        this.toastMsgs.push(newMessage);

        if(this.toasts.length == 1){
            toast.present();
        } else {
            toast.present();
        }

        toast.onDidDismiss().then(() => {
            this.toasts.shift();
            this.toastMsgs.shift();
        });
    }

    set3Dot(text: string, length: number){
        if(text && text.length >= length){
        return text = text.slice(0,length)+'...'
        }
        return text
    }

    handleErrorApiRes(e: any){
        if(e.status === 401){
            this.authService.logout();
            this.router.navigate(['/login']);
        }
        return 0;
    }

    async getPicture(){
        const image = await Camera.getPhoto({
            quality: 90,
            allowEditing: true,
            resultType: CameraResultType.Uri
        });
        return image
    }
}