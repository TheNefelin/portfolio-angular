import { Routes } from "@angular/router";
import { GithubCallbackPage } from "@features/auth/pages/github-callback-page/github-callback-page";
import { LoginPage } from "@features/auth/pages/login-page/login-page";

export const routes: Routes = [
  {
    path: '',
    component: LoginPage
  },
  {
    path: 'github/callback',
    component: GithubCallbackPage
  }
]
