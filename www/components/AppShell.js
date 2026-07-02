import { createBottomNav, setActiveNavItem } from "./BottomNav.js";
import { renderHomeScreen } from "../screens/HomeScreen.js";
import { renderTasksScreen } from "../screens/TasksScreen.js";
import { renderActivityScreen } from "../screens/ActivityScreen.js";
import { renderProfileScreen } from "../screens/ProfileScreen.js";

const SCREENS = {
  home: renderHomeScreen,
  tasks: renderTasksScreen,
  activity: renderActivityScreen,
  profile: renderProfileScreen
};

export function createAppShell(root, context) {
  const shell = document.createElement("div");
  shell.className = "app-shell";

  const screenContainer = document.createElement("div");
  screenContainer.className = "screen-container";

  let activeTab = "home";
  let screenDestroy = null;

  function renderScreen(tab) {
    if (screenDestroy) {
      screenDestroy();
      screenDestroy = null;
    }
    screenContainer.innerHTML = "";
    const renderFn = SCREENS[tab];
    screenDestroy = renderFn(screenContainer, context) || null;
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  function switchTab(tab) {
    if (tab === activeTab) {
      return;
    }
    activeTab = tab;
    renderScreen(tab);
    setActiveNavItem(navElement, tab);
  }

  const navElement = createBottomNav(activeTab, switchTab);

  shell.appendChild(screenContainer);
  shell.appendChild(navElement);
  root.appendChild(shell);

  renderScreen(activeTab);

  return function destroyAppShell() {
    if (screenDestroy) {
      screenDestroy();
      screenDestroy = null;
    }
  };
}
