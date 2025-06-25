import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ShowInputRespon } from './show-input-respon.page';

const routes: Routes = [
    {
        path: '',
        component: ShowInputRespon
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class ShowInputResponPageRoutingModule {}
