import { useState } from "react";
import CalendarApp from "./Components/CalendarApp";
import "./Components/CalendarApp.css";

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="container">
      <CalendarApp />
    </div>
  );
}

export default App;
