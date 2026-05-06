import { useEffect, useState } from "react";
import "./App.css";
import Pagination from "./components/paginations.jsx";

const baseUrl = "https://api.freeapi.app/api/v1/public/meals";
const pageItems = 12;

function App() {
  const [meals, setMeals] = useState(null);
  const [status, setStatus] = useState("loading");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadedImages, setLoadedImages] = useState({});
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchMeals() {
      setStatus("loading");
      const url = `${baseUrl}?page=${currentPage}&limit=${pageItems}`;

      try {
        const response = await fetch(url, {
          method: "GET",
          headers: { accept: "application/json" },
          signal: controller.signal,
        });
        const apiData = await response.json();
        const mealData = apiData?.data ?? {};
        setMeals(mealData.data ?? []);
        setTotalPages(mealData.totalPages ?? 1);
        setLoadedImages({});
        setStatus("success");
        setShowToast(true);
      } catch (err) {
        if (err.name === "AbortError") {
          return;
        }
        setStatus("error");
      }
    }

    fetchMeals();

    return () => {
      controller.abort();
    };
  }, [currentPage]);

  useEffect(() => {
    if (!showToast) {
      return;
    }

    const timer = setTimeout(() => {
      setShowToast(false);
    }, 2200);

    return () => clearTimeout(timer);
  }, [showToast]);

  function showMeals() {
    return (
      <div className="meal-grid">
        {meals.map((meal, index) => {
          const tags = (meal.strTags ?? "")
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
            .slice(0, 3);

          return (
            <article
              key={meal.idMeal}
              className="meal-card"
              style={{ animationDelay: `${index * 0.06}s` }}
            >
              <div className="meal-card-image-wrap">
                {!loadedImages[meal.idMeal] ? <div className="image-skeleton" /> : null}
                <img
                  src={meal.strMealThumb}
                  alt={meal.strMeal}
                  className={`meal-image ${loadedImages[meal.idMeal] ? "is-loaded" : ""}`}
                  onLoad={() =>
                    setLoadedImages((prev) => ({
                      ...prev,
                      [meal.idMeal]: true,
                    }))
                  }
                  onError={() =>
                    setLoadedImages((prev) => ({
                      ...prev,
                      [meal.idMeal]: true,
                    }))
                  }
                />
              </div>

              <div className="meal-card-content">
                <div className="meal-meta-row">
                  <span className="meta-chip">
                    <svg className="chip-icon" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 7h16v4H4z" />
                      <path d="M6 11h12l-1 6H7z" />
                    </svg>
                    Category: {meal.strCategory || "Meal"}
                  </span>
                  <span className="meta-chip">
                    <svg className="chip-icon" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="8" />
                      <path d="M4 12h16M12 4a13 13 0 0 1 0 16M12 4a13 13 0 0 0 0 16" />
                    </svg>
                    Region: {meal.strArea || "Global"}
                  </span>
                </div>

                <h2 className="meal-title">{meal.strMeal}</h2>

                <div className="tag-list">
                  {tags.length > 0 ? (
                    tags.map((tag, tagIndex) => (
                      <span className="tag-pill" key={`${meal.idMeal}-${tag}-${tagIndex}`}>
                        #{tag}
                      </span>
                    ))
                  ) : (
                    <span className="tag-pill muted">#classic</span>
                  )}
                </div>

                <p className="meal-instructions">{meal.strInstructions}</p>

                <a
                  className="watch-link"
                  href={meal.strYoutube}
                  target="_blank"
                  rel="noreferrer"
                >
                  <svg className="watch-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 6l10 6-10 6z" />
                  </svg>
                  Watch recipe
                </a>
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  if (status === "loading") {
    return (
      <main className="state-shell">
        <div className="state-card">
          <svg className="state-icon loading-icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3a9 9 0 0 1 9 9" />
          </svg>
          <h2>Preparing fresh meals...</h2>
          <p>Loading today&apos;s recipe collection.</p>
          <div className="loader-bar">
            <span></span>
          </div>
        </div>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="state-shell">
        <div className="state-card error-state">
          <svg className="state-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3L2 21h20L12 3z" />
            <path d="M12 9v5" />
            <circle cx="12" cy="17" r="1" />
          </svg>
          <h2>Kitchen connection lost</h2>
          <p>We could not fetch meals right now. Please refresh and try again.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <p className="eyebrow">Kitchen Explorer</p>
        <h1 className="app-title">Chef&apos;s Meal Library</h1>
        <p className="page-indicator">
          Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
        </p>
      </header>

      {showToast ? (
        <div className="toast success-toast" role="status" aria-live="polite">
          <svg className="toast-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 7L10 17l-5-5" />
          </svg>
          Meals loaded successfully
        </div>
      ) : null}

      {meals !== null ? showMeals() : null}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </main>
  );
}

export default App;
