export interface CityCoord {
  city: string;
  country: string;
  lat: number;
  lng: number;
}

export const CITY_COORDINATES: CityCoord[] = [
  // Europe
  { city: 'London', country: 'United Kingdom', lat: 51.51, lng: -0.13 },
  { city: 'Paris', country: 'France', lat: 48.86, lng: 2.35 },
  { city: 'Berlin', country: 'Germany', lat: 52.52, lng: 13.41 },
  { city: 'Frankfurt', country: 'Germany', lat: 50.11, lng: 8.68 },
  { city: 'Munich', country: 'Germany', lat: 48.14, lng: 11.58 },
  { city: 'Hamburg', country: 'Germany', lat: 53.55, lng: 9.99 },
  { city: 'Zurich', country: 'Switzerland', lat: 47.38, lng: 8.54 },
  { city: 'Geneva', country: 'Switzerland', lat: 46.20, lng: 6.14 },
  { city: 'Bern', country: 'Switzerland', lat: 46.95, lng: 7.45 },
  { city: 'Vienna', country: 'Austria', lat: 48.21, lng: 16.37 },
  { city: 'Amsterdam', country: 'Netherlands', lat: 52.37, lng: 4.90 },
  { city: 'Brussels', country: 'Belgium', lat: 50.85, lng: 4.35 },
  { city: 'Madrid', country: 'Spain', lat: 40.42, lng: -3.70 },
  { city: 'Barcelona', country: 'Spain', lat: 41.39, lng: 2.17 },
  { city: 'Rome', country: 'Italy', lat: 41.90, lng: 12.50 },
  { city: 'Milan', country: 'Italy', lat: 45.46, lng: 9.19 },
  { city: 'Lisbon', country: 'Portugal', lat: 38.72, lng: -9.14 },
  { city: 'Stockholm', country: 'Sweden', lat: 59.33, lng: 18.07 },
  { city: 'Copenhagen', country: 'Denmark', lat: 55.68, lng: 12.57 },
  { city: 'Oslo', country: 'Norway', lat: 59.91, lng: 10.75 },
  { city: 'Helsinki', country: 'Finland', lat: 60.17, lng: 24.94 },
  { city: 'Dublin', country: 'Ireland', lat: 53.35, lng: -6.26 },
  { city: 'Edinburgh', country: 'United Kingdom', lat: 55.95, lng: -3.19 },
  { city: 'Manchester', country: 'United Kingdom', lat: 53.48, lng: -2.24 },
  { city: 'Warsaw', country: 'Poland', lat: 52.23, lng: 21.01 },
  { city: 'Prague', country: 'Czech Republic', lat: 50.08, lng: 14.44 },
  { city: 'Budapest', country: 'Hungary', lat: 47.50, lng: 19.04 },
  { city: 'Athens', country: 'Greece', lat: 37.98, lng: 23.73 },
  { city: 'Istanbul', country: 'Turkey', lat: 41.01, lng: 28.98 },
  { city: 'Bucharest', country: 'Romania', lat: 44.43, lng: 26.10 },

  // Middle East
  { city: 'Dubai', country: 'United Arab Emirates', lat: 25.20, lng: 55.27 },
  { city: 'Abu Dhabi', country: 'United Arab Emirates', lat: 24.45, lng: 54.65 },
  { city: 'Riyadh', country: 'Saudi Arabia', lat: 24.71, lng: 46.68 },
  { city: 'Jeddah', country: 'Saudi Arabia', lat: 21.49, lng: 39.19 },
  { city: 'Doha', country: 'Qatar', lat: 25.29, lng: 51.53 },
  { city: 'Kuwait City', country: 'Kuwait', lat: 29.38, lng: 47.99 },
  { city: 'Muscat', country: 'Oman', lat: 23.59, lng: 58.38 },
  { city: 'Manama', country: 'Bahrain', lat: 26.23, lng: 50.59 },
  { city: 'Tel Aviv', country: 'Israel', lat: 32.08, lng: 34.78 },
  { city: 'Beirut', country: 'Lebanon', lat: 33.89, lng: 35.50 },
  { city: 'Amman', country: 'Jordan', lat: 31.95, lng: 35.93 },

  // North America
  { city: 'New York', country: 'United States', lat: 40.71, lng: -74.01 },
  { city: 'Los Angeles', country: 'United States', lat: 34.05, lng: -118.24 },
  { city: 'Chicago', country: 'United States', lat: 41.88, lng: -87.63 },
  { city: 'Houston', country: 'United States', lat: 29.76, lng: -95.37 },
  { city: 'San Francisco', country: 'United States', lat: 37.77, lng: -122.42 },
  { city: 'Boston', country: 'United States', lat: 42.36, lng: -71.06 },
  { city: 'Miami', country: 'United States', lat: 25.76, lng: -80.19 },
  { city: 'Dallas', country: 'United States', lat: 32.78, lng: -96.80 },
  { city: 'Seattle', country: 'United States', lat: 47.61, lng: -122.33 },
  { city: 'Denver', country: 'United States', lat: 39.74, lng: -104.99 },
  { city: 'Atlanta', country: 'United States', lat: 33.75, lng: -84.39 },
  { city: 'Philadelphia', country: 'United States', lat: 39.95, lng: -75.17 },
  { city: 'Toronto', country: 'Canada', lat: 43.65, lng: -79.38 },
  { city: 'Vancouver', country: 'Canada', lat: 49.28, lng: -123.12 },
  { city: 'Montreal', country: 'Canada', lat: 45.50, lng: -73.57 },
  { city: 'Calgary', country: 'Canada', lat: 51.05, lng: -114.07 },
  { city: 'Mexico City', country: 'Mexico', lat: 19.43, lng: -99.13 },

  // South America
  { city: 'São Paulo', country: 'Brazil', lat: -23.55, lng: -46.63 },
  { city: 'Rio de Janeiro', country: 'Brazil', lat: -22.91, lng: -43.17 },
  { city: 'Buenos Aires', country: 'Argentina', lat: -34.60, lng: -58.38 },
  { city: 'Santiago', country: 'Chile', lat: -33.45, lng: -70.67 },
  { city: 'Lima', country: 'Peru', lat: -12.05, lng: -77.04 },
  { city: 'Bogotá', country: 'Colombia', lat: 4.71, lng: -74.07 },

  // Asia Pacific
  { city: 'Tokyo', country: 'Japan', lat: 35.68, lng: 139.69 },
  { city: 'Osaka', country: 'Japan', lat: 34.69, lng: 135.50 },
  { city: 'Seoul', country: 'South Korea', lat: 37.57, lng: 126.98 },
  { city: 'Beijing', country: 'China', lat: 39.90, lng: 116.40 },
  { city: 'Shanghai', country: 'China', lat: 31.23, lng: 121.47 },
  { city: 'Hong Kong', country: 'China', lat: 22.32, lng: 114.17 },
  { city: 'Taipei', country: 'Taiwan', lat: 25.03, lng: 121.57 },
  { city: 'Singapore', country: 'Singapore', lat: 1.35, lng: 103.82 },
  { city: 'Bangkok', country: 'Thailand', lat: 13.76, lng: 100.50 },
  { city: 'Kuala Lumpur', country: 'Malaysia', lat: 3.14, lng: 101.69 },
  { city: 'Jakarta', country: 'Indonesia', lat: -6.21, lng: 106.85 },
  { city: 'Manila', country: 'Philippines', lat: 14.60, lng: 120.98 },
  { city: 'Mumbai', country: 'India', lat: 19.08, lng: 72.88 },
  { city: 'New Delhi', country: 'India', lat: 28.61, lng: 77.21 },
  { city: 'Bangalore', country: 'India', lat: 12.97, lng: 77.59 },
  { city: 'Sydney', country: 'Australia', lat: -33.87, lng: 151.21 },
  { city: 'Melbourne', country: 'Australia', lat: -37.81, lng: 144.96 },
  { city: 'Brisbane', country: 'Australia', lat: -27.47, lng: 153.03 },
  { city: 'Auckland', country: 'New Zealand', lat: -36.85, lng: 174.76 },

  // Africa
  { city: 'Cairo', country: 'Egypt', lat: 30.04, lng: 31.24 },
  { city: 'Johannesburg', country: 'South Africa', lat: -26.20, lng: 28.05 },
  { city: 'Cape Town', country: 'South Africa', lat: -33.93, lng: 18.42 },
  { city: 'Lagos', country: 'Nigeria', lat: 6.52, lng: 3.38 },
  { city: 'Nairobi', country: 'Kenya', lat: -1.29, lng: 36.82 },
  { city: 'Casablanca', country: 'Morocco', lat: 33.57, lng: -7.59 },
  { city: 'Tunis', country: 'Tunisia', lat: 36.81, lng: 10.18 },
  { city: 'Accra', country: 'Ghana', lat: 5.56, lng: -0.19 },
  { city: 'Addis Ababa', country: 'Ethiopia', lat: 9.01, lng: 38.75 },
];

/** Find cities matching a query string */
export function searchCities(query: string, limit = 6): CityCoord[] {
  const q = query.toLowerCase().trim();
  if (q.length < 2) return [];
  return CITY_COORDINATES
    .filter(c => c.city.toLowerCase().includes(q) || c.country.toLowerCase().includes(q))
    .slice(0, limit);
}
