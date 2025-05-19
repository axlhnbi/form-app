import { Component, OnInit, HostListener } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { UtilityService } from 'src/app/services/utility.service';

@Component({
    selector: 'app-profile',
    templateUrl: './profile.page.html',
    styleUrls: ['./profile.page.scss'],
    standalone: false
})
export class ProfilePage implements OnInit{
    
    ngOnInit(){
        
    }

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent) {
        if (this.isShowOptionForCoverImage) {
            const target = event.target as HTMLElement;
            const tooltip = document.querySelector('.tooltip');
            const editCoverBtn = target.closest('ion-button[id="edit-cover"]');
            if (tooltip && !tooltip.contains(target) && !editCoverBtn) {
                this.isShowOptionForCoverImage = false;
            }
        }

        if (this.isShowOptionForProfileImage) {
            const target = event.target as HTMLElement;
            const tooltip = document.querySelector('.tooltip');
            const editCoverBtn = target.closest('ion-button[id="edit-profile"]');
            if (tooltip && !tooltip.contains(target) && !editCoverBtn) {
                this.isShowOptionForProfileImage = false;
            }
        }
    }

    isShowOptionForCoverImage: boolean = false;
    isShowOptionForProfileImage: boolean = false;

    onClickShowOption(img='cover'){
        if(img === 'cover'){
            this.isShowOptionForCoverImage = true;
            this.isShowOptionForProfileImage = false;
        }else if(img === 'profile'){
            this.isShowOptionForProfileImage = true;
            this.isShowOptionForCoverImage = false;
        }
    }
    
}
