import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { FormDetailPageRoutingModule } from './form-detail-routing.module';

import { FormDetailPage } from './form-detail.page';

import { TranslateModule } from '@ngx-translate/core';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        IonicModule,
        FormDetailPageRoutingModule,
        TranslateModule
    ],
    declarations: [FormDetailPage]
})
export class FormDetailPageModule {}
