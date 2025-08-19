import { Component, OnInit } from "@angular/core";
import { LanguangeService } from "src/app/services/languange.service";
import { PopoverController, IonicModule } from "@ionic/angular";
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from "@ngx-translate/core";
import { EventsService } from "src/app/services/event.service";

@Component({
    selector: 'app-language-popover',
    templateUrl: './language-popover.page.html',
    styleUrls: ['./language-popover.page.scss'],
    imports: [CommonModule, IonicModule, FormsModule, TranslateModule],
    standalone: true
})
export class LanguagePopoverPage implements OnInit{

    languages: any = [];
    selected = '';
    
    constructor(
        private langService: LanguangeService,
        private popoverCtrl: PopoverController,
        private events: EventsService
    ){}

    ngOnInit(){
        this.languages = this.langService.getLanguange();
        this.selected = this.langService.selected;
    }

    select(lng: string){
        this.langService.setLanguange(lng);
        this.events.publish('LANG:CHANGE', '');
        this.popoverCtrl.dismiss();
    }
}