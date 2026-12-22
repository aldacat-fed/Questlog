const EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function coverFileName(title: string): string {
  return `${slugify(title)}.jpg`;
}

export function localCoverPaths(title: string): string[] {
  const slug = slugify(title);
  // om slug är tom, returnera en tom lista
  if (!slug) {
    return [];
  }
  return EXTENSIONS.map((ext) => `/covers/${slug}.${ext}`);
}