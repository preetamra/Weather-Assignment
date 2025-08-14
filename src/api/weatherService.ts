import axios from 'axios';

const OPENWEATHERMAP_API_KEY = process.env.EXPO_PUBLIC_OPENWEATHERMAP_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export const getWeatherData = async (lat: number, lon: number, units: 'metric' | 'imperial') => {
  try {
    const response = await axios.get(`${BASE_URL}/weather`, {
      params: { lat, lon, appid: OPENWEATHERMAP_API_KEY, units },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching weather data:", error);
    throw error;
  }
};

export const getWeatherForecast = async (lat: number, lon: number, units: 'metric' | 'imperial') => {
  try {
    const response = await axios.get(`${BASE_URL}/forecast`, {
      params: { lat, lon, appid: OPENWEATHERMAP_API_KEY, units },
    });
    // Return a 5-day forecast by filtering for one entry per day
    return response.data.list.filter((_: any, index: number) => index % 8 === 0);
  } catch (error) {
    console.error("Error fetching weather forecast:", error);
    throw error;
  }
};