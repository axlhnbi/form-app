import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-questions',
  templateUrl: './questions.page.html',
  styleUrls: ['./questions.page.scss'],
  standalone: false
})
export class QuestionsPage implements OnInit {
  questions: any[] = [];
  formId: number;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    this.formId = +this.route.snapshot.paramMap.get('formId')!;
  }

  ngOnInit() {
    this.loadQuestions();
  }

  loadQuestions() {
    this.apiService.getQuestions(this.formId).subscribe(
      (questions) => {
        this.questions = questions;
      },
      () => this.showToast('Gagal memuat pertanyaan.', 'danger')
    );
  }

  async createQuestion() {
    const alert = await this.alertController.create({
      header: 'Buat Pertanyaan Baru',
      inputs: [
        { name: 'question_text', type: 'text', placeholder: 'Teks Pertanyaan' },
        {
          name: 'question_type',
          type: 'radio',
          // options: [
          //   { text: 'Teks', value: 'text' },
          //   { text: 'Radio', value: 'radio' },
          //   { text: 'Checkbox', value: 'checkbox' }
          // ]
        },
        { name: 'is_required', type: 'checkbox', label: 'Wajib', checked: false },
        { name: 'order_index', type: 'number', placeholder: 'Urutan', value: this.questions.length + 1 }
      ],
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Simpan',
          handler: (data) => {
            this.apiService.createQuestion(this.formId, {
              question_text: data.question_text,
              question_type: data.question_type,
              is_required: data.is_required,
              order_index: +data.order_index
            }).subscribe(
              () => {
                this.showToast('Pertanyaan dibuat.', 'success');
                this.loadQuestions();
              },
              () => this.showToast('Gagal membuat pertanyaan.', 'danger')
            );
          }
        }
      ]
    });
    await alert.present();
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

  async editQuestion(question: any) {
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

  async deleteQuestion(id: number) {
    const alert = await this.alertController.create({
      header: 'Konfirmasi Hapus',
      message: 'Yakin ingin menghapus pertanyaan ini?',
      buttons: [
        { text: 'Batal', role: 'cancel' },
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
        }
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
}