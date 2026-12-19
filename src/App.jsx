//imports
import { useLayoutEffect, useRef, useState } from "react";
import "./App.css";

import background from "./assets/background_gingham.jpg";
import recipesBackground from "./assets/background-recipes.png";
import blueBow from "./assets/blue_bow.png";
import bunnyToast from "./assets/bunny_toast.png";
import cookie from "./assets/cookie.png";
import croissant from "./assets/croissant.png";
import heartJamCookie from "./assets/heart_jam_cookie.png";
import heartPizza from "./assets/heart_pizza.png";
import pretzel from "./assets/pretzel.png";
import redBow from "./assets/red_gingham_bow.png";
import sushiRoll from "./assets/sushi_roll.png";
import star from "./assets/star.svg";

import avocado from "./assets/avocado.png";
import bagel from "./assets/bagel.png";
import blueberry from "./assets/blueberry.png";
import bread from "./assets/bread.png";
import coffee from "./assets/coffee.png";
import egg from "./assets/egg.png";





// Reusable star-shaped button component
// Accepts custom text, styling, click behavior, and an accessibility label
function StarButton({ className, lineOne, lineTwo, onClick, label }) {
  return (
    // The button uses the className passed in so each StarButton
    // can be positioned or styled differently
    <button
      type="button"
      className={className}
      onClick={onClick}
      aria-label={label}
    >
      {/* The SVG keeps the star image and text together as one scalable graphic */}
      <svg
        viewBox="0 0 200 200"
        className="star-button-svg"
        aria-hidden="true"
      >
        {/* Displays the imported star image inside the SVG */}
        <image
          href={star}
          x="0"
          y="0"
          width="200"
          height="200"
        />

        {/* Centers the button text horizontally on top of the star */}
        <text
          x="100"
          textAnchor="middle"
          className="star-button-text"
        >
          {/* First line of button text */}
          <tspan x="100" y="88">
            {lineOne}
          </tspan>

          {/* Second line of button text */}
          <tspan x="100" y="116">
            {lineTwo}
          </tspan>
        </text>
      </svg>
    </button>
  );
}

// Shrinks text until it fits inside its box.
// Starts at maxSize and steps down 1px at a time until nothing overflows.
function useFitText(watchKey, { maxSize = 56, minSize = 18 } = {}) {
  const boxRef = useRef(null);  // the card that holds the text
  const textRef = useRef(null); // the text element that gets resized

  useLayoutEffect(() => {
    const box = boxRef.current;
    const text = textRef.current;
    if (!box || !text) return;

    function fit() {
      const style = getComputedStyle(box);
      const availableHeight =
        box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);

      let size = maxSize;
      text.style.fontSize = `${size}px`;

      // Shrink while the text is too tall for the box, or a word is too wide
      while (
        size > minSize &&
        (text.scrollHeight > availableHeight || text.scrollWidth > text.clientWidth)
      ) {
        size -= 1;
        text.style.fontSize = `${size}px`;
      }
    }

    fit();

    // Re-fit when the card changes size (window resize, phone rotation)
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    return () => observer.disconnect();
  }, [watchKey, maxSize, minSize]);

  return { boxRef, textRef };
}

