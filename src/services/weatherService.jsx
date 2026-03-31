
import axios from 'axios';

const API_BASE = 'https://api.open-meteo.com/v1';
const AIR_QUALITY_API = 'https://air-quality-api.open-meteo.com/v1';
const ARCHIVE_API = 'https://archive-api.open-meteo.com/v1';
const weatherAPI = axios.create({
  baseURL: API_BASE,
  // timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

const airQualityAPI = axios.create({
  baseURL: AIR_QUALITY_API,
  // timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

const archiveAPI = axios.create({
  baseURL: ARCHIVE_API,
  // timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  }
});

export const fetchCurrentWeather = async (latitude, longitude) => {
  try {
    const response = await weatherAPI.get('/forecast', {
      params: {
        latitude,
        longitude,
        current: 'temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,wind_direction_10m,uv_index',
        daily: 'temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,wind_speed_10m_max',
        timezone: 'auto'
      }
    });
    
    console.log('Current weather response:', response.status);
    return response.data;
  } catch (error) {
    console.error('Error fetching current weather:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      throw new Error(`Failed to fetch weather data: ${error.response.status}`);
    }
    throw new Error('Failed to fetch weather data');
  }
};

export const fetchAirQuality = async (latitude, longitude) => {
  try {
    const response = await airQualityAPI.get('/air-quality', {
      params: {
        latitude,
        longitude,
        current: 'pm10,pm2_5,carbon_monoxide,carbon_dioxide,nitrogen_dioxide,sulphur_dioxide,european_aqi,us_aqi',
        timezone: 'auto'
      }
    });
    
    console.log('Air quality response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching air quality:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      throw new Error(`Failed to fetch air quality data: ${error.response.status}`);
    }
    throw new Error('Failed to fetch air quality data');
  }
};

export const fetchHourlyAirQuality = async (latitude, longitude, date) => {
  try {
    const response = await airQualityAPI.get('/air-quality', {
      params: {
        latitude,
        longitude,
        hourly: 'pm10,pm2_5',
        start_date: date,
        end_date: date,
        timezone: 'auto'
      }
    });
     console.log('Hourly data response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching hourly air quality:', error.message);
    return null;
  }
};

export const fetchHourlyData = async (latitude, longitude, date) => {
  try {
    const response = await weatherAPI.get('/forecast', {
      params: {
        latitude,
        longitude,
        hourly: 'temperature_2m,relative_humidity_2m,precipitation,visibility,wind_speed_10m,pm10,pm2_5',
        start_date: date,
        end_date: date,
        timezone: 'auto'
      }
    });
    
    console.log('Hourly data response:', response.status);
    return response.data;
  } catch (error) {
    console.error('Error fetching hourly data:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      throw new Error(`Failed to fetch hourly data: ${error.response.status}`);
    }
    throw new Error('Failed to fetch hourly data');
  }
};
export const fetchHistoricalData = async (latitude, longitude, startDate, endDate) => {
  try {
    const url = `${ARCHIVE_API}/archive`;
    const params = {
      latitude,
      longitude,
      start_date: startDate,
      end_date: endDate,
      daily: 'temperature_2m_max,temperature_2m_min,temperature_2m_mean,sunrise,sunset,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant',
      timezone: 'auto'
    };
    
    console.log('Fetching historical data from:', url);
    console.log('Params:', params);
    
    const response = await archiveAPI.get('/archive', { params });
    
    console.log('Historical data response:', response.status);
    return response.data;
  } catch (error) {
    console.error('Error fetching historical data:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
      throw new Error(`Failed to fetch historical data: ${error.response.status} - ${error.response.data?.reason || 'Unknown error'}`);
    }
    throw new Error('Failed to fetch historical data');
  }
};
export const fetchHistoricalAirQuality = async (latitude, longitude, startDate, endDate) => {
  try {
    const response = await airQualityAPI.get('/air-quality', {
      params: {
        latitude,
        longitude,
        hourly: 'pm10,pm2_5',
        start_date: startDate,
        end_date: endDate,
        timezone: 'auto'
      }
    });
    
    console.log('Historical air quality response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching historical air quality:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      return null;
    }
    return null;
  }
};
export const searchLocation = async (query) => {
  try {
    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: { format: 'json', q: query, limit: 5 },
      // timeout: 5000,
    });
    return response.data.map(item => ({
      name: item.display_name,
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
    }));
  } catch (error) {
    console.error('Error searching location:', error.message);
    return [];
  }
};

export const getLocationName = async (latitude, longitude) => {
  try {
    const response = await axios.get('https://nominatim.openstreetmap.org/reverse', {
      params: {
        format: 'json',
        lat: latitude,
        lon: longitude,
        zoom: 10
      },
      // timeout: 5000,
    //   headers: {
    //     'User-Agent': 'WeatherDashboard/1.0'
    //   }
    });
    
    const data = response.data;
    return data.address?.city || data.address?.town || data.address?.village || `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
  } catch (error) {
    console.error('Error fetching location name:', error.message);
    return `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
  }
};

export const getCurrentPosition = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported'));
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      // timeout: 10000,
      enableHighAccuracy: true
    });
  });
};

export const fetchAllWeatherData = async (latitude, longitude, selectedDate) => {
  try {
    const startTime = performance.now();
    
    const [currentWeather, airQuality, hourlyData] = await axios.all([
      fetchCurrentWeather(latitude, longitude),
      fetchAirQuality(latitude, longitude),
      fetchHourlyData(latitude, longitude, selectedDate)
    ]);
    
    const endTime = performance.now();
    console.log(`All data loaded in ${(endTime - startTime).toFixed(2)}ms`);
    
    return {
      currentWeather,
      airQuality,
      hourlyData
    };
  } catch (error) {
    console.error('Error fetching all weather data:', error);
    throw error;
  }
};
export const fetchAllHistoricalData = async (latitude, longitude, startDate, endDate) => {
  try {
    const startTime = performance.now();
    
    const [historicalData, historicalAirQuality] = await axios.all([
      fetchHistoricalData(latitude, longitude, startDate, endDate),
      fetchHistoricalAirQuality(latitude, longitude, startDate, endDate)
    ]);
    
    const endTime = performance.now();
    console.log(`Historical data loaded in ${(endTime - startTime).toFixed(2)}ms`);
    
    return {
      historicalData,
      historicalAirQuality
    };
  } catch (error) {
    console.error('Error fetching historical data:', error);
    throw error;
  }
};

export const cancelRequests = () => {
  const source = axios.CancelToken.source();
  return source;
};