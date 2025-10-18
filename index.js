const cartIcon = document.querySelector(".cart_icon");
const cartItems = document.querySelector(".cart-tab");
const cartList = document.querySelector(".tab-list");
const closeCart = document.querySelector(".close-btn");
const checkOut = document.querySelector(".check-out-btn");
const hamburger = document.querySelector(".Bar_three");
const bars = document.querySelector(".fa-bars");
const mobileMenu = document.querySelector(".mobile_menu");

const foodForm = document.querySelector(".foodForm");
const recipesInput = document.querySelector(".recipesInput");
const loadResults = document.querySelector(".categories_container");
const messageDisplay = document.querySelector(".message");
const apiKey = "1";

//Review swiper functionality
var swiper = new Swiper(".mySwiper", {
  loop: true,
  navigation: {
    nextEl: "#nextBtn",
    prevEl: "#prevBtn",
  },
});

// Cart functionality (1) and adding recipes to cart
cartIcon.addEventListener("click", () => {
  cartItems.classList.toggle("cart-tab-active");
});
closeCart.addEventListener("click", (event) => {
  event.preventDefault();
  cartItems.classList.remove("cart-tab-active");
});
checkOut.addEventListener("click", () => {
  alert("Your order is placed successfully!");
});

hamburger.addEventListener("click", () => {
  mobileMenu.classList.toggle("mobile_menu_active");
});
hamburger.addEventListener("click", () => {
  bars.classList.toggle("fa-xmark");
});
hamburger.addEventListener("click", () => {
  bars.classList.toggle("fa-bars");
});

//getting recipes from the mealdb api
foodForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = recipesInput.value.trim();

  if (query) {
    try {
      const recipesData = await getFoodData(query);
      displayFoodData(recipesData);
    } catch (error) {
      console.error(error);
      showMsg("Failed to fetch data. Check your internet connection!", true);
    }
  } else {
    showMsg("Please enter your recipe..!", true);
  }
});

//fetching data from the mealdb api
async function getFoodData(query) {
  showMsg(`Searching for "${query}"...`, false, true);

  try {
    const apiUrl = `https://www.themealdb.com/api/json/v1/${apiKey}/search.php?s=${encodeURIComponent(
      query
    )}`;

    const response = await fetch(apiUrl);

    if (!response.ok) {
      throw new Error("Could not fetch data...!");
    }

    const data = await response.json();
    clearMsg();
    console.log("data: ", data);

    if (data.meals) {
      return data.meals;
    } else {
      showMsg(`No recipes found for "${query}".`, true);
    }
  } catch (error) {
    showMsg("Something went wrong, check your connection.", true);
  }
}

//displaying recipes data
function displayFoodData(recipes) {
  if (!recipes || recipes.length === 0) {
    showMsg("No recipes found");
    return;
  }

  loadResults.innerHTML = "";

  recipes.forEach((recipe) => {
    const recipeCard = document.createElement("div");
    recipeCard.classList.add("category_card");

    // Generate a random price between $5 and $25
    const price = (Math.random() * 20 + 5).toFixed(2);

    recipeCard.innerHTML = `
    <img src = "${recipe.strMealThumb}" alt = "${recipe.strMeal}" loading = "lazy"/>
    <h3>${recipe.strMeal}</h3>
    <h4>$${price}</h4>
    <button class="add-to-cart-btn">Add to Cart</button>
    <i class="fa-solid fa-eye"></i>
    `;

    loadResults.appendChild(recipeCard);

    //add to cart functionality
    const cartBtn = recipeCard.querySelector(".add-to-cart-btn");
    cartBtn.addEventListener("click", (event) => {
      event.preventDefault();
      addToCart(recipe, price);
    });

    //display recipes info
    const infoBtn = recipeCard.querySelector(".fa-eye");
    infoBtn.addEventListener("click", (event) => {
      event.preventDefault();
      infoModal(recipe);
    });
  });
}

