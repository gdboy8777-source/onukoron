// The project has no @types/react-dom; the outline test only needs this one function.
declare module "react-dom/server" {
  export function renderToStaticMarkup(element: unknown): string;
}
