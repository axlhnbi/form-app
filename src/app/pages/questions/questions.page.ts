import { Component, OnInit, HostListener } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ModalController, ActionSheetController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { PopupInputComponent } from 'src/app/components/popup-input/poup-input.component';
import { UtilityService } from 'src/app/services/utility.service';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-questions',
  templateUrl: './questions.page.html',
  styleUrls: ['./questions.page.scss'],
  standalone: false
})
export class QuestionsPage implements OnInit {
  questions: any[] = [];
  formId: any;
  form: any = null;
  isDesktop: boolean = false;
  
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private alertCtrl: AlertController,
    private modalCtrl: ModalController,
    private actionSheetCtrl: ActionSheetController,
    public translateSer: TranslateService,
    public utility: UtilityService,
  ) {
    this.checkScreenSize();
    this.formId = this.route.snapshot.paramMap.get('formId');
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
        this.utility.showToast('bottom', this.translateSer.instant('FORM.failed_to_load_form'), 'danger');
      }
    );
  }

  loadQuestions() {
    this.apiService.getQuestions(this.formId).subscribe(
      async (questions) => {
        this.questions = questions;
        if (this.questions && this.questions.length <= 0) {
          const alert = await this.alertCtrl.create({
            header: 'Info',
            message: this.translateSer.instant('QUESTION.there_is_no_question_yet_info')
          });
          alert.present();
        }
      },
      (e) => {
        this.utility.handleErrorApiRes(e);
        this.utility.showToast('bottom', this.translateSer.instant('QUESTION.failed_to_load_question'), 'danger');
      }
    );
  }

  async actionForMobile(question: any) {
    const actionSheet = await this.actionSheetCtrl.create({
      header: this.translateSer.instant('SELECT_OPTION'),
      mode: 'ios',
      buttons: [
        {
          text: this.translateSer.instant('EDIT'),
          handler: () => {
            this.editQuestion(question);
          }
        },
        {
          text: this.translateSer.instant('DELETE'),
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
        questionFormId: this.formId,
        form: this.form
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
          this.utility.showToast('bottom', this.translateSer.instant('QUESTION.question_have_no_option'), 'primary');
        }
      },
      (e) => {
        this.utility.handleErrorApiRes(e);
        this.utility.showToast('bottom', this.translateSer.instant('QUESTION.failed_to_load_question'), 'danger')
      }
    );
  }

  async deleteQuestion(id: number) {
    const alert = await this.alertCtrl.create({
      header: this.translateSer.instant('FORM.delete_confirmation'),
      message: this.translateSer.instant('QUESTION.delete_conf_question'),
      cssClass: 'alert',
      buttons: [
        {
          text: this.translateSer.instant('DELETE'),
          handler: async () => {
            await this.utility.showLoader(true);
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
                    this.utility.showToast('bottom', this.translateSer.instant('QUESTION.question_deleted'), 'success');
                  },
                  (e) => {
                    this.utility.handleErrorApiRes(e);
                    this.loadQuestions();
                    this.utility.dismissLoader();
                    this.utility.showToast('bottom', this.translateSer.instant('QUESTION.failed_to_update_question_order'), 'danger');
                  }
                );
              },
              async (e) => {
                await this.utility.dismissLoader();
                if(e.status === 502){
                    const alert = await this.alertCtrl.create({
                    header: this.translateSer.instant('QUESTION.failed_to_delete_question'),
                    message: e.error.error
                  });
                  await alert.present();
                }else{
                  this.utility.handleErrorApiRes(e);
                  this.utility.showToast('bottom', this.translateSer.instant('QUESTION.failed_to_delete_question'), 'danger');
                }
              }
            );
          }
        },
        { text: this.translateSer.instant('CANCEL'), role: 'cancel' }
      ]
    });
    await alert.present();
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
        this.utility.showToast('bottom', this.translateSer.instant('QUESTION.failed_to_update_question_order'), 'danger');
      }
    );
  }
}