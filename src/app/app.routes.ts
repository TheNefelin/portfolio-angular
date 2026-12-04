import { Routes } from "@angular/router";
import { MainLayoutComponent } from "./layouts/main-layout-component/main-layout-component";
import { NotFoundPage } from "./shared/pages/not-found-page/not-found-page";
import { AdminLayoutComponent } from "./layouts/admin-layout-component/admin-layout-component";
import { authGuard } from "@core/guards/auth-guard";
import { ForbiddenPage } from "./shared/pages/forbidden-page/forbidden-page";
import { LibraryPage } from "@features/url-grp/pages/library-page/library-page";
import { Role } from "@shared/constants/routes-constant";

export const routes: Routes = [
	{
		path: "",
		component: MainLayoutComponent,
		children: [
			{
				path: "",
				loadChildren: () => import("@features/home/home.routes").then((m) => m.routes),
			},
			{
				path: "login",
				loadChildren: () => import("@features/auth/login.routes").then((m) => m.routes),
			},
			{
				path: "register",
				loadChildren: () => import("@features/auth/register.routes").then((m) => m.routes),
			},
		],
	},
	// Rutas legacy del auth anterior (/auth): redirigen a las nuevas.
	{
		path: "auth",
		redirectTo: "login",
		pathMatch: "full",
	},
	{
		path: "auth/github/callback",
		redirectTo: ({ queryParams }) => {
			const query = new URLSearchParams(queryParams as Record<string, string>).toString();
			return query ? `/login/github/callback?${query}` : "/login/github/callback";
		},
	},
	{
		path: "admin",
		component: AdminLayoutComponent,
		canActivate: [authGuard(Role.Admin)],
		children: [
			{
				path: "",
				loadChildren: () => import("@features/dashboard/dashboard.routes").then((m) => m.routes),
			},
			{
				path: "url-grp",
				loadChildren: () => import("@features/url-grp/url-grp.routes").then((m) => m.routes),
			},
			{
				path: "url",
				loadChildren: () => import("@features/url/url.routes").then((m) => m.routes),
			},
			{
				path: "language",
				loadChildren: () => import("@features/language/language.routes").then((m) => m.routes),
			},
			{
				path: "technology",
				loadChildren: () => import("@features/technology/technology.routes").then((m) => m.routes),
			},
			{
				path: "project",
				loadChildren: () => import("@features/project/project.routes").then((m) => m.routes),
			},
		],
	},
	{
		path: "privacy-policy",
		loadChildren: () => import("@features/privacy-policy/privacy-policy.routes").then((m) => m.routes),
	},
	{
		path: "navaja-suiza/privacy-policy",
		loadComponent: () => import("@features/privacy-policy/pages/navaja-suiza-page/navaja-suiza-page").then((m) => m.NavajaSuizaPage),
	},
	{
		path: "library",
		component: LibraryPage,
	},
	{
		path: "forbidden",
		canActivate: [authGuard(Role.User)],
		component: ForbiddenPage,
	},
	{
		path: "**",
		component: NotFoundPage,
	},
];