// Cart functionality (2) adding items to cart
let products = [];
const addToCart = (recipe, price) => {
  const productsInCart = products.find((item) => item === recipe);

  if (productsInCart) {
    alert("Item already added!");
    return;
  }
  products.push(recipe);

  // Create cart item element
  const cartItem = document.createElement("div");
  cartItem.classList.add("items");
  cartItem.innerHTML = `
      <div class="items">
         <div class="item-image">
            <img src="${recipe.strMealThumb}" alt = "${recipe.strMeal}" loading = "lazy"/>
         </div>

          <div>
            <h4>${recipe.strMeal}</h4>
            <h4 class="item-total">$${price}</h4>
         </div>

         <div class="flex">
            <a href="#" class="qty-btn decrease">
               <i class="fa-solid fa-minus"></i>
            </a>

            <h4 class="qty-value">1</h4>

            <a href="#" class="qty-btn increase">
               <i class="fa-solid fa-plus"></i>
            </a>
          </div>
      </div>
  `;

  cartList.appendChild(cartItem);

  // Cart functionality (2.1) actions in your cart
  const decreaseBtn = cartItem.querySelector(".decrease");
  const increaseBtn = cartItem.querySelector(".increase");
  const qtyValue = cartItem.querySelector(".qty-value");
  const itemTotal = cartItem.querySelector(".item-total");
  const cartTotal = document.querySelector(".cart-total");
  const cartIconValue = document.querySelector(".cart_value");

  // Update cart icon value when adding and removing items
  let cartCount = parseInt(cartIconValue.textContent);
  cartCount++;
  cartIconValue.textContent = cartCount;

  //Adding cart plus and minus functionalty
  let quantity = 1;
  let itemPrice = parseFloat(price);
  let total = itemPrice;

  decreaseBtn.addEventListener("click", (e) => {
    e.preventDefault();
    if (quantity > 1) {
      quantity--;
      total = (itemPrice * quantity).toFixed(2);
      qtyValue.textContent = quantity;
      itemTotal.textContent = `$${total}`;
      cartTotal.textContent = `$${(
        parseFloat(cartTotal.textContent.slice(1)) - itemPrice
      ).toFixed(2)}`;

      saveCartToStorage();
    } else {
      cartItem.classList.add("slide-out");

      setTimeout(() => {
        cartItem.remove();
        products = products.filter((item) => item !== recipe);
        cartTotal.textContent = `$${(
          parseFloat(cartTotal.textContent.slice(1)) - itemPrice
        ).toFixed(2)}`;
      }, 300);
    }

    
  });

  increaseBtn.addEventListener("click", (e) => {
    e.preventDefault();
    quantity++;
    total = (itemPrice * quantity).toFixed(2);
    qtyValue.textContent = quantity;
    itemTotal.textContent = `$${total}`;
    cartTotal.textContent = `$${(
      parseFloat(cartTotal.textContent.slice(1)) + itemPrice
    ).toFixed(2)}`;

    saveCartToStorage();
  });

  // Update cart total
  cartTotal.textContent = `$${(
    parseFloat(cartTotal.textContent.slice(1)) + parseFloat(price)
  ).toFixed(2)}`;

  cartItem.scrollIntoView({ behavior: "smooth" });
  saveCartToStorage();
};

// Display recipe info in a modal
const infoModal = (recipe) => {
  const modal = document.createElement("div");
  modal.classList.add("recipes-info");

  modal.innerHTML = `
   <div class="recipes-info" id="info-box">
          <div class="info-content">
            <button id="info-close-btn" class="info-close-btn">+</button>
            <div id="recipes-info-content" class="recipes-info-content">

              <h2>${recipe.strMeal}</h2>

              <img src="${recipe.strMealThumb}" alt="${recipe.strMeal}" />

              <h3>Categories:</h3>
              <p>${recipe.strCategory}</p>

              <h3>Area:</h3>
              <p>${recipe.strArea}</p>

              <h3>Ingredients:</h3>
              <ul>
                ${[...Array(20).keys()].map((i) => {
                  const ingredient = recipe[`strIngredient${i + 1}`];
                  const measure = recipe[`strMeasure${i + 1}`];
                  return ingredient ? `<li>${ingredient} - ${measure}</li>` : "";
                })}
              </ul>

              <h3>Instructions:</h3>
              <p>${recipe.strInstructions}</p>

              <h3>Video:</h3>
              <a href="${recipe.strYoutube}" target="_blank"><i class="fa-brands fa-youtube"></i></a>

              <div class="source-info">
                <h3>Source:</h3>
                <a href="${recipe.strSource}" target="_blank">View original source</a>
              </div>
            </div>
          </div>
        </div>
  `;

  document.body.appendChild(modal);

  modal.scrollIntoView({ behavior: "smooth" });

  // Close modal functionality
  const closeModal = () => {
    modal.remove();
  };

  modal.querySelector(".info-close-btn").addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });
};

//saving recipes to local storage
function saveCartToStorage() {
  localStorage.setItem("cartItems", cartList.innerHTML);
  localStorage.setItem("totalAmount", totalAmount);
}

//message functions
function showMsg(message, isError = false, isLoading = false) {
  const errorElement = document.createElement("div");
  errorElement.textContent = message;
  if (isError) errorElement.classList.add("message", "error");
  if (isLoading) errorElement.classList.add("message", "loading");

  messageDisplay.textContent = "";
  messageDisplay.style.display = "block";
  messageDisplay.appendChild(errorElement);
}

//clearing messages
function clearMsg() {
  messageDisplay.textContent = "";
  messageDisplay.style.display = "none";
  messageDisplay.className = "message";
}
