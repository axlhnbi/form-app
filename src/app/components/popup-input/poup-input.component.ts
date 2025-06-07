import { Component, OnInit, Input } from '@angular/core';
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
    @Input() type: string | undefined;
    @Input() form: any;
    @Input() questions: any;
    @Input() questionFormId: any;
    @Input() question: any;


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

    questionData = {
        question_text: '',
        question_type: '',
        table_label: '',
        is_required: false
    }

    constructor(
        private apiService: ApiService,
        public modalCtrl: ModalController,
        private utility: UtilityService
    ) {}

    ngOnInit() {
        if(this.form){
            this.formData.title = this.form.title;
            this.formData.subtitle = this.form.subtitle;
            this.formData.description = this.form.description;
            this.formData.is_active = this.form.is_active ? true : false;
            this.formData.banner_url = this.form.banner_url;
            this.inputBannerImgType = 'url';
        }

        if(this.question){
            this.questionData.question_text =  this.question.question_text;
            this.questionData.question_type =  this.question.question_type;
            this.questionData.table_label =  this.question.table_label;
            this.questionData.is_required =  this.question.is_required;
        }
    }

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

    async onSubmitForm() {
        this.utility.showLoader(true);
        const body = {
            title: this.formData.title,
            subtitle: this.formData.subtitle,
            description: this.formData.description,
            banner_url: this.formData.banner_url,
            is_active: this.formData.is_active
        };

        if(this.form && this.form.id){
            this.apiService.updateForm(this.form.id, body, this.fileImage).subscribe({
                next: () => {
                    this.utility.dismissLoader();
                    this.modalCtrl.dismiss({ success: true });
                    this.utility.showToast('bottom', 'Formulir berhasil diupdate.', 'success');
                },
                error: (e: any) => {
                    this.utility.dismissLoader();
                    this.utility.handleErrorApiRes(e);
                    const message = e?.error?.error || 'Gagal update formulir.';
                    this.utility.showToast('bottom', message, 'danger');
                }
            });
        }else{
            this.apiService.createForm(body, this.fileImage).subscribe({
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

    async onSubmitQuestion(){
        this.utility.showLoader(true);
        const body: any = {
            question_text: this.questionData.question_text,
            question_type: this.questionData.question_type,
            table_label: this.questionData.table_label,
            is_required: this.questionData.is_required,
            order_index: this.questions.length + 1
        };
        if(this.question && this.question.id){
            body['form_id'] = this.questionFormId;
            body['id'] = this.question.id;
            body['order_index'] = this.question.order_index;
            this.apiService.updateQuestion(this.question.id, body).subscribe({
                next: () => {
                    this.utility.dismissLoader();
                    this.modalCtrl.dismiss({ success: true });
                    this.utility.showToast('bottom', 'Update pertanyaan berhasil.', 'success');
                },
                error: (e: any) => {
                    this.utility.dismissLoader();
                    this.utility.handleErrorApiRes(e);
                    const message = e?.error?.error || 'Gagal buat pertanyaan.';
                    this.utility.showToast('bottom', message, 'danger');
                }
            });
        }else{
            this.apiService.createQuestion(this.questionFormId, body).subscribe({
                next: () => {
                    this.utility.dismissLoader();
                    this.modalCtrl.dismiss({ success: true });
                    this.utility.showToast('bottom', 'Pertanyaan berhasil ditambahkan.', 'success');
                },
                error: (e: any) => {
                    this.utility.dismissLoader();
                    this.utility.handleErrorApiRes(e);
                    const message = e?.error?.error || 'Gagal buat pertanyaan.';
                    this.utility.showToast('bottom', message, 'danger');
                }
            });
        }
    }
}