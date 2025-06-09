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
    this.formId =+ this.route.snapshot.paramMap.get('formId')!;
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
      (e) => {
        this.utility.handleErrorApiRes(e);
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
      (e) => {
        this.utility.handleErrorApiRes(e);
        this.showToast('Gagal memuat pertanyaan.', 'danger');
      }
    );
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

    editModal.onDidDismiss().then(data => {
      if (data && data.data && data.data.success) {
        this.loadQuestions();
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
      (e) => {
        this.utility.handleErrorApiRes(e);
        this.showToast('Gagal memuat pertanyaan.', 'danger')
      }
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
            this.utility.showLoader(true);
            this.apiService.deleteQuestion(id).subscribe(
              async () => {
                const index = this.questions.findIndex(item => item.id === id);

                this.questions.splice(index, 1);
                  
                let ids = [];

                for (let item of this.questions){
                  ids.push(item.id)
                }

                this.apiService.updateQuestionOrder({ ids }).subscribe(
                  () => {
                    this.loadQuestions();
                    this.utility.dismissLoader();
                    this.showToast('Pertanyaan dihapus.', 'success');
                  },
                  (e) => {
                    this.utility.handleErrorApiRes(e);
                    this.loadQuestions();
                    this.utility.dismissLoader();
                    this.utility.showToast('bottom', 'Gagal memperbarui urutan pertanyaan.', 'danger');
                  }
                );
              },
              (e) => {
                this.utility.handleErrorApiRes(e);
                this.showToast('Gagal menghapus pertanyaan.', 'danger');
              }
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
    const beforeList: any = [];

    for(let item of this.questions){
      beforeList.push(item);
    }

    moveItemInArray(this.questions, event.previousIndex, event.currentIndex);

    const timeout = setTimeout(()=> {
      this.questions.forEach((question, index) => {
        question.order_index = index + 1;
      });
      clearTimeout(timeout);
    }, 300)

    let ids = [];

    for (let item of this.questions){
      ids.push(item.id)
    }

    this.apiService.updateQuestionOrder({ ids }).subscribe(
      () => {
      },
      (e) => {
        this.utility.handleErrorApiRes(e);
        this.questions = beforeList;
        this.utility.showToast('bottom', 'Gagal memperbarui urutan pertanyaan.', 'danger');
      }
    );
  }
}