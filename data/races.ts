export interface Race {
  id: string;
  name: string;
  date: string;
  location: string;
  url: string;
}

export const races: Race[] = [
  {
    id: '1',
    name: 'Toronot Marathon',
    date: 'May 2, 2027',
    location: 'Toronto',
    url: 'https://www.torontomarathon.com/',
  },

];
