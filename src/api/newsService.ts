import axios from 'axios';

const NEWS_API_KEY = process.env.EXPO_PUBLIC_NEWS_API_KEY;
const NEWS_API_URL = 'https://newsapi.org/v2/everything';

const getKeywordForWeather = (temperature: number, unit: 'metric' | 'imperial'): string => {
  // Normalize temperature to Celsius for consistent logic
  const celsiusTemp = unit === 'imperial' ? (temperature - 32) * 5 / 9 : temperature;

  if (celsiusTemp < 10) { // Cold
    return 'depressing OR sad OR gloomy OR crisis';
  }
  if (celsiusTemp > 25) { // Hot
    return 'fear OR danger OR warning OR alert';
  }
  // Cool
  return 'winning OR happiness OR success OR joy';
};

export const getNews = async (temperature: number, unit: 'metric' | 'imperial', category: string) => {
  const keywords = getKeywordForWeather(temperature, unit);
  
  try {
    const response = await axios.get(NEWS_API_URL, {
      params: {
        q: keywords,
        // The 'category' parameter in NewsAPI's 'everything' endpoint is not supported.
        // We filter by keywords and can specify sources or domains if needed.
        // For simplicity, we stick to keywords.
        apiKey: NEWS_API_KEY,
        language: 'en',
        sortBy: 'popularity',
      },
    });
    return response.data.articles;
  } catch (error) {
    console.error("Error fetching news:", error);
    if (axios.isAxiosError(error) && error.response?.data?.code === 'parameterInvalid') {
        console.error("NewsAPI Error: The 'category' parameter is not supported with the 'everything' endpoint. The query is being made with keywords only.");
        // Optional: retry without category if that was the issue, though it isn't used here.
    }
    throw error;
  }
};