import { useState, useEffect, useRef } from "react";
import "./App.css";

function App() {
  const [page, setPage] = useState("home"); // "home" | "favorites"
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [categories, setCategories] = useState([]);
  const [meals, setMeals] = useState([]);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  // Load category list + a default search, once when app starts
  useEffect(() => {
    fetch("https://www.themealdb.com/api/json/v1/1/categories.php")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories || []));

    searchMeals("chicken");
  }, []);

  async function searchMeals(term) {
    setLoading(true);
    setSelectedMeal(null);
    try {
      const res = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${term}`
      );
      const data = await res.json();
      setMeals(data.meals || []);
    } finally {
      setLoading(false);
    }
  }

  async function filterByCategory(cat) {
    setLoading(true);
    setSelectedMeal(null);
    try {
      const res = await fetch(
        `https://www.themealdb.com/api/json/v1/1/filter.php?c=${cat}`
      );
      const data = await res.json();
      setMeals(data.meals || []);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch() {
    if (category !== "All") {
      filterByCategory(category);
    } else if (query.trim()) {
      searchMeals(query.trim());
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") handleSearch();
  }

  function handleCategoryChange(e) {
    const cat = e.target.value;
    setCategory(cat);
    if (cat === "All") {
      searchMeals(query.trim() || "chicken");
    } else {
      filterByCategory(cat);
    }
  }

  async function openDetails(id) {
    setLoading(true);
    try {
      const res = await fetch(
        `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`
      );
      const data = await res.json();
      setSelectedMeal(data.meals[0]);
      setPage("home");
    } finally {
      setLoading(false);
    }
  }

  function getIngredients(meal) {
    const list = [];
    for (let i = 1; i <= 20; i++) {
      const ing = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ing && ing.trim()) {
        list.push(`${measure ? measure.trim() : ""} ${ing.trim()}`.trim());
      }
    }
    return list;
  }

  function isFavorite(id) {
    return favorites.some((f) => f.idMeal === id);
  }

  function toggleFavorite(meal) {
    if (isFavorite(meal.idMeal)) {
      setFavorites(favorites.filter((f) => f.idMeal !== meal.idMeal));
    } else {
      setFavorites([...favorites, meal]);
    }
  }

  function RecipeCard({ meal }) {
    return (
      <div className="card">
        <img src={meal.strMealThumb} alt={meal.strMeal} />
        <div className="card-body">
          <span className="tag">{meal.strCategory || meal.strArea || "Recipe"}</span>
          <h3>{meal.strMeal}</h3>
          <button onClick={() => openDetails(meal.idMeal)}>Recipe Details</button>
        </div>
      </div>
    );
  }

  const displayedMeals = page === "favorites" ? favorites : meals;

  return (
    <div className="app">
      <header className="navbar">
        <div className="logo">FoodRecipe</div>
        <input
          ref={inputRef}
          className="search-input"
          placeholder="Enter items..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <nav>
          <button className="link" onClick={() => { setPage("home"); setSelectedMeal(null); }}>Home</button>
          <button className="link" onClick={() => { setPage("favorites"); setSelectedMeal(null); }}>Favorites</button>
        </nav>
      </header>

      {page === "home" && (
        <div className="filter-row">
          <select value={category} onChange={handleCategoryChange}>
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c.idCategory} value={c.strCategory}>
                {c.strCategory}
              </option>
            ))}
          </select>
          <button className="search-btn" onClick={handleSearch}>Search</button>
        </div>
      )}

      {loading && <p className="status">Loading...</p>}

      {!loading && selectedMeal && (
        <div className="details">
          <img src={selectedMeal.strMealThumb} alt={selectedMeal.strMeal} />
          <div className="details-body">
            <span className="tag">{selectedMeal.strCategory || selectedMeal.strArea || "Recipe"}</span>
            <h2>{selectedMeal.strMeal}</h2>
            <button
              className="fav-btn"
              onClick={() => toggleFavorite(selectedMeal)}
            >
              {isFavorite(selectedMeal.idMeal) ? "Remove from Favorites" : "Add to Favorites"}
            </button>
            <h4>Ingredients</h4>
            <ul>
              {getIngredients(selectedMeal).map((ing, i) => (
                <li key={i}>{ing}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {!loading && !selectedMeal && (
        <div className="grid">
          {displayedMeals.length === 0 && (
            <p className="status">
              {page === "favorites" ? "No favorites yet." : "Nothing to show. Please search something."}
            </p>
          )}
          {displayedMeals.map((meal) => (
            <RecipeCard key={meal.idMeal} meal={meal} />
          ))}
        </div>
      )}
    </div>
  );
}

export default App;