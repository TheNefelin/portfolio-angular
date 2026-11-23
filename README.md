# PortfolioAngular

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.2.4.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Environment variables

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Variables needed:
- `PRODUCTION` — `false` for dev, `true` for prod
- `ALLOWED_HOSTS` — comma-separated list of allowed hosts (e.g. `localhost,127.0.0.1` or `dominio.algo,www.dominio.algo`)
- `API_URL` — URL of the Python API (must end in `/api`, e.g. `http://127.0.0.1:8000/api`)
- `API_KEY` — API key shared with the backend (must match `API_KEY` in the backend `.env`)
- `GOOGLE_CLIENT_ID` — Google OAuth Client ID (from [Google Cloud Console](https://console.cloud.google.com))
- `GITHUB_CLIENT_ID` — GitHub OAuth Client ID (from [github.com/settings/developers](https://github.com/settings/developers))

## OAuth setup

**Google Sign In:**
1. Go to [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials.
2. Create an OAuth 2.0 Client ID (type "Web application").
3. Add `http://localhost:4200` and your production domain to "Authorized JavaScript origins".
4. Copy the Client ID to `GOOGLE_CLIENT_ID` in `.env`.

**GitHub OAuth:**
1. Go to [github.com/settings/developers](https://github.com/settings/developers) → OAuth Apps → New OAuth App.
2. Fill in: Application name, Homepage URL (`http://localhost:4200`), Authorization callback URL (`http://localhost:4200/auth/github/callback`).
3. Copy Client ID and Client Secret to `GITHUB_CLIENT_ID` (frontend `.env`) and `GITHUB_CLIENT_SECRET` (backend `.env`).

**Apple Sign In (optional, requires Apple Developer Program $99/year):**
1. Go to [developer.apple.com](https://developer.apple.com) → Certificates, Identifiers & Profiles.
2. Create an App ID with "Sign in with Apple" enabled.
3. Create a Services ID (this is the `APPLE_CLIENT_ID`).
4. Configure the domain and redirect URLs.
5. Verify the domain by hosting the association file at `https://tu-dominio/.well-known/apple-developer-domain-association.txt`.
6. Copy the Services ID to `APPLE_CLIENT_ID` in the backend `.env`.
7. To activate: change `is_active` to `TRUE` in `postgre_auth.sql` for the `apple` provider.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
