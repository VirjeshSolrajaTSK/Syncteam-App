const NAV_ITEMS = [
  { id: "home", label: "Home", icon: "home" },
  { id: "tasks", label: "Tasks", icon: "check-square" },
  { id: "activity", label: "Activity", icon: "activity" },
  { id: "profile", label: "Profile", icon: "user" }
];

export function createBottomNav(activeTab, onNavigate) {
  const nav = document.createElement("nav");
  nav.className = "bottom-nav";

  NAV_ITEMS.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "bottom-nav-item";
    button.dataset.tab = item.id;
    button.classList.toggle("active", item.id === activeTab);
    button.innerHTML = `<i data-lucide="${item.icon}"></i><span>${item.label}</span>`;
    button.addEventListener("click", () => onNavigate(item.id));
    nav.appendChild(button);
  });

  return nav;
}

export function setActiveNavItem(nav, activeTab) {
  nav.querySelectorAll(".bottom-nav-item").forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === activeTab);
  });
}
