import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ModalController, AlertController, IonContent } from '@ionic/angular';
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
    @ViewChild (IonContent, {static:true}) ionContent: IonContent | undefined
    
    @Input() type: string | undefined;
    @Input() form: any;
    @Input() questions: any;
    @Input() questionFormId: any;
    @Input() question: any;
    @Input() user: any;


    inputBannerImgType: string = 'upload';
    isLoadingImage: boolean = false;
    fileImage: any = '';
    userName: string = '';
    userOldPass: string = '';
    userNewPass: string = '';
    userNewPassConfirm: string = '';

    isShowOldPass: boolean = false;
    isShowNewPass: boolean = false;
    isShowCnewPass: boolean = false;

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

    answer_option: any = [];

    isHasResponse = false;

    constructor(
        private apiService: ApiService,
        public modalCtrl: ModalController,
        public utility: UtilityService,
        private alertCtrl: AlertController
    ) {}

    ngOnInit() {
        if(this.form){
            this.formData.title = this.form.title;
            this.formData.subtitle = this.form.subtitle;
            this.formData.description = this.form.description;
            this.formData.is_active = this.form.is_active ? true : false;
            this.formData.banner_url = this.form.banner_url;
            this.inputBannerImgType = 'url';
            this.checkIsFormHadResponse(this.form.id);
        }

        if(this.question){
            this.questionData.question_text =  this.question.question_text;
            this.questionData.question_type =  this.question.question_type;
            this.questionData.table_label =  this.question.table_label;
            this.questionData.is_required =  this.question.is_required ? true : false;
            if(this.question.question_type === 'radio' || this.question.question_type === 'checkbox'){
                for(let item of this.question.options){
                    this.answer_option.push(item.option_text);
                }
            }
            this.checkIsFormHadResponse(this.form.id);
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
                    this.utility.handleErrorApiRes(e, true);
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
                    this.utility.handleErrorApiRes(e, true);
                    const message = e?.error?.error || 'Gagal membuat formulir.';
                    this.utility.showToast('bottom', message, 'danger');
                }
            });
        }
    }

    resetQuestionOption(){
        this.answer_option = [];
    }

    async addQuestionOption(){
        const alert = await this.alertCtrl.create({
            header: 'Tambah Pilihan Jawaban',
            cssClass: 'alert',
            inputs: [
                {
                    name: 'option',
                    type: 'text',
                    placeholder: 'Maukan Pilihan Jawaban'
                }
            ],
            buttons: [
                {
                    text: 'Simpan',
                    handler: ( data:any )  => {
                        this.answer_option.push( data.option)
                        return true;
                    }
                },
                {
                    text: 'Batal',
                    role: 'cancel'
                }
            ]
        });

        
        await alert.present();
    }
    
    async editQuestionOption(index: number){
           const alert = await this.alertCtrl.create({
            header: 'Tambah Pilihan Jawaban',
            cssClass: 'alert',
            inputs: [
                {
                    name: 'option',
                    type: 'text',
                    placeholder: 'Maukan Pilihan Jawaban',
                    value: this.answer_option[index]
                }
            ],
            buttons: [
                {
                    text: 'Simpan',
                    handler: ( data:any )  => {
                        this.answer_option[index] = data.option;
                        return true;
                    }
                },
                {
                    text: 'Batal',
                    role: 'cancel'
                }
            ]
        });

        await alert.present();
    }

    deleteQuestionOption(index: number){
        this.answer_option.splice(index, 1);
    }

    async onSubmitQuestion(){
        this.utility.showLoader(true);
        const body: any = {
            question_text: this.questionData.question_text,
            question_type: this.questionData.question_type,
            table_label: this.questionData.table_label,
            is_required: this.questionData.is_required,
            order_index: this.questions.length + 1,
            answer_option: this.answer_option
        };
        if(this.question && this.question.id){
            body['form_id'] = this.questionFormId;
            body['id'] = this.question.id;
            body['order_index'] = this.question.order_index;
            this.apiService.updateQuestion(this.question.id, body).subscribe({
                next: () => {
                    const timeout = setTimeout(() => {
                        this.utility.dismissLoader();
                        clearTimeout(timeout);
                    }, 400);

                    this.modalCtrl.dismiss({ success: true });
                    this.utility.showToast('bottom', 'Update pertanyaan berhasil.', 'success');
                },
                error: (e: any) => {
                    const timeout = setTimeout(() => {
                        this.utility.dismissLoader();
                        clearTimeout(timeout);
                    }, 400);

                    this.utility.handleErrorApiRes(e, true);
                    const message = e?.error?.error || 'Gagal buat pertanyaan.';
                    this.utility.showToast('bottom', message, 'danger');
                }
            });
        }else{
            this.apiService.createQuestion(this.questionFormId, body).subscribe({
                next: () => {
                    const timeout = setTimeout(() => {
                        this.utility.dismissLoader();
                        clearTimeout(timeout);
                    }, 400);

                    this.modalCtrl.dismiss({ success: true });
                    this.utility.showToast('bottom', 'Pertanyaan berhasil ditambahkan.', 'success');
                },
                error: (e: any) => {
                    const timeout = setTimeout(() => {
                        this.utility.dismissLoader();
                        clearTimeout(timeout);
                    }, 4200);

                    this.utility.handleErrorApiRes(e, true);
                    const message = e?.error?.error || 'Gagal buat pertanyaan.';
                    this.utility.showToast('bottom', message, 'danger');
                }
            });
        }
    }

    onSubmitChangeUserName(){
        if(this.userName){
            this.utility.showLoader(true);

            this.apiService.updateUserName(this.userName).subscribe({
                next: () => {
                    const timeout = setTimeout(() => {
                        this.utility.dismissLoader();
                        clearTimeout(timeout);
                    }, 400);

                    this.modalCtrl.dismiss({ success: true });
                    this.utility.showToast('bottom', 'Update nama user berhasil', 'success');
                },
                error: (e: any) => {
                    const timeout = setTimeout(() => {
                        this.utility.dismissLoader();
                        clearTimeout(timeout);
                    }, 400);
                    
                    this.utility.handleErrorApiRes(e, true);
                    const message = e?.error?.error || 'Gagal update nama user.';
                    this.utility.showToast('bottom', message, 'danger');
                }
            })
        }
        
    }

    onSubmitChangePass(){
        if(this.userOldPass && this.userNewPass && this.userNewPassConfirm && this.userNewPass === this.userNewPassConfirm){
            this.utility.showLoader(true);

            this.apiService.updateUserPass(
                {
                    pass: this.userOldPass,
                    npass: this.userNewPass,
                    cnpass: this.userNewPassConfirm
                }
            ).subscribe({
                  next: () => {
                    const timeout = setTimeout(() => {
                        this.utility.dismissLoader();
                        clearTimeout(timeout);
                    }, 400);

                    this.modalCtrl.dismiss({ success: true });
                    this.utility.showToast('bottom', 'Ubah password berhasil', 'success');
                },
                error: (e: any) => {
                    const timeout = setTimeout(() => {
                        this.utility.dismissLoader();
                        clearTimeout(timeout);
                    }, 400);
                    
                    this.utility.handleErrorApiRes(e, true);
                    const message = e?.error?.error || 'Gagal ubah password';
                    this.utility.showToast('bottom', message, 'danger');
                }
            })
        }
    }

    async checkIsFormHadResponse(id: number) {
        this.apiService.checkIsFormHadResponse(id).subscribe(
        () => {
            this.isHasResponse = false; 
        },
        async (e) => {
            this.utility.handleErrorApiRes(e, true);
            if(e.status === 502){
                this.isHasResponse = true;
            }else{
                this.modalCtrl.dismiss();
                this.utility.showToast('bottom', 'Gagal cek form response', 'danger');
            }
        }
        )
    }

    handleShowPass(type = 'old'){
        if(type === 'old'){
            this.isShowOldPass = !this.isShowOldPass;
        }else if(type === 'new'){
            this.isShowNewPass = !this.isShowNewPass;
        }else{
            this.isShowCnewPass = !this.isShowCnewPass;
        }
    }
}