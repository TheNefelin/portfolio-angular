import { Routes } from "@angular/router";
import { AuthPage } from "@features/auth/pages/auth-page/auth-page";
import { GithubCallbackPage } from "@features/auth/pages/github-callback-page/github-callback-page";

export const routes: Routes = [
  {
    path: '',
    component: AuthPage
  },
  {
    path: 'github/callback',
    component: GithubCallbackPage
  }
]
