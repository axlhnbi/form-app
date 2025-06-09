import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { UtilityService } from 'src/app/services/utility.service';

@Component({
  selector: 'app-form-detail',
  templateUrl: './form-detail.page.html',
  styleUrls: ['./form-detail.page.scss'],
  standalone: false
})
export class FormDetailPage implements OnInit {
  form: any = null;
  formId: number;

  constructor(
    private route: ActivatedRoute,
    private navCtrl: NavController,
    private apiService: ApiService,
    public utility: UtilityService
  ) {
    this.formId = +this.route.snapshot.paramMap.get('id')!;
  }

  ngOnInit() {
    this.loadForm();
  }

  loadForm() {
    this.apiService.getForm(this.formId).subscribe(
      (form) => {
        this.form = form;
      },
      (e) => {
        this.utility.handleErrorApiRes(e);
        this.utility.showToast('bottom', 'Gagal memuat formulir.', 'danger');
        this.navCtrl.back();
      }
    );
  }

  goToQuestions() {
    this.navCtrl.navigateForward(`/questions/${this.formId}`);
  }

  goToResponses() {
    this.navCtrl.navigateForward(`/responses/${this.formId}`);
  }

  handleImageError(event: any) {
    event.target.src = 'https://ionicframework.com/docs/img/demos/card-media.png';
  }
}