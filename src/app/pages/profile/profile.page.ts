import { Component, OnInit, HostListener } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { UtilityService } from 'src/app/services/utility.service';
import { ActionSheetController, AlertController, ModalController, PopoverController } from '@ionic/angular';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';
import { PopupInputComponent } from 'src/app/components/popup-input/poup-input.component';
import { LanguagePopoverPage } from 'src/app/components/language-popover/language-popover.page';
import { TranslateService } from '@ngx-translate/core';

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
        private popoverCtrl: PopoverController,
        private translateServ: TranslateService,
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
                    text: (img === 'cover' && this.user.header_img) || (img === 'profile' && this.user.header_img) ? this.translateServ.instant('PROFILE.replace_image') : this.translateServ.instant('PROFILE.upload_image'),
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
                        text: this.translateServ.instant('DELETE'),
                        handler: () => {
                            this.deleteImageConfirm(img);
                        }
                    }
                )
            }

            const actionSheet = await this.actionCtrl.create({
                header: this.translateServ.instant('SELECT_OPTION'),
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
                this.utility.showToast('bottom', this.translateServ.instant('PROFILE.failed_to_get_user_data'), 'danger'); 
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
                        this.utility.showToast('bottom', this.translateServ.instant('PROFILE.successfully_updated_user_data'), 'success');
                        this.fileProfileImage = null;
                    },
                    error: (e: any) => {
                        this.utility.dismissLoader();
                        this.user.profile_img = null;
                        this.fileProfileImage = null;
                        this.utility.handleErrorApiRes(e, true);
                        const message = e?.error?.error || this.translateServ.instant('PROFILE.failed_to_update_user_profile');
                        this.utility.showToast('bottom', message, 'danger');
                    }
                });
            }catch(error){
                this.utility.dismissLoader();
                this.utility.showToast('bottom', this.translateServ.instant('PROFILE.failed_to_process_image'), 'danger');
                this.fileProfileImage = null;
            }
        }else{
            this.utility.showToast('bottom', this.translateServ.instant('PROFILE.no_images_selected'), 'danger');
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
                        this.utility.showToast('bottom', this.translateServ.instant('PROFILE.successfully_updated_the_header_photo'), 'success');
                        this.fileHeaderImage = null;
                    },
                    error: (e: any) => {
                        this.utility.dismissLoader();
                        this.user.header_img = null;
                        this.fileHeaderImage = null;
                        this.utility.handleErrorApiRes(e, true);
                        const message = e?.error?.error || this.translateServ.instant('PROFILE.failed_to_update_header_photo');
                        this.utility.showToast('bottom', message, 'danger');
                    }
                });
            }catch(error){
                this.utility.dismissLoader();
                this.utility.showToast('bottom', this.translateServ.instant('PROFILE.failed_to_process_image'), 'danger');
                this.fileHeaderImage = null;
            }
        }else{
            this.utility.showToast('bottom', this.translateServ.instant('PROFILE.no_images_selected'), 'danger');
        }
    }

    async deleteImageConfirm(img = 'cover'){
        const alert = await this.alertCtrl.create({
            header: this.translateServ.instant('FORM.delete_confirmation'),
            message: img === 'cover' ? this.translateServ.instant('PROFILE.delete_header_conf_question') : this.translateServ.instant('PROFILE.delete_profil_conf_question'),
            cssClass: 'alert',
            buttons: [
                {
                    text: this.translateServ.instant('DELETE'),
                    handler: () => {
                        if(img === 'cover'){
                            this.onDeleteHeaderImage();
                        }else{
                            this.onDeleteProfileImage();
                        }
                    }
                },
                { text: this.translateServ.instant('CANCEL'), role: 'cancel' }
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
                    this.utility.showToast('bottom', this.translateServ.instant('PROFILE.successfully_deleted_profile_photo'), 'success');
                    this.user.profile_img = null;
                    this.fileProfileImage = null;
                },
                error: (e: any) => {
                    this.utility.dismissLoader();
                    this.utility.handleErrorApiRes(e, true);
                    const message = e?.error?.error || this.translateServ.instant('PROFILE.failed_to_delete_profile_photo');
                    this.utility.showToast('bottom', message, 'danger');
                }
            })
        }catch(error){
            this.utility.dismissLoader();
            this.utility.showToast('bottom', this.translateServ.instant('PROFILE.failed_to_delete_profile_photo'), 'danger');
        }
    }

    async onDeleteHeaderImage(){
        try{
            await this.utility.showLoader(true);
            await this.apiService.deleteUserHeaderImage().subscribe({
                next: () => {
                    this.utility.dismissLoader();
                    this.utility.showToast('bottom', this.translateServ.instant('PROFILE.successfully_deleted_header_photo'), 'success');
                    this.user.header_img = null;
                    this.fileHeaderImage = null;
                },
                error: (e: any) => {
                    this.utility.dismissLoader();
                    this.utility.handleErrorApiRes(e, true);
                    const message = e?.error?.error || this.translateServ.instant('PROFILE.failed_to_delete_header_photo');
                    this.utility.showToast('bottom', message, 'danger');
                }
            })
        }catch(error){
            this.utility.dismissLoader();
            this.utility.showToast('bottom', this.translateServ.instant('PROFILE.failed_to_delete_header_photo'), 'danger');
        }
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

    async openLanguagePopover(ev: any){
        const popover = await this.popoverCtrl.create({
          component: LanguagePopoverPage,
          event: ev
        });
    
        await popover.present();
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }
    
}
