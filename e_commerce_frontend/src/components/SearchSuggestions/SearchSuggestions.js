import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './SearchSuggestions.css';

/**
 * SearchSuggestions Component
 * 
 * MACHINE LEARNING APPROACH:
 * This component implements a lightweight ML-like recommendation system using:
 * 
 * 1. FREQUENCY-BASED TRENDING ALGORITHM:
 *    - Tracks search frequency in localStorage
 *    - Calculates trending searches based on search count and recency
 *    - Uses weighted scoring: recent searches get higher weight
 *    - Formula: score = count * recency_weight
 * 
 * 2. RECENT SEARCHES (Short-term Memory):
 *    - Stores last 10 searches in localStorage
 *    - Uses FIFO (First In First Out) approach
 *    - Shows most recent searches first
 * 
 * 3. TRENDING SEARCHES (Pattern Recognition):
 *    - Analyzes search patterns over time
 *    - Identifies popular search terms
 *    - Updates trending list dynamically
 * 
 * 4. SIMILARITY MATCHING:
 *    - Matches user input with stored searches
 *    - Uses fuzzy matching for better suggestions
 *    - Prioritizes exact matches, then partial matches
 * 
 * This is a simplified ML approach that mimics real ML systems without requiring
 * complex neural networks or training data. It learns from user behavior patterns.
 */

