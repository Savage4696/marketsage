'use server';

type NewsApiArticle = {
  source: {
    id: string | null;
    name: string;
  };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
};

type NewsApiResponse = {
  status: string;
  totalResults: number;
  articles: NewsApiArticle[];
  message?: string;
};

export async function fetchNewsFromAPI({
  categories,
}: {
  categories: string[];
}): Promise<NewsApiArticle[]> {
  const apiKey = process.env.NEWS_API_KEY;

  if (!apiKey || apiKey === '') {
    console.warn('NewsAPI key is not configured. Please add NEWS_API_KEY to your .env file.');
    return [];
  }

  const query = categories.join(' OR ');
  const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&apiKey=${apiKey}&pageSize=5&sortBy=publishedAt&language=en`;

  try {
    const response = await fetch(url);
    const data: NewsApiResponse = await response.json();

    if (!response.ok) {
      console.error(`NewsAPI request failed with status: ${response.status}`, data.message);
      return [];
    }

    if (data.status !== 'ok') {
        console.error('NewsAPI response status is not ok:', data);
        return [];
    }
    return data.articles;
  } catch (error) {
    console.error('Error fetching news from NewsAPI:', error);
    return [];
  }
}
