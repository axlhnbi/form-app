import { Injectable } from "@angular/core";
import { TranslateService } from "@ngx-translate/core";
import { Preferences } from "@capacitor/preferences";

const LNG_KEY = 'SELECTED_LANGUANGE';

@Injectable({
    providedIn: 'root'
})
export class LanguangeService {
    selected: any = '';

    constructor(
        private translate: TranslateService
    ){
        
    }

    async setInitialAppLanguange(){
        let languange: any = this.translate.getBrowserLang();
        this.translate.setDefaultLang(languange);

        await Preferences.get({ key: LNG_KEY }).then( async val => {
            if(val && val.value){
                await this.setLanguange(val.value);
                this.selected = val.value;
            }
        })
    }

    getLanguange(){
        return [
            { text: 'LANGUAGE.indonesia', value: 'id' },
            { text: 'LANGUAGE.english', value: 'en' }
        ]
    }

    async setLanguange(lng: any){
        this.translate.use(lng);
        this.selected = lng;
        await Preferences.set({ key: LNG_KEY, value: lng })
    }
}