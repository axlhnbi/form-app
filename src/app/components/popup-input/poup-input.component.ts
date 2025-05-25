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
    standalone: true,
    imports: [CommonModule, IonicModule, FormsModule]
})
export class PopupInputComponent implements OnInit {
    inputBannerImgType: string = 'upload';
    isLoadingImage: boolean = false;
    fileImage: any = '';

    formData = {
        title: '',
        subtitle: '',
        description: '',
        is_active: true,
        banner_url: ''
    }

    constructor(
        private apiService: ApiService,
        public modalCtrl: ModalController,
        private utility: UtilityService
    ) {}

    ngOnInit() {}

    async onSelectImage() {
        if (this.inputBannerImgType === 'upload') {
            const image = await this.utility.getPicture();
            if (image) {
                try {
                    this.formData.banner_url = image;
                    this.fileImage = await this.utility.convertBase64ToFile(image);
                } catch (error) {
                    this.utility.showToast('bottom', 'Gagal memproses gambar.', 'danger');
                    this.fileImage = null;
                }
            } else {
                this.utility.showToast('bottom', 'Tidak ada gambar yang dipilih.', 'danger');
            }
        }
    }

    async setImageUrlByPaste() {
        const { type, value } = await Clipboard.read();
        if (type === 'text/plain' && value) {
            this.formData.banner_url = value;
            this.fileImage = null;
        } else {
            this.utility.showToast('bottom', 'Tidak ada URL valid di clipboard.', 'danger');
        }
    }

    clearImgUrlValue() {
        this.formData.banner_url = '';
        this.fileImage = null;
    }

    onErrorImageUrl() {
        this.utility.showToast('bottom', 'URL gambar tidak valid.', 'danger');
        this.formData.banner_url = '';
        this.fileImage = null;
        this.isLoadingImage = false;
    }

    onImageWillLoad() {
        this.isLoadingImage = true;
    }

    onImageDidLoad() {
        this.isLoadingImage = false;
    }

    async onSubmit() {
        if (!this.formData.title.trim()) {
            this.utility.showToast('bottom', 'Judul wajib diisi.', 'danger');
            return;
        }

        this.utility.showLoader(true);
        this.apiService.createForm({
            title: this.formData.title,
            subtitle: this.formData.subtitle,
            description: this.formData.description,
            banner_url: this.formData.banner_url,
            is_active: this.formData.is_active
        }, this.fileImage).subscribe({
            next: () => {
                this.utility.dismissLoader();
                this.modalCtrl.dismiss({ success: true });
                this.utility.showToast('bottom', 'Formulir berhasil dibuat.', 'success');
            },
            error: (e: any) => {
                this.utility.dismissLoader();
                this.utility.handleErrorApiRes(e);
                const message = e?.error?.error || 'Gagal membuat formulir.';
                this.utility.showToast('bottom', message, 'danger');
            }
        });
    }
}