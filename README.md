# 🌤️ Weather Dashboard

A comprehensive weather dashboard built with ReactJS that integrates with Open-Meteo API to provide real-time and historical weather insights. The application automatically detects the user's location via browser GPS and displays localized weather data with interactive charts.

## 📋 Table of Contents

- [Features](#features)
- [Demo](#demo)
- [Technologies Used](#technologies-used)
- [Installation](#installation)
- [Project Structure](#project-structure)
- [API Integration](#api-integration)
- [Features in Detail](#features-in-detail)
- [Performance](#performance)
- [Mobile Responsiveness](#mobile-responsiveness)
- [Browser Support](#browser-support)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## ✨ Features

### Page 1: Current Weather & Hourly Forecast
- **Automatic GPS Location Detection** - Fetches user's location on page load
- **Current Weather Parameters**:
  - Temperature (Min, Max, Current) with °C/°F toggle
  - Precipitation
  - Sunrise & Sunset times
  - Maximum Wind Speed
  - Relative Humidity
  - UV Index
  - Precipitation Probability Max
  - Air Quality Metrics (PM10, PM2.5, CO, CO₂, NO₂, SO₂)

- **Hourly Data Visualizations** (Interactive Charts):
  - Temperature (with unit toggle)
  - Relative Humidity
  - Precipitation
  - Visibility
  - Wind Speed (10m)
  - PM10 & PM2.5 (Combined)

### Page 2: Historical Data (2-Year Range)
- **Date Range Selection** (Maximum 2 years)
- **Historical Charts** with zoom and pan functionality:
  - Temperature (Mean, Max, Min)
  - Sunrise & Sunset (IST format)
  - Precipitation
  - Wind Speed & Dominant Wind Direction
  - PM10 & PM2.5 Trends

### Interactive Chart Features
-  Horizontal scrolling for dense datasets
-  Zoom in/out functionality
-  Pan across timeline
-  Responsive design for mobile devices
-  Individual charts for each parameter

## 🚀 Demo

[Live Demo](#) *(Add your deployed link here)*

## 🛠️ Technologies Used

- **Frontend Framework**: ReactJS 18
- **HTTP Client**: Axios
- **Charts**: Chart.js with chartjs-plugin-zoom
- **Date Handling**: date-fns
- **Styling**: Custom CSS with responsive design
- **API**: Open-Meteo API (No API key required)
- **Geocoding**: OpenStreetMap Nominatim

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Step-by-Step Setup

1. **Clone the repository**
```bash
git clone https://github.com/Ankit9134/wheaterdashboard
cd weather-dashboard
