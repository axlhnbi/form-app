import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { ResponPageRoutingModule } from './respon-routing.module';

import { ResponPage } from './respon.page';

import { TranslateModule } from '@ngx-translate/core';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        IonicModule,
        ResponPageRoutingModule,
        TranslateModule
    ],
    declarations: [ResponPage]
})
export class ResponPageModule {}