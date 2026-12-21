export interface Project {
  id: string;
  title: string;
  description: string;
  liveLink?: string;
  githubLink?: string;
}

export const projects: Project[] = [
  {
    id: '1',
    title: 'Training Dashboard',
    description: 'A real-time training dashboard connected to Strava API. Tracks cycling, running, and swimming volume with period filtering and monthly breakdowns.',
    liveLink: '/dashboard',
    githubLink: 'https://github.com/alihamyamer/portfolio',
  },
];
