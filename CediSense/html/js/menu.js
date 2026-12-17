// menu.js: the hamburger button that opens the sidebar menu on phones

const menuButton = document.getElementById("menu-button");
const sidebar = document.querySelector(".sidebar");

menuButton.addEventListener("click", toggleMenu);


// open the menu if it is closed, close it if it is open
function toggleMenu() {
  sidebar.classList.toggle("menu-open");

  // screen readers need to know if the menu is open
  if (sidebar.classList.contains("menu-open")) {
    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Close menu");
  } else {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
  }
}
