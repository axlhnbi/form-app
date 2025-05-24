import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ModalController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { UtilityService } from 'src/app/services/utility.service';
import { Clipboard } from '@capacitor/clipboard';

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
}