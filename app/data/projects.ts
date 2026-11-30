// One entry per project. Text here is the public wording; keep it factual and free of invented numbers.
export interface Project {
  code: string
  title: string
  summary: string
}

export const projects: Project[] = [
  { code: '01', title: 'site-health-checker', summary: 'Python tool that audits links, headers, and accessibility' },
  { code: '02', title: 'server-room internship', summary: 'Monitoring, inspections, incident records' },
  { code: '03', title: 'iot pentester capstone', summary: 'Team prototype, controlled test setup' },
]
