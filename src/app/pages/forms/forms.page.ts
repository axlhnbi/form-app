import { Component, OnInit, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ActionSheetController, ModalController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { UtilityService } from 'src/app/services/utility.service';
import { PopupInputComponent } from 'src/app/components/popup-input/poup-input.component'

@Component({
  selector: 'app-forms',
  templateUrl: './forms.page.html',
  styleUrls: ['./forms.page.scss'],
  standalone: false
})
export class FormsPage implements OnInit {
  forms: any[] | undefined;
  isDesktop: boolean = false;
  activeFormId: number | null = null;

  constructor(
    private apiService: ApiService,
    private router: Router,
    private alertController: AlertController,
    private actionCtrl: ActionSheetController,
    private modalCtrl: ModalController,
    public utility: UtilityService,
  ) {
    this.checkScreenSize();
  }

  ngOnInit() {
    this.loadForms();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.checkScreenSize();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (this.isDesktop && this.activeFormId !== null) {
      const target = event.target as HTMLElement;
      const tooltip = document.querySelector('.tooltip');
      const ellipsisButton = target.closest('ion-button[slot="end"]');
      if (tooltip && !tooltip.contains(target) && !ellipsisButton) {
        this.activeFormId = null;
      }
    }
  }

  checkScreenSize() {
    this.isDesktop = window.innerWidth > 768;
    if (!this.isDesktop) {
      this.activeFormId = null;
    }
  }

  loadForms(event? : any) {
    this.forms = undefined;
    this.apiService.getForms().subscribe(
      (forms) => {
        this.forms = forms;
        if(event){
          event.target.complete();
        }
      },
      (e) =>{ 
        this.utility.handleErrorApiRes(e);
        this.utility.showToast('bottom', 'Gagal memuat formulir.', 'danger')
        if(event){
          event.target.complete();
        }
      }
    );
  }

  async createForm2() {
    const alert = await this.alertController.create({
      header: 'Buat Formulir Baru',
      inputs: [
        { name: 'title', type: 'text', placeholder: 'Judul' },
        { name: 'subtitle', type: 'text', placeholder: 'Subjudul' },
        { name: 'description', type: 'textarea', placeholder: 'Deskripsi' },
        { name: 'banner_url', type: 'url', placeholder: 'URL Banner' }
      ],
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Simpan',
          handler: (data) => {
            this.apiService.createForm({
              title: data.title,
              subtitle: data.subtitle,
              description: data.description,
              banner_url: data.banner_url,
              is_active: true
            }).subscribe(
              () => {
                this.utility.showToast('bottom','Formulir dibuat.', 'success');
                this.loadForms();
              },
              (e) => {
                this.utility.handleErrorApiRes(e);
                this.utility.showToast('bottom', 'Gagal membuat formulir.', 'danger');
              }
            );
          }
        }
      ]
    });
    await alert.present();
  }

  async createForm(){
    const createModal = await this.modalCtrl.create({
      component: PopupInputComponent
    });

    createModal.onDidDismiss().then(data => {
      if(data && data.data && data.data.success){
        this.loadForms();
      }
    });

    createModal.present();
  }

  viewForm(id: number) {
    this.router.navigate(['/form-detail', id]);
  }

  async editForm(form: any) {
    const alert = await this.alertController.create({
      header: 'Edit Formulir',
      inputs: [
        { name: 'title', type: 'text', value: form.title, placeholder: 'Judul' },
        { name: 'subtitle', type: 'text', value: form.subtitle, placeholder: 'Subjudul' },
        { name: 'description', type: 'textarea', value: form.description, placeholder: 'Deskripsi' },
        { name: 'banner_url', type: 'url', value: form.banner_url, placeholder: 'URL Banner' },
      ],
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Simpan',
          handler: (data) => {
            this.apiService.updateForm(form.id, {
              title: data.title,
              subtitle: data.subtitle,
              description: data.description,
              banner_url: data.banner_url,
              is_active: true
            }).subscribe(
              () => {
                this.utility.showToast('bottom', 'Formulir diperbarui.', 'success');
                this.loadForms();
              },
              (e) => {
                this.utility.handleErrorApiRes(e);
                this.utility.showToast('bottom', 'Gagal memperbarui formulir.', 'danger');
              }
            );
          }
        }
      ]
    });
    await alert.present();
    this.activeFormId = null;
  }

  async deleteForm(id: number) {
    const alert = await this.alertController.create({
      header: 'Konfirmasi Hapus',
      message: 'Yakin ingin menghapus formulir ini?',
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Hapus',
          handler: () => {
            this.apiService.deleteForm(id).subscribe(
              () => {
                this.loadForms();
              },
              (e) => {
                this.utility.handleErrorApiRes(e);
                this.utility.showToast('bottom', 'Gagal menghapus formulir.', 'danger');
              }
            );
          }
        }
      ]
    });
    await alert.present();
    this.activeFormId = null;
  }

  async toggleAction(id: number, event: Event) {
    event.stopPropagation();
    if (this.isDesktop) {
      this.activeFormId = this.activeFormId === id ? null : id;
    } else {
      const actionSheet = await this.actionCtrl.create({
        header: 'Pilih Opsi',
        mode: 'ios',
        buttons: [
          {
            text: 'Edit',
            handler: () => {
              const form = this.forms?.find(f => f.id === id);
              if (form) this.editForm(form);
            }
          },
          {
            text: 'Hapus',
            handler: () => {
              this.deleteForm(id);
            }
          }
        ]
      });
      await actionSheet.present();
    }
  }
}