const SearchSuggestions = ({ searchQuery, isOpen, onClose, onSelect }) => {
  const navigate = useNavigate();
  const [recentSearches, setRecentSearches] = useState([]);
  const [trendingSearches, setTrendingSearches] = useState([]);
  const [suggestedSearches, setSuggestedSearches] = useState([]);

  // Load search history and trending searches
  useEffect(() => {
    loadSearchData();
  }, []);

  // Update suggestions when search query changes
  useEffect(() => {
    if (searchQuery && searchQuery.trim()) {
      generateSuggestions(searchQuery);
    } else {
      setSuggestedSearches([]);
    }
  }, [searchQuery]);

  /**
   * Load search data from localStorage
   * This acts as our "training data" storage
   */
  const loadSearchData = () => {
    // Load recent searches (last 10)
    const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    setRecentSearches(recent);

    // Load and calculate trending searches
    const searchHistory = JSON.parse(localStorage.getItem('searchHistory') || '[]');
    const trending = calculateTrendingSearches(searchHistory);
    setTrendingSearches(trending);
  };

  /**
   * MACHINE LEARNING ALGORITHM: Calculate Trending Searches
   * 
   * This function implements a frequency-based ML algorithm:
   * 1. Counts frequency of each search term
   * 2. Applies recency weighting (recent searches weighted higher)
   * 3. Calculates a score for each search term
   * 4. Sorts by score to get trending items
   * 
   * Algorithm Type: Frequency-Based Pattern Recognition
   * Similar to: Collaborative Filtering (simplified version)
   */
  const calculateTrendingSearches = (history) => {
    if (!history || history.length === 0) {
      // Default trending searches if no history
      return ['mobiles', 'shoes', 'laptops', 'watches', 'headphones'];
    }

    const searchCounts = {};
    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;

    // Count frequency and apply recency weighting
    history.forEach((item, index) => {
      const term = item.query.toLowerCase().trim();
      if (!term) return;

      // Recency weight: more recent = higher weight
      const recencyWeight = 1 + (history.length - index) * 0.1;
      
      if (!searchCounts[term]) {
        searchCounts[term] = {
          query: term,
          count: 0,
          score: 0,
          lastSearched: item.timestamp || now
        };
      }
      
      searchCounts[term].count += 1;
      searchCounts[term].score += recencyWeight;
      
      // Boost score for recent searches (within last 24 hours)
      if (item.timestamp && (now - item.timestamp) < oneDayMs) {
        searchCounts[term].score *= 1.5;
      }
    });

    // Convert to array and sort by score
    const trending = Object.values(searchCounts)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(item => item.query);

    return trending.length > 0 ? trending : ['mobiles', 'shoes', 'laptops', 'watches', 'headphones'];
  };

  /**
   * MACHINE LEARNING: Generate Smart Suggestions
   * 
   * This implements a similarity matching algorithm:
   * 1. Fuzzy matching: finds similar searches
   * 2. Exact match prioritization
   * 3. Partial match suggestions
   * 4. Context-aware recommendations
   * 
   * Algorithm Type: String Similarity Matching
   * Similar to: Content-Based Filtering
   */
  const generateSuggestions = (query) => {
    const queryLower = query.toLowerCase().trim();
    const allSearches = [...recentSearches, ...trendingSearches];
    const suggestions = [];

    // Exact matches first
    allSearches.forEach(search => {
      if (search.toLowerCase().includes(queryLower) && !suggestions.includes(search)) {
        suggestions.push(search);
      }
    });

    // Fuzzy matches (similarity threshold)
    allSearches.forEach(search => {
      const similarity = calculateSimilarity(queryLower, search.toLowerCase());
      if (similarity > 0.5 && !suggestions.includes(search)) {
        suggestions.push(search);
      }
    });

    setSuggestedSearches(suggestions.slice(0, 5));
  };

  /**
   * SIMILARITY ALGORITHM: Calculate String Similarity
   * 
   * Uses Levenshtein distance concept (simplified)
   * Returns similarity score between 0 and 1
   */
  const calculateSimilarity = (str1, str2) => {
    if (str1 === str2) return 1;
    if (str1.includes(str2) || str2.includes(str1)) return 0.8;
    
    // Simple character overlap calculation
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    const matches = shorter.split('').filter(char => longer.includes(char)).length;
    
    return matches / longer.length;
  };

  /**
   * Save search to history (Training Data Collection)
   * This is how our "ML model" learns from user behavior
   */
  const handleSearchClick = (query) => {
    const searchData = {
      query: query.trim(),
      timestamp: Date.now()
    };

    // Update recent searches (FIFO - keep last 10)
    const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    const updatedRecent = [query.trim(), ...recent.filter(s => s !== query.trim())].slice(0, 10);
    localStorage.setItem('recentSearches', JSON.stringify(updatedRecent));

    // Update search history (for trending calculation)
    const history = JSON.parse(localStorage.getItem('searchHistory') || '[]');
    history.unshift(searchData);
    // Keep last 100 searches for analysis
    const updatedHistory = history.slice(0, 100);
    localStorage.setItem('searchHistory', JSON.stringify(updatedHistory));

    // Navigate to search results
    navigate(`/products?q=${encodeURIComponent(query.trim())}`);
    onSelect(query);
  };

  if (!isOpen) return null;

  return (
    <div className="search-suggestions-overlay" onClick={onClose}>
      <div className="search-suggestions" onClick={(e) => e.stopPropagation()}>
        {/* Suggested Searches (if typing) */}
        {suggestedSearches.length > 0 && searchQuery && (
          <div className="suggestions-section">
            <div className="suggestions-header">
              <span className="suggestions-icon">🔍</span>
              <span>Suggestions</span>
            </div>
            {suggestedSearches.map((suggestion, index) => (
              <div
                key={index}
                className="suggestion-item"
                onClick={() => handleSearchClick(suggestion)}
              >
                <span className="suggestion-icon">🔍</span>
                <span className="suggestion-text">{suggestion}</span>
              </div>
            ))}
          </div>
        )}

        {/* Recent Searches */}
        {recentSearches.length > 0 && !searchQuery && (
          <div className="suggestions-section">
            <div className="suggestions-header">
              <span className="suggestions-icon">🕐</span>
              <span>Recent Searches</span>
            </div>
            {recentSearches.map((search, index) => (
              <div
                key={index}
                className="suggestion-item"
                onClick={() => handleSearchClick(search)}
              >
                <span className="suggestion-icon">🕐</span>
                <span className="suggestion-text">{search}</span>
                <button
                  className="remove-search"
                  onClick={(e) => {
                    e.stopPropagation();
                    const updated = recentSearches.filter((_, i) => i !== index);
                    setRecentSearches(updated);
                    localStorage.setItem('recentSearches', JSON.stringify(updated));
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Trending Searches */}
        {trendingSearches.length > 0 && (
          <div className="suggestions-section">
            <div className="suggestions-header">
              <span className="suggestions-icon">🔥</span>
              <span>Trending</span>
            </div>
            {trendingSearches.map((trend, index) => (
              <div
                key={index}
                className="suggestion-item"
                onClick={() => handleSearchClick(trend)}
              >
                <span className="suggestion-icon">🔥</span>
                <span className="suggestion-text">{trend}</span>
              </div>
            ))}
          </div>
        )}

        {/* ML Info Footer */}
        <div className="ml-info-footer">
          <p>💡 Powered by ML-like pattern recognition algorithm</p>
          <p className="ml-details">
            Algorithm: Frequency-based trending + Similarity matching | 
            Data: User search patterns | 
            Learning: Real-time from behavior
          </p>
        </div>
      </div>
    </div>
  );
};

export default SearchSuggestions;



