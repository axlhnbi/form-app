import { Component, OnInit, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ActionSheetController, ModalController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { UtilityService } from 'src/app/services/utility.service';
import { PopupInputComponent } from 'src/app/components/popup-input/poup-input.component'
import { Clipboard } from '@capacitor/clipboard';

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
    private alertCtrl: AlertController,
    private actionCtrl: ActionSheetController,
    private modalCtrl: ModalController,
    public utility: UtilityService,
  ) {
    this.loadForms();
    this.checkScreenSize();
  }
  

  ionViewDidEnter(){
    this.loadForms();
  }

  ngOnInit() {
  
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
      
  async createForm(){
    const createModal = await this.modalCtrl.create({
      component: PopupInputComponent,
      componentProps: {
        type: 'form'
      }
    });

    createModal.onDidDismiss().then(data => {
      if(data && data.data && data.data.success){
        this.loadForms();
      }
    });

    createModal.present();
  }

  async editForm(form: any){
    this.activeFormId = null;
    const editModal = await this.modalCtrl.create({
      component: PopupInputComponent,
      componentProps: {
        type: 'form',
        form
      }
    });

    editModal.onDidDismiss().then(data => {
      if(data && data.data && data.data.success){
        this.loadForms();
      }
    });

    editModal.present();
  }

  viewForm(id: string) {
    this.router.navigate(['/form-detail', id]);
  }
  
  async deleteForm(id: any) {
    const alert = await this.alertCtrl.create({
      header: 'Konfirmasi Hapus',
      message: 'Yakin ingin menghapus formulir ini?',
      cssClass: 'alert',
      buttons: [
        {
          text: 'Hapus',
          handler: () => {
            this.apiService.deleteForm(id).subscribe(
              () => {
                this.loadForms();
              },
              async (e) => {
                if(e.status === 502){
                  const alert = await this.alertCtrl.create({
                    header: 'Gagal menghapus formulir',
                    message: e.error.error
                  });

                  await alert.present();
                }else{
                  this.utility.handleErrorApiRes(e);
                  this.utility.showToast('bottom', 'Gagal menghapus formulir.', 'danger');
                }
              }
            );
          }
        },
        { text: 'Batal', role: 'cancel' }
      ]
    });
    await alert.present();
    this.activeFormId = null;
  }

  async duplicateForm(id: any){
     const alert = await this.alertCtrl.create({
      header: 'Konfirmasi Duplikat',
      message: 'Yakin ingin duplikat formulir ini?',
      cssClass: 'alert',
      buttons: [
        {
          text: 'Duplikat',
          handler: () => {
            this.apiService.duplicateForm(id).subscribe(
              () => {
                this.loadForms();
              },
              async (e) => {
                this.utility.handleErrorApiRes(e);
                this.utility.showToast('bottom', 'Gagal duplikat formulir.', 'danger');
              }
            );
          }
        },
        { text: 'Batal', role: 'cancel' }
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
            text: 'Bagikan Form',
            handler: () => {
              this.shareForm(id);
            }
          },
          {
            text: 'Duplikat Form',
            handler: () => {
              this.duplicateForm(id);
            }
          },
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

  async shareForm(id: any){
    await Clipboard.write({
      string: `http://localhost:8100/form/${id}`
    });

    this.activeFormId = null;
    this.utility.showToast('top', 'link input form berhasil disalin', 'dark')
  }
}