import { LanguageModel } from "@features/language/models/language-model";
import { TechnologyModel } from "@features/technology/models/technology-model";

/** ProjectRequest del backend: ids para asociar lenguajes y tecnologías. */
export interface SaveProjectModel {
  name: string;
  description: string | null;
  repo_url: string | null;
  app_url: string | null;
  is_enabled: boolean;
  sort: number;
  language_ids: number[];
  technology_ids: number[];
}

/** ProjectResponse del backend: relaciones ya resueltas, sin ids. */
export interface ProjectModel {
  id_project: number;
  name: string;
  description: string | null;
  img_url: string | null;
  repo_url: string | null;
  app_url: string | null;
  is_enabled: boolean;
  sort: number;
  created_at: string;
  updated_at: string;
  languages: LanguageModel[];
  technologies: TechnologyModel[];
}
