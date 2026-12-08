import { DatePipe, NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectModel } from '@features/project/models/project-model';
import { ProjectService } from '@features/project/services/project-service';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';
import { ROUTES_CONSTANTS } from '@shared/constants/routes-constant';
import { catchError, map, of } from 'rxjs';

@Component({
  imports: [DatePipe, NgOptimizedImage, LoadingComponent, ButtonComponent],
  selector: 'app-project-detail-page',
  templateUrl: './project-detail-page.html',
})
export class ProjectDetailPage {
  // SERVICES ---------------------------------------------------------------
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly projectService = inject(ProjectService);

  // STATES -----------------------------------------------------------------
  protected readonly paramId = toSignal(
    this.activatedRoute.paramMap.pipe(
      map(params => Number(params.get('id')) || 0)
    ),
    { initialValue: 0 }
  );

  // FETCH-SERVICES-STATES --------------------------------------------------
  private readonly getProjectByIdRX = rxResource({
    // Lee el signal directo: si cambia el id (misma page reutilizada) recarga.
    params: () => this.paramId(),
    stream: ({ params: id }) => {
      if (!id) return of(null);

      return this.projectService.getById(id).pipe(
        catchError(err => {
          console.error('[ProjectService::ProjectDetailPage] getProjectByIdRX:', err);
          return of(null);
        })
      );
    },
  });

  protected readonly computedProject = computed<ProjectModel | null>(() => this.getProjectByIdRX.value() ?? null);
  protected readonly isLoading = computed<boolean>(() => this.getProjectByIdRX.isLoading());

  // EVENTS -----------------------------------------------------------------
  protected goHome(): void {
    void this.router.navigate([ROUTES_CONSTANTS.HOME]);
  }
}
