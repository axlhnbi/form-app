import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-answers',
  templateUrl: './answers.page.html',
  styleUrls: ['./answers.page.scss'],
  standalone: false
})
export class AnswersPage implements OnInit {
  answers: any[] = [];
  responseId: number;

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    this.responseId = +this.route.snapshot.paramMap.get('responseId')!;
  }

  ngOnInit() {
    this.loadAnswers();
  }

  loadAnswers() {
    this.apiService.getAnswers(this.responseId).subscribe(
      (answers) => {
        this.answers = answers;
      },
      () => this.showToast('Gagal memuat jawaban.', 'danger')
    );
  }

  async createAnswer() {
    const alert = await this.alertController.create({
      header: 'Buat Jawaban Baru',
      inputs: [
        { name: 'question_id', type: 'number', placeholder: 'ID Pertanyaan' },
        { name: 'answer_text', type: 'text', placeholder: 'Teks Jawaban' }
      ],
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Simpan',
          handler: (data) => {
            this.apiService.createAnswer(this.responseId, {
              question_id: +data.question_id,
              answer_text: data.answer_text
            }).subscribe(
              () => {
                this.showToast('Jawaban dibuat.', 'success');
                this.loadAnswers();
              },
              () => this.showToast('Gagal membuat jawaban.', 'danger')
            );
          }
        }
      ]
    });
    await alert.present();
  }

  async editAnswer(answer: any) {
    const alert = await this.alertController.create({
      header: 'Edit Jawaban',
      inputs: [
        { name: 'answer_text', type: 'text', value: answer.answer_text, placeholder: 'Teks Jawaban' }
      ],
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Simpan',
          handler: (data) => {
            this.apiService.updateAnswer(answer.id, {
              answer_text: data.answer_text
            }).subscribe(
              () => {
                this.showToast('Jawaban diperbarui.', 'success');
                this.loadAnswers();
              },
              () => this.showToast('Gagal memperbarui jawaban.', 'danger')
            );
          }
        }
      ]
    });
    await alert.present();
  }

  async deleteAnswer(id: number) {
    const alert = await this.alertController.create({
      header: 'Konfirmasi Hapus',
      message: 'Yakin ingin menghapus jawaban ini?',
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Hapus',
          handler: () => {
            this.apiService.deleteAnswer(id).subscribe(
              () => {
                this.showToast('Jawaban dihapus.', 'success');
                this.loadAnswers();
              },
              () => this.showToast('Gagal menghapus jawaban.', 'danger')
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