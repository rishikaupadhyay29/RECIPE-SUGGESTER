// Get references to our HTML elements
const searchBtn = document.getElementById("search-btn");
const ingredientInput = document.getElementById("ingredient-input");
const recipeResults = document.getElementById("recipe-results");

// Add an event listener to the search button to trigger the recipe fetch
searchBtn.addEventListener("click", fetchRecipes);

// Function to fetch recipes from the API
async function fetchRecipes() {
  // Get the ingredients from the input box (comma separated)
  const ingredients = ingredientInput.value
    .split(",") // split by comma
    .map((i) => i.trim().toLowerCase()) // clean spaces + lowercase
    .filter((i) => i); // remove empty strings

  if (ingredients.length === 0) {
    alert("Please enter at least one ingredient!");
    return;
  }

  // Clear previous results and show a loading message
  recipeResults.innerHTML = "<p>Searching for recipes...</p>";

  try {
    let recipeMap = new Map();

    // Fetch recipes for each ingredient
    for (let ing of ingredients) {
      const apiUrl = `https://www.themealdb.com/api/json/v1/1/filter.php?i=${ing}`;
      const response = await fetch(apiUrl);
      const data = await response.json();

      if (data.meals) {
        data.meals.forEach((meal) => {
          if (!recipeMap.has(meal.idMeal)) {
            // first time we see this recipe
            recipeMap.set(meal.idMeal, {
              ...meal,
              matchedIngredients: [ing],
            });
          } else {
            // already exists, add extra ingredient match
            recipeMap.get(meal.idMeal).matchedIngredients.push(ing);
          }
        });
      }
    }

    // Convert map back to array
    const allMeals = Array.from(recipeMap.values());

    // Group meals based on how many ingredients matched
    let groups = {
      exact: [], // contains all entered ingredients
      partial: {}, // each ingredient separately
    };

    // Initialize partial groups
    ingredients.forEach((ing) => {
      groups.partial[ing] = [];
    });

    allMeals.forEach((meal) => {
      if (meal.matchedIngredients.length === ingredients.length) {
        groups.exact.push(meal);
      } else {
        meal.matchedIngredients.forEach((ing) => {
          groups.partial[ing].push(meal);
        });
      }
    });

    // Display results
    displayGroupedRecipes(groups, ingredients);
  } catch (error) {
    recipeResults.innerHTML =
      "<p>Sorry, something went wrong. Please try again.</p>";
    console.error("Error fetching recipes:", error);
  }
}

// Function to display grouped recipes
function displayGroupedRecipes(groups, ingredients) {
  recipeResults.innerHTML = "";

  // Section: Exact matches (all ingredients)
  if (groups.exact.length > 0) {
    const section = document.createElement("div");
    section.innerHTML = `<h2>🍳 Recipes with all: ${ingredients.join(
      ", "
    )}</h2>`;
    addMealsToSection(section, groups.exact);
    recipeResults.appendChild(section);
  }

  // Sections: Each ingredient separately
  ingredients.forEach((ing) => {
    if (groups.partial[ing].length > 0) {
      const section = document.createElement("div");
      section.innerHTML = `<h2>🥗 Recipes with ${ing}</h2>`;
      addMealsToSection(section, groups.partial[ing]);
      recipeResults.appendChild(section);
    }
  });
}

// Helper to add meals into a section
function addMealsToSection(section, meals) {
  const grid = document.createElement("div");
  grid.classList.add("results-grid");

  meals.forEach((meal) => {
    const recipeItem = document.createElement("div");
    recipeItem.classList.add("recipe-item");

    recipeItem.innerHTML = `
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
      <p>${meal.strMeal}</p>
      <small>Matched: ${meal.matchedIngredients.join(", ")}</small>
    `;

    grid.appendChild(recipeItem);
  });

  section.appendChild(grid);
}
