import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { ResponsesPageRoutingModule } from './responses-routing.module';

import { ResponsesPage } from './responses.page';

import { TranslateModule } from '@ngx-translate/core';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        IonicModule,
        ResponsesPageRoutingModule,
        TranslateModule
    ],
    declarations: [ResponsesPage]
})
export class ResponsesPageModule {}