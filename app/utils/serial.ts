// Micro-text serials, original to this site. Shape: 00.26120-SSPTT
//   26120 = December 2026 (2612) plus a 0
//   SS    = section: 01 home, 02 about, 03 projects
//   P     = project number, 0 when the page is not a project
//   TT    = tag number, counting the serials on one page (01, 02, ...)
// Example: serial(3, 1) = "00.26120-03101" (projects, project 1, first tag).
export function serial(section: number, project = 0, tag = 1): string {
  const two = (n: number) => String(n).padStart(2, '0')
  return `00.26120-${two(section)}${project}${two(tag)}`
}
