import { Component, OnInit, HostListener } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { UtilityService } from 'src/app/services/utility.service';
import { ActionSheetController, AlertController } from '@ionic/angular';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';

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

    user: any;

    constructor(
        private actionCtrl: ActionSheetController,
        private authService: AuthService,
        private router: Router,
        private alertCtrl: AlertController,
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
                        console.log('ganti gambar');
                    }
                }      
                
            ]

            if((img === 'cover' && this.user.header_img) || img === 'profile' && this.user.profile_img){
                buttons.push(
                     {
                        text: 'Hapus',
                        handler: () => {
                            console.log('hapus');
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
