import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ModalController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { UtilityService } from 'src/app/services/utility.service';

@Component({
    selector: 'app-popup-input',
    templateUrl: './popup-input.component.html',
    styleUrls: ['./popup-input.component.scss'],
    imports: [CommonModule, IonicModule, FormsModule]
})
export class PopupInputComponent implements OnInit {

    inputBannerImgType: string = 'upload';
    imgUrl: string = '';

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
            this.imgUrl = image.webPath ? image.webPath : '';
        }
    }
}