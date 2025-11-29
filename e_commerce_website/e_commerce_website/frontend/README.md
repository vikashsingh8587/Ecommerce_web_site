# E-Commerce Frontend

Modern, futuristic React frontend for the e-commerce website with review system and recommendation features.

## Features

- ✅ Product detail page with image gallery
- ✅ Review system with form and display
- ✅ Recommendation system (same category products)
- ✅ Modern, futuristic CSS design
- ✅ Responsive layout
- ✅ Smooth animations and transitions
- ✅ Production-ready code

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. The app will run on `http://localhost:3000`

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── ProductDetail/
│   │   │   ├── ProductDetail.jsx
│   │   │   └── ProductDetail.css
│   │   ├── ReviewSection/
│   │   │   ├── ReviewSection.jsx
│   │   │   └── ReviewSection.css
│   │   └── RecommendationSection/
│   │       ├── RecommendationSection.jsx
│   │       └── RecommendationSection.css
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── index.jsx
│   └── index.css
├── public/
│   └── index.html
└── package.json
```

## API Integration

The frontend connects to the backend API at `http://localhost:8080/api`. All API calls are centralized in `src/services/api.js`.

### Key Endpoints Used:

- `GET /api/products/{id}` - Get product details
- `GET /api/reviews/product/{productId}` - Get reviews for a product
- `POST /api/reviews/product/{productId}` - Add a review
- `GET /api/recommendations/product/{productId}?limit=8` - Get recommendations

## Usage

Navigate to `/products/:id` to view a product detail page with:
- Product information and images
- Review form and existing reviews
- Recommended products from the same category

## Design Philosophy

- **Futuristic**: Modern gradients, smooth animations
- **Plain Colors**: Clean, realistic color palette
- **Aesthetic**: Beautiful, professional design
- **Animated Transitions**: Smooth hover effects and transitions
- **Responsive**: Works on all device sizes

## Development

The app uses React Router for navigation. Make sure the backend is running on port 8080 before starting the frontend.



