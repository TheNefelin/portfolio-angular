import { NgOptimizedImage } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectModel } from '@features/project/models/project-model';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';

@Component({
  imports: [NgOptimizedImage, LoadingComponent, RouterLink],
  selector: 'app-project-card-list-component',
  templateUrl: './project-card-list-component.html',
})
export class ProjectCardListComponent {
  readonly isLoading = input<boolean>(false);
  readonly projectList = input<ProjectModel[]>([]);
}
