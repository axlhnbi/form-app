import { Component, OnInit, HostListener } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { UtilityService } from 'src/app/services/utility.service';
import { NavController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';

@Component({
    selector: 'app-respon',
    templateUrl: './respon.page.html',
    styleUrls: ['./respon.page.scss'],
    standalone: false
})
export class ResponPage implements OnInit{
    forms: any[] | undefined;
    isDesktop: boolean = false;
    activeFormId: number | null = null;

    constructor(
      private apiService: ApiService,
      private navCtrl: NavController,
      public translateServ: TranslateService,
      public utility: UtilityService
    ){

    }

    ngOnInit(){
        this.checkScreenSize();
    }

    ionViewWillEnter(){
      this.loadForms();
    }

    @HostListener('window:resize', ['$event'])
    onResize(event: Event) {
      this.checkScreenSize();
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
          this.utility.showToast('bottom', this.translateServ.instant('FORM.failed_to_load_form'), 'danger');
          if(event){
            event.target.complete();
          }
        }
    );
  }

  seeResponses(form: any){
    this.navCtrl.navigateForward(`responses/${form.id}`, {
      queryParams: {
        title: form.title
      }
    });
  }
}