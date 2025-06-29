import { Component, OnInit } from "@angular/core";
import { ApiService } from "src/app/services/api.service";
import { UtilityService } from "src/app/services/utility.service";
import { ActivatedRoute } from '@angular/router';
import { AlertController, NavController } from '@ionic/angular';

 @Component({
    selector: 'app-show-input-respon',
    templateUrl: './show-input-respon.page.html',
    styleUrls: ['./show-input-respon.page.scss'],
    standalone: false
 })
 export class ShowInputRespon implements OnInit{
   title: any = '';
   response_id: any = '';
   formId: any = '';
   screen: any = '';
   ref: any = '';
   data: any;
   isDisabled = true;

   constructor(
      private apiService: ApiService,
      private route: ActivatedRoute,
      private alertCtrl: AlertController,
      private navCtrl: NavController,
      public utility: UtilityService
   ) {
      this.title = this.route.snapshot.queryParamMap.get('title')?.toString();
      this.formId = this.route.snapshot.queryParamMap.get('form_id')?.toString();
      this.response_id = this.route.snapshot.queryParamMap.get('response_id');
      this.screen = this.route.snapshot.queryParamMap.get('screen');
      this.ref = this.route.snapshot.queryParamMap.get('ref');
   }

    ngOnInit() {
      
    }

   ionViewWillEnter(){
      this.getInputFormData();
   }

   async getInputFormData(){
      const body = {
         id: this.formId,
         response_id: this.response_id
      };

      await this.apiService.getInputFormData(body).subscribe( async res => {
         if(res){
            this.data = res;

            for(let i = 0; i < this.data.questions.length; i++){
               if(this.data.questions[i]['question_type'] === 'checkbox'){
                  for(let j = 0; j < this.data.questions[i]['options'].length; j++){
                     if((((this.data.questions[i]['answer']['answer_text']).toLowerCase()).split(" ")).includes((this.data.questions[i]['options'][j]['option_text']).toLowerCase())){
                        this.data.questions[i]['options'][j]['answer'] = true;
                     }else{
                        this.data.questions[i]['options'][j]['answer'] = false;
                     }
                  }
               }
            }

            this.checkIsDisabled();
         }else{
            const alert = await this.alertCtrl.create({
               header: 'Info',
               message: 'Form tidak ditemukan'
            });
         alert.present()
         }
      }, async e => {
         this.utility.handleErrorApiRes(e);
         this.utility.showToast('bottom', 'Gagal dapat data jawaban form.', 'danger')
      });
   }

   async submitAnswer(){
      await this.utility.showLoader(true);
      const answers: any = [];
      
      for(let item of this.data.questions){
         answers.push(
         {
            question_id: item.id,
            answer_text: item.answer.trim()
         }
         );
      }

      const body = {
         form_id: this.formId,
         answers
      }

      await this.apiService.submintAnswer(body).subscribe( async res => {
         this.utility.dismissLoader();
         if(res){
         this.navCtrl.navigateRoot('success', {
            queryParams: {
               data: this.data
            }
         })
         }else{
         this.utility.showToast('bottom', 'Gagal kirim jawaban form', 'danger');
         }
      }, err => {
         this.utility.dismissLoader();
         this.utility.showToast('bottom', 'Gagal kirim jawaban form', 'danger');
      })
   }


   handleImageError(event: any) {
      event.target.src = 'https://ionicframework.com/docs/img/demos/card-media.png';
   }

   handleChangeDate(e: Event){

   }

   onSelectCheckBox(i: number){
      this.data.questions[i].answer['answer_text'] = "";
      for(let item of this.data.questions[i].options){
         if(item.answer){
            this.data.questions[i].answer['answer_text'] = this.data.questions[i].answer['answer_text'] + ` ${item.option_text}`;
         }
      }
      this.checkIsDisabled();
   }

   checkIsDisabled(){
      for(let item of this.data.questions){
         if(item.is_required && !item.answer.answer_text){
         this.isDisabled = true;
         return;
         }
      }
      
      this.isDisabled = false;
      return;
   }

   goBack(){
      if(this.ref){
         this.navCtrl.navigateRoot(this.ref);
      }else{
         this.navCtrl.pop();
      }
   }
 }