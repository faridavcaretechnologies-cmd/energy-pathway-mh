import HomePage from "./pages/HomePage";
import TestGraphPage from "./pages/TestGraphPage";

const isTestGraphRoute = () => {
  if (typeof window === "undefined") return false;
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  return path === "/test-graph";
};

const App = () => (isTestGraphRoute() ? <TestGraphPage /> : <HomePage />);

export default App;
