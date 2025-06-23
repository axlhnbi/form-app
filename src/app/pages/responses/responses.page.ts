import { Component, OnInit, HostListener } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-responses',
  templateUrl: './responses.page.html',
  styleUrls: ['./responses.page.scss'],
  standalone: false
})
export class ResponsesPage implements OnInit {
  responses: any;
  formId: any;
  title: string | undefined = '';
  isDesktop: boolean = false;
  screen = 'table';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private toastController: ToastController
  ) {
    this.formId = this.route.snapshot.paramMap.get('formId')?.toString();
    this.title = this.route.snapshot.queryParamMap.get('title')?.toString();
  }

  ngOnInit() {
    this.loadResponsesAsTable();
    this.checkScreenSize();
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
      },
      () => this.showToast('Gagal memuat respons.', 'danger')
    );
  }

  loadResponsesAsTable(){
    this.responses = null;
     this.apiService.getResponseAnswersByFormId(this.formId).subscribe(
      (responses) => {
        this.responses = responses;
      },
      () => this.showToast('Gagal memuat respons.', 'danger')
    );
  }

  viewAnswers(responseId: number) {
    this.router.navigate([`/answers/${responseId}`]);
  }

  async createResponse() {
    this.apiService.createResponse(this.formId).subscribe(
      () => {
        this.showToast('Respons dibuat.', 'success');
        this.loadResponses();
      },
      () => this.showToast('Gagal membuat respons.', 'danger')
    );
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color
    });
    toast.present();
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
}