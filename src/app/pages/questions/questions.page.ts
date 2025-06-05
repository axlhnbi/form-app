import { Component, OnInit, HostListener } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ToastController, ModalController, ActionSheetController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { PopupInputComponent } from 'src/app/components/popup-input/poup-input.component';
import { UtilityService } from 'src/app/services/utility.service';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-questions',
  templateUrl: './questions.page.html',
  styleUrls: ['./questions.page.scss'],
  standalone: false
})
export class QuestionsPage implements OnInit {
  questions: any[] = [];
  formId: number;
  form: any = null;
  isDesktop: boolean = false;
  
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private alertController: AlertController,
    private toastController: ToastController,
    private modalCtrl: ModalController,
    private actionSheetCtrl: ActionSheetController,
    public utility: UtilityService,
  ) {
    this.checkScreenSize();
    this.formId = +this.route.snapshot.paramMap.get('formId')!;
  }

  ngOnInit() {
    this.loadForm();
    this.loadQuestions();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.checkScreenSize();
  }

  checkScreenSize() {
    this.isDesktop = window.innerWidth > 768;
  }

  loadForm() {
    this.apiService.getForm(this.formId).subscribe(
      (form) => {
        this.form = form;
      },
      () => {
        this.showToast('Gagal memuat formulir.', 'danger');
      }
    );
  }

  loadQuestions() {
    this.apiService.getQuestions(this.formId).subscribe(
      async (questions) => {
        this.questions = questions;
        if (this.questions && this.questions.length <= 0) {
          const alert = await this.alertController.create({
            header: 'Info',
            message: 'Data pertanyaan belum ada, silahkan tambahkan pertanyaan baru untuk form ini.'
          });
          alert.present();
        }
      },
      () => this.showToast('Gagal memuat pertanyaan.', 'danger')
    );
  }

  async createQuestion() {
    const createModal = await this.modalCtrl.create({
      component: PopupInputComponent,
      componentProps: {
        type: 'question',
        questions: this.questions,
        questionFormId: this.formId
      }
    });

    createModal.onDidDismiss().then(data => {
      if (data && data.data && data.data.success) {
        this.loadQuestions();
      } 
    });

    createModal.present();
  }

  async actionForMobile(question: any) {
    const actionSheet = await this.actionSheetCtrl.create({
      header: 'Pilih Opsi',
      mode: 'ios',
      buttons: [
        {
          text: 'Edit',
          handler: () => {
            this.editQuestion(question);
          }
        },
        {
          text: 'Hapus',
          handler: () => {
            this.deleteQuestion(question.id);
          }
        }
      ]
    });
    await actionSheet.present();
  }

  async editQuestion(question: any) {
    const editModal = await this.modalCtrl.create({
      component: PopupInputComponent,
      componentProps: {
        type: 'question',
        questions: this.questions,
        question: question,
        questionFormId: this.formId
      }
    });

    editModal.present();
  }

  viewQuestion(id: number) {
    this.apiService.getQuestion(id).subscribe(
      (question) => {
        if (question.question_type !== 'text') {
          this.router.navigate([`/options/${id}`]);
        } else {
          this.showToast('Pertanyaan teks tidak memiliki opsi.', 'primary');
        }
      },
      () => this.showToast('Gagal memuat pertanyaan.', 'danger')
    );
  }

  async deleteQuestion(id: number) {
    const alert = await this.alertController.create({
      header: 'Konfirmasi Hapus',
      message: 'Yakin ingin menghapus pertanyaan ini?',
      cssClass: 'alert',
      buttons: [
        {
          text: 'Hapus',
          handler: () => {
            this.apiService.deleteQuestion(id).subscribe(
              () => {
                this.showToast('Pertanyaan dihapus.', 'success');
                this.loadQuestions();
              },
              () => this.showToast('Gagal menghapus pertanyaan.', 'danger')
            );
          }
        },
        { text: 'Batal', role: 'cancel' }
      ]
    });
    await alert.present();
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color
    });
    toast.present();
  }

  handleImageError(event: any) {
    event.target.src = 'https://ionicframework.com/docs/img/demos/card-media.png';
  }

  drop(event: CdkDragDrop<any[]>) {
    moveItemInArray(this.questions, event.previousIndex, event.currentIndex);

    const timeout = setTimeout(()=> {
      this.questions.forEach((question, index) => {
        question.order_index = index + 1;
      });
      clearTimeout(timeout);
    }, 300)


    const updatedOrder = this.questions.map((question, index) => ({
      id: question.id,
      order_index: index + 1
    }));

    // Call API to update question order in the backend
    // this.apiService.updateQuestionOrder(this.formId, updatedOrder).subscribe(
    //   () => {
    //     this.showToast('Urutan pertanyaan diperbarui.', 'success');
    //   },
    //   () => {
    //     this.showToast('Gagal memperbarui urutan pertanyaan.', 'danger');
    //     // Optionally reload questions to revert changes if the API call fails
    //     this.loadQuestions();
    //   }
    // );
  }

    async editQuestion2(question: any) {
    const alert = await this.alertController.create({
      header: 'Edit Pertanyaan',
      inputs: [
        { name: 'question_text', type: 'text', value: question.question_text, placeholder: 'Teks Pertanyaan' },
        {
          name: 'question_type',
          type: 'radio',
          value: question.question_type,
          // options: [
          //   { text: 'Teks', value: 'text' },
          //   { text: 'Radio', value: 'radio' },
          //   { text: 'Checkbox', value: 'checkbox' }
          // ]
        },
        { name: 'is_required', type: 'checkbox', label: 'Wajib', checked: question.is_required },
        { name: 'order_index', type: 'number', value: question.order_index, placeholder: 'Urutan' }
      ],
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Simpan',
          handler: (data) => {
            this.apiService.updateQuestion(question.id, {
              question_text: data.question_text,
              question_type: data.question_type,
              is_required: data.is_required,
              order_index: +data.order_index
            }).subscribe(
              () => {
                this.showToast('Pertanyaan diperbarui.', 'success');
                this.loadQuestions();
              },
              () => this.showToast('Gagal memperbarui pertanyaan.', 'danger')
            );
          }
        }
      ]
    });
    await alert.present();
  }
}