import { Routes } from "@angular/router";
import { ProjectDetailPage } from "@features/project/pages/project-detail-page/project-detail-page";

export const routes: Routes = [
  { path: '', component: ProjectDetailPage },
  { path: ':id', component: ProjectDetailPage },
];
