import { LanguageModel } from "@features/language/models/language-model";
import { TechnologyModel } from "@features/technology/models/technology-model";

/** Catálogo de estados del proyecto (ciclo de vida). */
export interface ProjectStatusModel {
  id_project_status: number;
  name: string;
  description: string | null;
}

/** ProjectRequest del backend: ids para asociar lenguajes, tecnologías y relacionados. */
export interface SaveProjectModel {
  name: string;
  description: string | null;
  repo_url: string | null;
  app_url: string | null;
  year: number | null;
  role: string | null;
  duration: string | null;
  project_status_id: number | null;
  is_enabled: boolean;
  sort: number;
  language_ids: number[];
  technology_ids: number[];
  related_ids: number[];
}

/** ProjectResponse del backend: relaciones ya resueltas, sin ids. */
export interface ProjectModel {
  id_project: number;
  name: string;
  description: string | null;
  img_url: string | null;
  repo_url: string | null;
  app_url: string | null;
  year: number | null;
  role: string | null;
  duration: string | null;
  project_status: ProjectStatusModel | null;
  is_enabled: boolean;
  sort: number;
  created_at: string;
  updated_at: string;
  languages: LanguageModel[];
  technologies: TechnologyModel[];
}

/** DTO liviano de un proyecto relacionado. */
export interface RelatedProjectModel {
  id_project: number;
  name: string;
  img_url: string | null;
}

/** ProjectDetailResponse: el proyecto más sus relacionados. */
export interface ProjectDetailModel extends ProjectModel {
  related: RelatedProjectModel[];
}
