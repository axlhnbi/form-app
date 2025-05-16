import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ResponPage } from './respon.page';

const routes: Routes = [
    {
        path: '',
        component: ResponPage
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class ResponPageRoutingModule {}