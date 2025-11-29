# E-Commerce Frontend

React frontend application for the E-Commerce website.

## Features

- 🏠 Homepage with hero carousel
- 📦 Product listing with filters
- 🛍️ Product detail pages
- 🎨 Modern, light-colored UI
- 🔍 Advanced filtering by names (category, subcategory, brand)
- 📱 Responsive design

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

The app will run on http://localhost:3000

## Backend Configuration

Make sure your Spring Boot backend is running on http://localhost:8080

The API base URL is configured in `src/services/api.js`

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── Navbar/         # Navigation bar
│   ├── HeroCarousel/   # Hero image carousel
│   ├── SubcategoryGrid/# Subcategory grid display
│   ├── PopularCategories/# Popular categories carousel
│   ├── ProductFilter/  # Product filtering sidebar
│   └── ProductCard/    # Product card component
├── pages/              # Page components
│   ├── HomePage/       # Home page
│   ├── ProductsPage/  # Products listing page
│   └── ProductDetailPage/ # Product detail page
├── store/              # Redux store
│   ├── slices/         # Redux slices
│   └── store.js        # Store configuration
└── services/           # API services
    └── api.js          # API client
```

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests

## Dependencies

- React 18
- React Router DOM 6
- Redux Toolkit
- Axios
- Swiper (for carousels)


