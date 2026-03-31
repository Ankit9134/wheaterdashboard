
export const toCelsius = (fahrenheit) => (fahrenheit - 32) * 5/9;
export const toFahrenheit = (celsius) => (celsius * 9/5) + 32;

export const formatTemperature = (celsius, unit = 'C') => {
  if (unit === 'F') {
    return `${Math.round(toFahrenheit(celsius))}°F`;
  }
  return `${Math.round(celsius)}°C`;
};

// Time formatting
export const formatTime = (isoString, isIST = false) => {
  if (!isoString) return '--';
  const date = new Date(isoString);
  if (isIST) {
    return date.toLocaleString('en-IN', { 
      timeZone: 'Asia/Kolkata', 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  }
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const formatDate = (isoString) => {
  if (!isoString) return '--';
  return new Date(isoString).toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: 'numeric'
  });
};

// Debounce function for performance
export const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

// Validate date range (max 2 years)
export const isValidDateRange = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffYears = (end - start) / (1000 * 60 * 60 * 24 * 365);
  return diffYears <= 2;
};

export const getMaxHistoricalDate = () => {
  const date = new Date();
  date.setFullYear(date.getFullYear() - 2);
  return date.toISOString().split('T')[0];
};