import { Injectable } from '@angular/core';
import { LoadingController, ToastController, ModalController } from '@ionic/angular';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';
import { Camera, CameraResultType } from '@capacitor/camera';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Injectable({
    providedIn: 'root'
})
export class UtilityService {
    private loading: any[] = [];
    private timeouts: any[] = [];
    private toasts: any[] = [];
    private toastMsgs: string[] = [];

    constructor(
        private loadingCtrl: LoadingController,
        private toastCtrl: ToastController,
        private router: Router,
        private authService: AuthService,
        private sanitizer: DomSanitizer,
        private modalCtrl: ModalController
    ) {}

    async showLoader(noTimeout: boolean = false, refresher: any = null) {
        const tempLoading = await this.loadingCtrl.create({
            cssClass: 'loading',
            translucent: false,
            spinner: 'dots'
        });
        this.loading.push(tempLoading);
        if (this.loading.length === 1) {
            await tempLoading.present();
            if (!noTimeout) {
                const timeout = setTimeout(() => {
                    this.dismissLoader();
                }, 3000);
                this.timeouts.push(timeout);
            }
        } else {
            const timeout = setTimeout(() => {
                if (this.loading.length > 0) {
                    this.dismissLoader();
                    this.showToast('top', 'Terjadi masalah koneksi. Silahkan coba lagi!', 'danger');
                    if (refresher) {
                        refresher.target.complete();
                    }
                }
            }, 10000);
            this.timeouts.push(timeout);
        }
    }

    dismissLoader() {
        if (this.loading.length > 0) {
            const tempLoading = this.loading.pop();
            const timeout = this.timeouts.shift();
            clearTimeout(timeout);
            if (this.loading.length === 0) {
                tempLoading.dismiss().catch(() => {});
            }
        }
    }

    async showToast(position: 'top' | 'bottom' | 'middle', msg: string, color: string) {
        const newMessage = msg;
        const toastDuration = 2000;
        const toast = await this.toastCtrl.create({
            message: newMessage,
            duration: toastDuration,
            position,
            color
        });

        this.toasts.push(toast);
        this.toastMsgs.push(newMessage);

        if (this.toasts.length === 1) {
            await toast.present();
        } else {
            await toast.present();
        }

        toast.onDidDismiss().then(() => {
            this.toasts.shift();
            this.toastMsgs.shift();
        });
    }

    set3Dot(text: string, length: number) {
        if (text && text.length >= length) {
            return text.slice(0, length) + '...';
        }
        return text;
    }

    handleErrorApiRes(e: any, isModal? : Boolean) {
        if (e.status === 401) {
            if(isModal) this.modalCtrl.dismiss();
            this.authService.logout();
            this.router.navigate(['/login']);
        }
        return 0;
    }

    async getPicture(): Promise<string | null> {
        try {
            const image = await Camera.getPhoto({
                quality: 90,
                allowEditing: false,
                resultType: CameraResultType.Base64,
            });
            return image.base64String ? `data:image/${image.format};base64,${image.base64String}` : null;
        } catch (error) {
            this.showToast('bottom', 'Gagal mengambil gambar.', 'danger');
            return null;
        }
    }

    async convertBase64ToFile(base64String: string): Promise<File> {
        const response = await fetch(base64String);
        const blob = await response.blob();
        if (blob.size > 5 * 1024 * 1024) {
            throw new Error('Gambar terlalu besar, maksimum 5MB.');
        }
        const fileName = `banner-${Date.now()}.jpg`;
        return new File([blob], fileName, { type: blob.type });
    }

    getSafeUrl(url: string): SafeResourceUrl {
        return this.sanitizer.bypassSecurityTrustResourceUrl(url);
    }

    indexToAlphabetic(index: number){
        const alphabet = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'];
        return alphabet[index];
    }
}