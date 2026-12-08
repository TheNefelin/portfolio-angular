import { Component, input, linkedSignal, output, signal } from '@angular/core';
import { ProjectDetailModel, ProjectStatusModel, SaveProjectModel } from '@features/project/models/project-model';
import { SelectItemModel } from '@shared/models/select-item-model';
import { ImagePickerComponent } from '@shared/components/image-picker-component/image-picker-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';
import { SelectSearchComponent } from '@shared/components/select-search-component/select-search-component';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { SelectListComponent } from '@shared/components/select-list-component/select-list-component';

@Component({
  imports: [ImagePickerComponent, MessageErrorComponent, SelectSearchComponent, LoadingComponent, ButtonComponent, SelectListComponent],
  selector: 'app-project-form-component',
  templateUrl: './project-form-component.html',
})
export class ProjectFormComponent {
  readonly isLoading = input<boolean>(false);
  readonly isSaving = input<boolean>(false);
  readonly isEditMode = input<boolean>(false);
  readonly computedProject = input<ProjectDetailModel | null>(null);
  readonly computedLanguageList = input<SelectItemModel[]>([]);
  readonly computedTechnologyList = input<SelectItemModel[]>([]);
  readonly computedStatusList = input<ProjectStatusModel[]>([]);
  readonly computedProjectList = input<SelectItemModel[]>([]);
  protected readonly submitted = output<{ data: SaveProjectModel; file: File | null }>();
  protected readonly deleteImage = output<void>();

  protected readonly errorMessage = signal<string | null>(null);
  protected readonly clearSelectTrigger = signal<number>(0);
  protected readonly selectedFile = signal<File | null>(null);

  protected formData = linkedSignal<SaveProjectModel>(() => {
    const item = this.computedProject();

    return {
      name: item?.name ?? '',
      description: item?.description ?? null,
      repo_url: item?.repo_url ?? null,
      app_url: item?.app_url ?? null,
      year: item?.year ?? null,
      role: item?.role ?? null,
      duration: item?.duration ?? null,
      project_status_id: item?.project_status?.id_project_status ?? null,
      is_enabled: item?.is_enabled ?? false,
      sort: item?.sort ?? 0,
      language_ids: item?.languages.map(e => e.id_language) ?? [],
      technology_ids: item?.technologies.map(e => e.id_technology) ?? [],
      related_ids: item?.related.map(e => e.id_project) ?? []
    }
  });
  protected formLanguageList = linkedSignal<SelectItemModel[]>(() => {
    const ids = this.formData().language_ids;
    return this.computedLanguageList().filter(e => ids.includes(e.id));
  });
  protected formTechnologyList = linkedSignal<SelectItemModel[]>(() => {
    const ids = this.formData().technology_ids;
    return this.computedTechnologyList().filter(e => ids.includes(e.id));
  });
  protected formRelatedList = linkedSignal<SelectItemModel[]>(() => {
    const ids = this.formData().related_ids;
    return this.computedProjectList().filter(e => ids.includes(e.id));
  });

  protected onDeleteImageClick(): void {
    if (this.computedProject()?.img_url) {
      this.deleteImage.emit();
    }
    this.selectedFile.set(null);
  }

  protected onDeleteLanguage(item: SelectItemModel): void {
    this.formData.update(data => ({
      ...data,
      language_ids: data.language_ids.filter(id => id !== item.id)
    }));
  }

  protected onDeleteTechnology(item: SelectItemModel): void {
    this.formData.update(data => ({
      ...data,
      technology_ids: data.technology_ids.filter(id => id !== item.id)
    }));
  }

  protected onDeleteRelated(item: SelectItemModel): void {
    this.formData.update(data => ({
      ...data,
      related_ids: data.related_ids.filter(id => id !== item.id)
    }));
  }

  protected updateName(value: string): void {
    this.formData.update(d => ({ ...d, name: value }));
    this.errorMessage.set(null);
  }

  protected updateDescription(value: string): void {
    this.formData.update(d => ({ ...d, description: value }));
    this.errorMessage.set(null);
  }

  protected updateRepoUrl(value: string): void {
    this.formData.update(d => ({ ...d, repo_url: value }));
    this.errorMessage.set(null);
  }

  protected updateAppUrl(value: string): void {
    this.formData.update(d => ({ ...d, app_url: value }));
    this.errorMessage.set(null);
  }

  protected updateYear(value: string): void {
    const parsed = Number(value);
    this.formData.update(d => ({
      ...d,
      year: value.trim() === '' || Number.isNaN(parsed) ? null : parsed
    }));
    this.errorMessage.set(null);
  }

  protected updateRole(value: string): void {
    this.formData.update(d => ({ ...d, role: value.trim() ? value : null }));
    this.errorMessage.set(null);
  }

  protected updateDuration(value: string): void {
    this.formData.update(d => ({ ...d, duration: value.trim() ? value : null }));
    this.errorMessage.set(null);
  }

  protected updateStatus(value: string): void {
    const parsed = Number(value);
    this.formData.update(d => ({ ...d, project_status_id: parsed > 0 ? parsed : null }));
  }

  protected updateIsEnable(checked: boolean): void {
    this.formData.update(d => ({ ...d, is_enabled: checked }));
  }

  protected updateSort(value: string): void {
    const parsed = Number(value);
    this.formData.update(d => ({ ...d, sort: Number.isNaN(parsed) ? 0 : parsed }));
    this.errorMessage.set(null);
  }

  protected updateLanguage(item: SelectItemModel): void {
    this.clearSelectTrigger.update(e => e + 1);

    this.formData.update(data => {
      const exists = data.language_ids.some(id => id === item.id)
      if (exists) return data;

      return {
        ...data,
        language_ids: [...data.language_ids, item.id]
      }
    });
  }

  protected updateTechnology(item: SelectItemModel): void {
    this.clearSelectTrigger.update(e => e + 1);

    this.formData.update(data => {
      const exists = data.technology_ids.some(id => id === item.id)
      if (exists) return data;

      return {
        ...data,
        technology_ids: [...data.technology_ids, item.id]
      }
    });
  }

  protected updateRelated(item: SelectItemModel): void {
    this.clearSelectTrigger.update(e => e + 1);

    this.formData.update(data => {
      const exists = data.related_ids.some(id => id === item.id)
      if (exists) return data;

      return {
        ...data,
        related_ids: [...data.related_ids, item.id]
      }
    });
  }

  protected onSelectedFile(file: File | null): void {
    this.selectedFile.set(file);
  }

  protected submit(event?: SubmitEvent): void {
    // Sin FormsModule, (ngSubmit) no se dispara: se usa el submit nativo y se
    // evita la recarga (p. ej. al presionar Enter en un input).
    event?.preventDefault();

    const name = this.formData().name.trim();
    if (!name || name.length > 100) {
      this.errorMessage.set('El nombre debe tener entre 1 y 100 caracteres');
      return;
    }

    const year = this.formData().year;
    if (year !== null && (year < 1900 || year > 2100)) {
      this.errorMessage.set('El año debe estar entre 1900 y 2100');
      return;
    }

    this.submitted.emit({
      data: {
        ...this.formData(),
        name,
        description: this.formData().description?.trim() || null,
        role: this.formData().role?.trim() || null,
        duration: this.formData().duration?.trim() || null,
      },
      file: this.selectedFile()
    });
    this.errorMessage.set(null);
  }
}
