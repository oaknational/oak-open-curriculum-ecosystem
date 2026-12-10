/** One file of the projected suite, relative to the plugin root. */
export interface ProjectedFile {
  readonly path: string;
  readonly content: string;
  readonly executable: boolean;
}
