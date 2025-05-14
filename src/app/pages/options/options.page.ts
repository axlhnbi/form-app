import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-options',
  templateUrl: './options.page.html',
  styleUrls: ['./options.page.scss'],
  standalone: false
})
export class OptionsPage implements OnInit {
  options: any[] = [];
  questionId: number;

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    this.questionId = +this.route.snapshot.paramMap.get('questionId')!;
  }

  ngOnInit() {
    this.loadOptions();
  }

  loadOptions() {
    this.apiService.getOptions(this.questionId).subscribe(
      (options) => {
        this.options = options;
      },
      () => this.showToast('Gagal memuat opsi.', 'danger')
    );
  }

  async createOption() {
    const alert = await this.alertController.create({
      header: 'Buat Opsi Baru',
      inputs: [
        { name: 'option_text', type: 'text', placeholder: 'Teks Opsi' }
      ],
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Simpan',
          handler: (data) => {
            this.apiService.createOption(this.questionId, {
              option_text: data.option_text
            }).subscribe(
              () => {
                this.showToast('Opsi dibuat.', 'success');
                this.loadOptions();
              },
              () => this.showToast('Gagal membuat opsi.', 'danger')
            );
          }
        }
      ]
    });
    await alert.present();
  }

  async editOption(option: any) {
    const alert = await this.alertController.create({
      header: 'Edit Opsi',
      inputs: [
        { name: 'option_text', type: 'text', value: option.option_text, placeholder: 'Teks Opsi' }
      ],
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Simpan',
          handler: (data) => {
            this.apiService.updateOption(option.id, {
              option_text: data.option_text
            }).subscribe(
              () => {
                this.showToast('Opsi diperbarui.', 'success');
                this.loadOptions();
              },
              () => this.showToast('Gagal memperbarui opsi.', 'danger')
            );
          }
        }
      ]
    });
    await alert.present();
  }

  async deleteOption(id: number) {
    const alert = await this.alertController.create({
      header: 'Konfirmasi Hapus',
      message: 'Yakin ingin menghapus opsi ini?',
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Hapus',
          handler: () => {
            this.apiService.deleteOption(id).subscribe(
              () => {
                this.showToast('Opsi dihapus.', 'success');
                this.loadOptions();
              },
              () => this.showToast('Gagal menghapus opsi.', 'danger')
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