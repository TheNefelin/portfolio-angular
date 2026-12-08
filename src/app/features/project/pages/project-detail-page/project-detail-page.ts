import { DatePipe, NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProjectDetailModel } from '@features/project/models/project-model';
import { ProjectService } from '@features/project/services/project-service';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';
import { TitleComponent } from '@shared/components/title-component/title-component';
import { ROUTES_CONSTANTS } from '@shared/constants/routes-constant';
import { catchError, map, of } from 'rxjs';

interface DescriptionSection {
  label: string | null;
  body: string;
}

/** Etiquetas que se reconocen al inicio de una línea dentro de `description`. */
const SECTION_LABELS = /^\s*(description|problem|solution|stack)\s*:\s*(.*)$/i;

@Component({
  imports: [DatePipe, NgOptimizedImage, LoadingComponent, ButtonComponent, RouterLink, TitleComponent],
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

  protected readonly computedProject = computed<ProjectDetailModel | null>(() => this.getProjectByIdRX.value() ?? null);
  protected readonly isLoading = computed<boolean>(() => this.getProjectByIdRX.isLoading());

  /** Divide la descripción en secciones por sus etiquetas (Problem:, Stack:, etc.). */
  protected readonly descriptionSections = computed<DescriptionSection[]>(() => {
    const text = this.computedProject()?.description?.trim();
    if (!text) return [];

    const sections: DescriptionSection[] = [];
    let current: DescriptionSection = { label: null, body: '' };

    for (const line of text.split(/\r?\n/)) {
      const match = line.match(SECTION_LABELS);
      if (match) {
        if (current.label || current.body.trim()) {
          sections.push({ label: current.label, body: current.body.trim() });
        }
        current = { label: match[1], body: match[2] };
      } else {
        current.body += (current.body ? '\n' : '') + line;
      }
    }

    if (current.label || current.body.trim()) {
      sections.push({ label: current.label, body: current.body.trim() });
    }

    return sections.filter(section => section.label || section.body);
  });

  // EVENTS -----------------------------------------------------------------
  protected goHome(): void {
    void this.router.navigate([ROUTES_CONSTANTS.HOME]);
  }
}
