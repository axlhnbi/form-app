import { Component, OnInit, HostListener } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NavController, AlertController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';
import { UtilityService } from 'src/app/services/utility.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-responses',
  templateUrl: './responses.page.html',
  styleUrls: ['./responses.page.scss'],
  standalone: false
})
export class ResponsesPage implements OnInit {
  
  filteredResponses: any;
  responses: any;
  formId: any;
  title: string | undefined = '';
  isDesktop: boolean = false;
  screen = 'table';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private navCtrl: NavController,
    private alertCtrl: AlertController,
    public translateServ: TranslateService,
    public utility: UtilityService
  ) {
    this.formId = this.route.snapshot.paramMap.get('formId')?.toString();
    this.title = this.route.snapshot.queryParamMap.get('title')?.toString();
  }

  ngOnInit() {
    this.checkScreenSize();
  }

  ionViewWillEnter(){
    if(this.screen === 'list'){
      this.loadResponses();
    }else{
      this.loadResponsesAsTable();
    }
  }

   @HostListener('window:resize', ['$event'])
    onResize(event: Event) {
      this.checkScreenSize();
    }

  checkScreenSize() {
      this.isDesktop = window.innerWidth > 768;
  }

  loadResponses() {
    this.responses = null;
    this.apiService.getResponses(this.formId).subscribe(
      (responses) => {
        this.responses = responses;
        this.filteredResponses = responses;
      },
      (e) => {
        this.utility.handleErrorApiRes(e);
        this.utility.showToast('bottom', this.translateServ.instant('RESPONSES.failed_to_load_response'), 'danger');
      }
    );
  }

  loadResponsesAsTable(){
    this.responses = null;
     this.apiService.getResponseAnswersByFormId(this.formId).subscribe(
      (responses) => {
        this.responses = responses;
        this.filteredResponses = responses;
      },
      (e) => {
        this.utility.handleErrorApiRes(e);
        this.utility.showToast('bottom', this.translateServ.instant('RESPONSES.failed_to_load_response'), 'danger');
      }
    );
  }

  async changeScreenView(){
    if(this.screen === 'list'){
      this.loadResponsesAsTable();
      this.screen = 'table';
    }else{
      this.loadResponses();
      this.screen = 'list';
    }
  }

 isValidDate(value: any): boolean {
    if (typeof value !== 'string') return false;

    const isoDateRegex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z)?)?$/;

    if (!isoDateRegex.test(value)) return false;

    const date = new Date(value);
    return !isNaN(date.getTime());
  }

  openShowInputRespon(response: any, i: number){
    this.navCtrl.navigateForward('show-input-respon',
    {
      queryParams: {
        title: `${this.translateServ.instant('TABS.response')} #${i+1}`,
        form_id: this.formId,
        response_id: this.screen === 'list' ? response.id : response.respon_id,
        screen: this.screen,
        ref: this.router.url
      }
    }
    );
  }

  handleSplitQuestionBox(answer: string){
    const result = answer.split(' ');
    if(result && result[0] === ''){
      return [];
    }
    return result;
  }

  async deleteResponse(response_id: number){
    const alert = await this.alertCtrl.create({
      header: this.translateServ.instant('delete_confirmation'),
      message: this.translateServ.instant('RESPONSES.delete_conf_question'),
      cssClass: 'alert',
      buttons: [
        {
          text: this.translateServ.instant('DELETE'),
          handler: () => {
            this.utility.showLoader(true);
            this.apiService.deleteAnswer(response_id).subscribe(
              () => {
                this.utility.dismissLoader();
                this.loadResponsesAsTable();
              },
              (e) => {
                this.utility.dismissLoader();
                this.utility.handleErrorApiRes(e);
                this.utility.showToast('bottom', this.translateServ.instant('RESPONSES.failed_to_load_response'), 'danger');
              }
            )
          }
        },
        { text: this.translateServ.instant('CANCEL'), role: 'cancel' }
      ]
    });
    await alert.present();
  }

 exportToExcel(): void {
  if (!this.responses || this.responses.length === 0) {
    this.utility.showToast('bottom', this.translateServ.instant('RESPONSES.no_date_to_export'), 'warning');
    return;
  }

  const headers = ['No', ...this.responses[0].answer.map((a: any) => a.tabel_label)];

  const data = this.responses.map((response: any, index: number) => {
    const row: any = {
      'No': index + 1,
    };

    response.answer.forEach((a: any) => {
        const label = a.tabel_label;
        const value = this.isValidDate(a.answer_text)
          ? new Date(a.answer_text).toLocaleDateString('id-ID')
          : a.answer_text || '-';
        row[label] = value;
      });

      return row;
    });

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data, { header: headers });
    const workbook: XLSX.WorkBook = { Sheets: { 'Respon Form': worksheet }, SheetNames: ['Respon Form'] };

    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob: Blob = new Blob([excelBuffer], { type: 'application/octet-stream' });

    FileSaver.saveAs(blob, `${this.title}_${new Date().getTime()}.xlsx`);
  }

   filterResponses(event: any) {
    const searchTerm = event.detail.value.toLowerCase();

    if (!searchTerm) {
      this.filteredResponses = [...this.responses];
      return;
    }

    this.filteredResponses = this.responses.filter((response: any) => {
      // Check if the search term matches any 'answer_text' in the response's 'answer' array
      return response.answer.some((item: any) => {
        if (item.answer_text) {
          const answerText = item.answer_text.toString().toLowerCase();
          return answerText.includes(searchTerm);
        }
        return false;
      });
    });
  }
}