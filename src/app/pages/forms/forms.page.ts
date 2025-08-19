import { Component, OnInit, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ActionSheetController, ModalController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { UtilityService } from 'src/app/services/utility.service';
import { PopupInputComponent } from 'src/app/components/popup-input/poup-input.component'
import { Clipboard } from '@capacitor/clipboard';
import { TranslateService } from '@ngx-translate/core';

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
    public translateServ: TranslateService,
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
        this.utility.showToast('bottom', this.translateServ.instant('FORM.failed_to_load_form'), 'danger')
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
      header: this.translateServ.instant('FORM.delete_confirmation'),
      message: this.translateServ.instant('FORM.delete_conf_question'),
      cssClass: 'alert',
      buttons: [
        {
          text: this.translateServ.instant('DELETE'),
          handler: () => {
            this.apiService.deleteForm(id).subscribe(
              () => {
                this.loadForms();
              },
              async (e) => {
                if(e.status === 502){
                  const alert = await this.alertCtrl.create({
                    header: this.translateServ.instant('FORM.failed_to_delete_form'),
                    message: e.error.error
                  });

                  await alert.present();
                }else{
                  this.utility.handleErrorApiRes(e);
                  this.utility.showToast('bottom', this.translateServ.instant('FORM.failed_to_delete_form'), 'danger');
                }
              }
            );
          }
        },
        { text: this.translateServ.instant('CANCEL'), role: 'cancel' }
      ]
    });
    await alert.present();
    this.activeFormId = null;
  }

  async duplicateForm(id: any){
     const alert = await this.alertCtrl.create({
      header: this.translateServ.instant('FORM.duplicate_confirmation'),
      message: this.translateServ.instant('FORM.duplicate_conf_question'),
      cssClass: 'alert',
      buttons: [
        {
          text: this.translateServ.instant('FORM.duplicate'),
          handler: () => {
            this.apiService.duplicateForm(id).subscribe(
              () => {
                this.loadForms();
              },
              async (e) => {
                this.utility.handleErrorApiRes(e);
                this.utility.showToast('bottom', this.translateServ.instant('FORM.failed_to_duplicate_form'), 'danger');
              }
            );
          }
        },
        { text: this.translateServ.instant('CANCEL'), role: 'cancel' }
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
        header: this.translateServ.instant('SELECT_OPTION'),
        mode: 'ios',
        buttons: [
          {
            text: this.translateServ.instant('FORM.share_form'),
            handler: () => {
              this.shareForm(id);
            }
          },
          {
            text: this.translateServ.instant('EDIT'),
            handler: () => {
              const form = this.forms?.find(f => f.id === id);
              if (form) this.editForm(form);
            }
          },
          {
            text: this.translateServ.instant('FORM.duplicate_form'),
            handler: () => {
              this.duplicateForm(id);
            }
          },
          {
            text: this.translateServ.instant('DELETE'),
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
    this.utility.showToast('top', this.translateServ.instant('FORM.input_form_link_copied_successfully'), 'dark')
  }
}