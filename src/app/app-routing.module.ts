import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: '', loadChildren: () => import('./pages/tabs/tabs.module').then(m => m.TabsPageModule)},
  { path: 'login', loadChildren: () => import('./pages/login/login.module').then(m => m.LoginPageModule) },
  { path: 'register', loadChildren: () => import('./pages/register/register.module').then(m => m.RegisterPageModule) },
  { path: 'forms', loadChildren: () => import('./pages/forms/forms.module').then(m => m.FormsPageModule), canActivate: [AuthGuard] },
  { path: 'form-detail/:id', loadChildren: () => import('./pages/form-detail/form-detail.module').then(m => m.FormDetailPageModule), canActivate: [AuthGuard] },
  { path: 'questions/:formId', loadChildren: () => import('./pages/questions/questions.module').then(m => m.QuestionsPageModule), canActivate: [AuthGuard] },
  { path: 'options/:questionId', loadChildren: () => import('./pages/options/options.module').then(m => m.OptionsPageModule), canActivate: [AuthGuard] },
  { path: 'responses/:formId', loadChildren: () => import('./pages/responses/responses.module').then(m => m.ResponsesPageModule), canActivate: [AuthGuard] },
  { path: 'answers/:responseId', loadChildren: () => import('./pages/answers/answers.module').then(m => m.AnswersPageModule), canActivate: [AuthGuard] },
  { path: 'show-input-respon', loadChildren: () => import('./pages/show-input-respon/show-input-respon.module').then(m => m.ShowInputResponPageModule)}
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}