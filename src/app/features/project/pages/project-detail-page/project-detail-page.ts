import { Location } from '@angular/common';
import { JsonPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ProjectModel } from '@features/project/models/project-model';
import { ProjectService } from '@features/project/services/project-service';
import { catchError, map, of } from 'rxjs';

@Component({
  imports: [JsonPipe],
  selector: 'app-project-detail-page',
  templateUrl: './project-detail-page.html',
})
export class ProjectDetailPage {
  // SERVICES ---------------------------------------------------------------
  private location = inject(Location);
  private readonly activatedRoute = inject(ActivatedRoute);

  // STATES -----------------------------------------------------------------
  protected readonly paramId = toSignal(
    this.activatedRoute.paramMap.pipe(
      map(params => Number(params.get('id')) || 0)
    ),
    { initialValue: 0 }
  );

  // FETCH-SERVICES-STATES --------------------------------------------------
  private readonly projectService = inject(ProjectService);
  protected readonly computedProject = computed<ProjectModel | null>(() => this.getProjectByIdRX.value() ?? null);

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

  // EVENTS -----------------------------------------------------------------
  protected navigateBack(): void {
    this.location.back();
  }
}
