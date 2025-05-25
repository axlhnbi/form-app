import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ModalController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { UtilityService } from 'src/app/services/utility.service';
import { Clipboard } from '@capacitor/clipboard';
import { ApiService } from 'src/app/services/api.service';

@Component({
    selector: 'app-popup-input',
    templateUrl: './popup-input.component.html',
    styleUrls: ['./popup-input.component.scss'],
    imports: [CommonModule, IonicModule, FormsModule]
})
export class PopupInputComponent implements OnInit {

    inputBannerImgType: string = 'upload';
    isLoadingImage: boolean = false;

    formData = 
        {
            title: '',
            subtitle: '',
            description: '',
            is_active: true,
            banner_url: ''
        }

    constructor(
        private apiService: ApiService,
        public modalCtrl: ModalController,
        public utility: UtilityService
    ){

    }

    ngOnInit(){
        
    }

    async onSelectImage(){
        if(this.inputBannerImgType === 'upload'){
            const image = await this.utility.getPicture();
            this.formData.banner_url = image.webPath ? image.webPath : '';
        }
    }

    async setImageUrlByPaste(){
         const { type, value } = await Clipboard.read();
         this.formData.banner_url = value;
    }

    clearImgUrlValue(){
        this.formData.banner_url = '';
    }

    onErrorImageUrl(){
        this.utility.showToast('bottom', 'Url gambar tidak valid', 'danger');
        this.formData.banner_url = "";
        this.isLoadingImage = false;
    }

    onImageWillLoad(){
        this.isLoadingImage = true;
    }

    onImageDidLoad(){
        this.isLoadingImage = false;
    }

    onSubmit(){
        this.utility.showLoader(true);
        this.apiService.createForm({
            title: this.formData.title,
            subtitle: this.formData.subtitle,
            description: this.formData.description,
            banner_url: this.formData.banner_url,
            is_active: this.formData.is_active
        }).subscribe(
            () => {
                this.utility.dismissLoader();
                this.modalCtrl.dismiss({ success: true })
            }
        ),
        ( e: any ) => {
            this.utility.dismissLoader();
            this.utility.handleErrorApiRes(e);
            this.utility.showToast('bottom', 'Gagal membuat formulir.', 'danger');
        }
    }
}