import { Component, OnInit, HostListener } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { UtilityService } from 'src/app/services/utility.service';
import { ActionSheetController, AlertController, ModalController } from '@ionic/angular';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';
import { PopupInputComponent } from 'src/app/components/popup-input/poup-input.component';

@Component({
    selector: 'app-profile',
    templateUrl: './profile.page.html',
    styleUrls: ['./profile.page.scss'],
    standalone: false
})
export class ProfilePage implements OnInit{

    isDesktop: boolean = false;
    isShowOptionForCoverImage: boolean = false;
    isShowOptionForProfileImage: boolean = false;
    isShowEditProfileImageIcon: boolean = false;
    fileProfileImage: any = '';
    fileHeaderImage: any = '';

    user: any;

    constructor(
        private actionCtrl: ActionSheetController,
        private authService: AuthService,
        private router: Router,
        private alertCtrl: AlertController,
        private modalCtrl: ModalController,
        private apiService: ApiService,
        public utility: UtilityService
    ){
        this.checkScreenSize();
    }
    
    ngOnInit(){
        
    }

    ionViewWillEnter(){
        this.getUserProfile();
    }

    @HostListener('window:resize', ['$event'])
    onResize(event: Event) {
        this.checkScreenSize();
    }

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent) {
        if (this.isShowOptionForCoverImage) {
            const target = event.target as HTMLElement;
            const tooltip = document.querySelector('.tooltip');
            const editCoverBtn = target.closest('ion-button[id="edit-cover"]');
            if (tooltip && !tooltip.contains(target) && !editCoverBtn) {
                this.isShowOptionForCoverImage = false;
            }
        }

        if (this.isShowOptionForProfileImage) {
            const target = event.target as HTMLElement;
            const tooltip = document.querySelector('.tooltip');
            const editCoverBtn = target.closest('ion-button[id="edit-profile"]');
            if (tooltip && !tooltip.contains(target) && !editCoverBtn) {
                this.isShowOptionForProfileImage = false;
            }
        }
    }

    async onClickShowOption(img='cover'){
        if(this.isDesktop){
            if(img === 'cover'){
                this.isShowOptionForCoverImage = true;
                this.isShowOptionForProfileImage = false;
            }else if(img === 'profile'){
                this.isShowOptionForProfileImage = true;
                this.isShowOptionForCoverImage = false;
            }
        }else{
            const buttons = [
                
                {
                    text: (img === 'cover' && this.user.header_img) || (img === 'profile' && this.user.header_img) ? 'Ganti Gambar' : 'Upload Gambar',
                    handler: () => {
                        if(img === 'cover'){
                            this.onSelectHeaderImage();
                        }else{
                            this.onSelectProfileImage();
                        }
                    }
                }      
                
            ]

            if((img === 'cover' && this.user.header_img) || img === 'profile' && this.user.profile_img){
                buttons.push(
                     {
                        text: 'Hapus',
                        handler: () => {
                            this.deleteImageConfirm(img);
                        }
                    }
                )
            }

            const actionSheet = await this.actionCtrl.create({
                header: 'Pilih Opsi',
                mode: 'ios',
                buttons: buttons
            });
            await actionSheet.present();
        }
    }

    onShowActionChangeImage(){
        if(!this.isDesktop){
            this.isShowEditProfileImageIcon = true;
            let timeout = setTimeout(() => {
                this.isShowEditProfileImageIcon = false;
                clearTimeout(timeout);
            },2000);
        }
    }

    checkScreenSize() {
        this.isDesktop = window.innerWidth > 768;
        if (!this.isDesktop) {
            this.isShowOptionForCoverImage = false;
            this.isShowOptionForProfileImage = false;
            this.isShowEditProfileImageIcon = false;
        }
    }

    getUserProfile(event? : any){
        this.user = null;
        this.apiService.getUserProfile().subscribe(
            (user) => {
                this.user = user;
                if(event){
                    event.target.complete();
                }
            },
            (e) => {
                this.utility.handleErrorApiRes(e); 
                this.utility.showToast('bottom', 'Gagal mendapatkan data user.', 'danger'); 
                if(event){
                    event.target.complete();
                } 
            }
        )
    }

    async onSelectProfileImage(){
        const image = await this.utility.getPicture();
        if(image){
            try{
                this.user.profile_img = image;
                this.fileProfileImage = await this.utility.convertBase64ToFile(image);

                await this.utility.showLoader(true);

                await this.apiService.updateUserImage(this.fileProfileImage).subscribe({
                    next: () => {
                        this.utility.dismissLoader();
                        this.utility.showToast('bottom', 'Berhasil update user profile.', 'success');
                        this.fileProfileImage = null;
                    },
                    error: (e: any) => {
                        this.utility.dismissLoader();
                        this.user.profile_img = null;
                        this.fileProfileImage = null;
                        this.utility.handleErrorApiRes(e, true);
                        const message = e?.error?.error || 'Gagal update user profile.';
                        this.utility.showToast('bottom', message, 'danger');
                    }
                });
            }catch(error){
                this.utility.dismissLoader();
                this.utility.showToast('bottom', 'Gagal memproses gambar.', 'danger');
                this.fileProfileImage = null;
            }
        }else{
            this.utility.showToast('bottom', 'Tidak ada gambar yang dipilih.', 'danger');
        }
    }

    async updateUserName(){
        const updateUserNameModal = await this.modalCtrl.create({
            component: PopupInputComponent,
            componentProps: {
                type: 'userName',
                user: this.user
            }
        });

        updateUserNameModal.onDidDismiss().then(data => {
            if(data && data.data && data.data.success){
                this.getUserProfile();
            }
        });

        updateUserNameModal.present();
    }

    async updateUserPassword(){
        const updateUserPasswordModal = await this.modalCtrl.create({
            component: PopupInputComponent,
            cssClass: 'fullscreen-modal',
            componentProps: {
                type: 'userPass',
                user: this.user,
            }
        });

        updateUserPasswordModal.onDidDismiss().then(data => {
            if(data && data.data && data.data.success){
                this.getUserProfile();
            }
        });

        updateUserPasswordModal.present();
    }

    async onSelectHeaderImage(){
        const image = await this.utility.getPicture();
        if(image){
            try{
                this.user.header_img = image;
                this.fileHeaderImage = await this.utility.convertBase64ToFile(image);

                await this.utility.showLoader(true);

                await this.apiService.updateUserHeaderImage(this.fileHeaderImage).subscribe({
                    next: () => {
                        this.utility.dismissLoader();
                        this.utility.showToast('bottom', 'Berhasil update user header.', 'success');
                        this.fileHeaderImage = null;
                    },
                    error: (e: any) => {
                        this.utility.dismissLoader();
                        this.user.header_img = null;
                        this.fileHeaderImage = null;
                        this.utility.handleErrorApiRes(e, true);
                        const message = e?.error?.error || 'Gagal update user header.';
                        this.utility.showToast('bottom', message, 'danger');
                    }
                });
            }catch(error){
                this.utility.dismissLoader();
                this.utility.showToast('bottom', 'Gagal memproses gambar.', 'danger');
                this.fileHeaderImage = null;
            }
        }else{
            this.utility.showToast('bottom', 'Tidak ada gambar yang dipilih.', 'danger');
        }
    }

    async deleteImageConfirm(img = 'cover'){
        const alert = await this.alertCtrl.create({
            header: 'Konfirmasi Hapus',
            message: img === 'cover' ? 'Yakin ingin menghapus foto header?' : 'Yakin ingin menghapus foto profil?',
            cssClass: 'alert',
            buttons: [
                {
                    text: 'Hapus',
                    handler: () => {
                        if(img === 'cover'){
                            this.onDeleteHeaderImage();
                        }else{
                            this.onDeleteProfileImage();
                        }
                    }
                },
                { text: 'Batal', role: 'cancel' }
            ]
        });
        await alert.present();
    }

   async onDeleteProfileImage(){
        try{
            await this.utility.showLoader(true);
            await this.apiService.deleteUserProfileImage().subscribe({
                next: () => {
                    this.utility.dismissLoader();
                    this.utility.showToast('bottom', 'Berhasil hapus foto profil.', 'success');
                    this.user.profile_img = null;
                    this.fileProfileImage = null;
                },
                error: (e: any) => {
                    this.utility.dismissLoader();
                    this.utility.handleErrorApiRes(e, true);
                    const message = e?.error?.error || 'Gagal hapus foto profil.';
                    this.utility.showToast('bottom', message, 'danger');
                }
            })
        }catch(error){
            this.utility.dismissLoader();
            this.utility.showToast('bottom', 'Gagal hapus foto profil.', 'danger');
        }
    }

    async onDeleteHeaderImage(){
        try{
            await this.utility.showLoader(true);
            await this.apiService.deleteUserHeaderImage().subscribe({
                next: () => {
                    this.utility.dismissLoader();
                    this.utility.showToast('bottom', 'Berhasil hapus foto header.', 'success');
                    this.user.header_img = null;
                    this.fileHeaderImage = null;
                },
                error: (e: any) => {
                    this.utility.dismissLoader();
                    this.utility.handleErrorApiRes(e, true);
                    const message = e?.error?.error || 'Gagal hapus foto header.';
                    this.utility.showToast('bottom', message, 'danger');
                }
            })
        }catch(error){
            this.utility.dismissLoader();
            this.utility.showToast('bottom', 'Gagal hapus foto header.', 'danger');
        }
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
