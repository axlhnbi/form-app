import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { ShowInputResponPageRoutingModule } from './show-input-respon-routing.module';

import { ShowInputRespon } from './show-input-respon.page';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        IonicModule,
        ShowInputResponPageRoutingModule
    ],
    declarations: [ShowInputRespon]
})
export class ShowInputResponPageModule {}