function App() {

  // Tracks which page of the app is currently being displayed, starts on the home page
  const [page, setPage] = useState("home");
 
  // Stores all ingredients the user has added 
  // // Starts as an empty array
  const [ingredients, setIngredients] = useState([]);
  
  // Stores the current text typed into the ingredient input box
  const [ingredientInput, setIngredientInput] = useState("");
  
  // Stores the recipe that has been generated for the user 
  // // Starts as null because no recipe has been generated yet
  const [generatedRecipe, setGeneratedRecipe] = useState(null);
  
  // Keeps track of which generated recipe is currently being viewed
  // True while waiting for the backend to send a recipe back
  const [isGenerating, setIsGenerating] = useState(false);

  // Error message to show if generating a recipe fails
  const [generateError, setGenerateError] = useState("");  
  // Stores the recipes the user has saved
  // Starts empty; will load from Supabase once login is added
  const [savedRecipes, setSavedRecipes] = useState([]);
  
  // Keeps track of which saved recipe is currently being viewed
  const [savedIndex, setSavedIndex] = useState(0);

  //Runs when the user clicks the "Add Ingredient" button or presses Enter or comma in the input box
  function addIngredient() {
    const ingredient = ingredientInput.trim().toLowerCase(); // Normalize the input to lowercase and remove whitespace, makes all spaces to ""
    if (!ingredient) return; //if the input is empty, do nothing
    if (!ingredients.includes(ingredient)) {  // Check if the ingredient is already in the list
      setIngredients((current) => [...current, ingredient]); // Add the new ingredient to the list
    }
    setIngredientInput("");    // Clear the input box after adding the ingredient
  }

  //Runs when the user clicks the "×" button on an ingredient tag
  function removeIngredient(ingredientToRemove) { // Remove the specified ingredient from the list
    setIngredients((current) => // Filter out the ingredient to remove from the current list
      current.filter((ingredient) => ingredient !== ingredientToRemove) // Return a new array without the removed ingredient
    );
  }

  //Runs when the user presses a key in the ingredient input box
  function handleIngredientKeyDown(event) { // Handle key presses in the ingredient input box
    if (event.key === "Enter" || event.key === ",") { //  If the user presses Enter or comma, add the ingredient
      event.preventDefault(); // Prevent the default behavior of the key press (like form submission)
      addIngredient(); // Call the addIngredient function to add the ingredient to the list
    }
    if (event.key === "Backspace" && !ingredientInput && ingredients.length) { // If the user presses Backspace and the input box is empty, remove the last ingredient from the list
      setIngredients((current) => current.slice(0, -1)); // Remove the last ingredient from the list by slicing the array to exclude the last element
    }
  }


  //WILL EVENTUALLY BE REPLACED WITH API CALLS TO THE BACKEND
  // Sends the ingredients to the backend, which asks Claude for a recipe
  async function generateRecipe() {
    if (!ingredients.length || isGenerating) return; // need ingredients, and don't double-send

    setIsGenerating(true);
    setGenerateError("");

    try {
      const response = await fetch("/api/recipes/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients }), // only send the ingredients, never a prompt
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error || "Something went wrong. Please try again.");
      }

      // Give the recipe a unique id so Save Recipe can tell recipes apart
      setGeneratedRecipe({ ...data, id: crypto.randomUUID() });
    } catch (error) {
      setGenerateError(
        error instanceof TypeError
          ? "Couldn't reach the recipe server. Is it running?"
          : error.message
      );
    } finally {
      setIsGenerating(false);
    }
  }

  //WILL EVENTUALLY BE REPLACED TO CONNECT TO THE BACKEND AND SAVE TO A DATABASE THROUGH A LOGIN
  function saveRecipe() { // Save the currently generated recipe to the savedRecipes array
    if (!generatedRecipe) return;
    setSavedRecipes((current) => {
      if (current.some((recipe) => recipe.id === generatedRecipe.id)) return current;
      return [...current, generatedRecipe];
    });
  }

  //WILL EVENTUALLY BE REPLACED TO CONNECT TO THE BACKEND AND DELETE FROM A DATABASE THROUGH A LOGIN
  function deleteRecipe() {
    setSavedRecipes((current) => current.filter((_, index) => index !== savedIndex)); // Remove the recipe at the current savedIndex from the savedRecipes array
    setSavedIndex((current) => Math.max(0, current - 1)); // Update the savedIndex to point to the previous recipe, ensuring it doesn't go below 0
  }

  const selectedRecipe = savedRecipes[savedIndex] ?? null; // Get the currently selected recipe from the savedRecipes array based on the savedIndex, or null if there are no saved recipes


  // Resizes the saved recipe's title so it always fits its card
  const titleFit = useFitText(`${page}-${selectedRecipe?.name ?? ""}`);


  if (page === "saved") { // If the current page is "saved", render the saved recipes page
    return (
      <div className="saved-page" style={{ backgroundImage: `url(${recipesBackground})` }}>
        <StarButton
          className="saved-star create-recipe-star"
          lineOne="Create New"
          lineTwo="Recipe"
          label="Create a new recipe"
          onClick={() => setPage("home")}
        />


        
        <StarButton
          className="saved-star delete-recipe-star"
          lineOne="Delete"
          lineTwo="Recipe"
          label="Delete this recipe"
          onClick={deleteRecipe}
        />

        <img src={avocado} alt="" className="saved-decor saved-avocado" />
        <img src={blueberry} alt="" className="saved-decor saved-blueberry" />
        <img src={bagel} alt="" className="saved-decor saved-bagel" />
        <img src={egg} alt="" className="saved-decor saved-egg" />
        <img src={coffee} alt="" className="saved-decor saved-coffee" />
        <img src={bread} alt="" className="saved-decor saved-bread" />

        <header className="saved-title"><h1>Saved Recipes</h1></header>

        <button
          type="button"
          className="recipe-nav previous-recipe"
          onClick={() => setSavedIndex((current) =>
            savedRecipes.length ? (current - 1 + savedRecipes.length) % savedRecipes.length : 0
          )}
          disabled={savedRecipes.length < 2}
        >
          prev
        </button>

        <button
          type="button"
          className="recipe-nav next-recipe"
          onClick={() => setSavedIndex((current) =>
            savedRecipes.length ? (current + 1) % savedRecipes.length : 0
          )}
          disabled={savedRecipes.length < 2}
        >
          next
        </button>

        {selectedRecipe ? (
          <main className="saved-recipe-layout">
             <section className="saved-card saved-name-card" ref={titleFit.boxRef}>
              <h2 ref={titleFit.textRef}>{selectedRecipe.name}</h2>
            </section>

            <section className="saved-card saved-ingredients-card">
              <h2>Ingredients</h2>
              <ul>
                {selectedRecipe.ingredients.map((ingredient) => (
                  <li key={ingredient}>{ingredient}</li>
                ))}
              </ul>
            </section>

            <section className="saved-card saved-instructions-card">
              <h2>Instructions</h2>
               <p>{selectedRecipe.description}</p>

              <ol>
                {selectedRecipe.instructions.map((instruction, index) => (
                  <li key={`${index}-${instruction}`}>{instruction}</li>
                ))}
              </ol>
            </section>
          </main>
        ) : (
          <div className="empty-saved-recipes">
            <h2>No saved recipes yet</h2>
            <p>Create and save a recipe to see it here.</p>
          </div>
        )}

        <p className="recipe-counter">
          {savedRecipes.length ? `${savedIndex + 1} / ${savedRecipes.length}` : "0 / 0"}
        </p>
      </div>
    );
  }

  return (
    <div className="cookbook-page" style={{ backgroundImage: `url(${background})` }}>
      <img src={pretzel} alt="" className="decor pretzel" />
      <img src={sushiRoll} alt="" className="decor sushi" />
      <img src={croissant} alt="" className="decor croissant" />
      <img src={heartJamCookie} alt="" className="decor heart-cookie" />
      <img src={heartPizza} alt="" className="decor pizza-heart" />
      <img src={bunnyToast} alt="" className="decor bunny-toast" />
      <img src={cookie} alt="" className="decor choc-cookie" />
      <img src={redBow} alt="" className="decor red-bow" />

      <StarButton
        className="past-recipes-btn"
        lineOne="Saved"
        lineTwo="Recipes"
        label="View saved recipes"
        onClick={() => setPage("saved")}
      />
      <img src={blueBow} alt="" className="decor blue-bow" />

      <div className="content-wrapper">
        <header className="title-banner"><h1>My College Cookbook</h1></header>

        <main className="panel-row">
          <section className="panel ingredients-panel">
            <h2>Ingredients</h2>
            <div className="panel-body ingredients-body">
              <div className="ingredient-input-box" onClick={(event) =>
                event.currentTarget.querySelector("input")?.focus()
              }>
                <div className="ingredient-tags">
                  {ingredients.map((ingredient) => (
                    <span className="ingredient-tag" key={ingredient}>
                      <span>{ingredient}</span>
                                    <button
                        type="button"
                        className="remove-ingredient"
                        aria-label={`Remove ${ingredient}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          removeIngredient(ingredient);
                        }}
                      >×</button>
                    </span>
                  ))}
                  <input
                    type="text"
                    className="ingredient-input"
                    value={ingredientInput}
                    placeholder={ingredients.length ? "Add another..." : "Enter an ingredient..."}
                    onChange={(event) => setIngredientInput(event.target.value)}
                    onKeyDown={handleIngredientKeyDown}
                  />
                </div>
              </div>
              <button
                type="button"
                className="add-ingredient-btn"
                onClick={addIngredient}
                disabled={!ingredientInput.trim()}
              >
                Add Ingredient
              </button>
            </div>
          </section>

          <section className="panel recipes-panel">
            <h2>Personalized Recipes</h2>
                      <button
              type="button"
              className="generate-recipe-btn"
              onClick={generateRecipe}
              disabled={!ingredients.length || isGenerating}
            >
              {isGenerating ? "Cooking up a recipe..." : "Generate Recipe"}
            </button>

            <div className="recipe-text-box">
              {generateError && <p className="recipe-error">{generateError}</p>}
              {isGenerating ? (
                <p className="recipes-placeholder">Thinking about what you can make...</p>
              ) : !generatedRecipe ? (
                <p className="recipes-placeholder">Your generated recipe will appear here.</p>
              ) : (
                <article className="generated-recipe">
                  <h3>{generatedRecipe.name}</h3>
                  <p>{generatedRecipe.description}</p>
                  <h4>Ingredients</h4>
                  <ul>{generatedRecipe.ingredients.map((item) => <li key={item}>{item}</li>)}</ul>
                  <h4>Instructions</h4>
                  <ol>{generatedRecipe.instructions.map((step, index) =>
                    <li key={`${index}-${step}`}>{step}</li>
                  )}</ol>
                </article>
              )}
            </div>

            <button
              type="button"
              className="save-recipe-btn"
              onClick={saveRecipe}
              disabled={!generatedRecipe}
            >
              Save Recipe
            </button>
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
