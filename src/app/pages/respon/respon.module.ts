import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { ResponPageRoutingModule } from './respon-routing.module';

import { ResponPage } from './respon.page';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        IonicModule,
        ResponPageRoutingModule
    ],
    declarations: [ResponPage]
})
export class ResponPageModule {}