import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DragDropModule } from '@angular/cdk/drag-drop';

import { QuestionsPageRoutingModule } from './questions-routing.module';

import { QuestionsPage } from './questions.page';


@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        IonicModule,
        QuestionsPageRoutingModule,
        DragDropModule
    ],
    declarations: [QuestionsPage]
})
export class QuestionsPageModule {}