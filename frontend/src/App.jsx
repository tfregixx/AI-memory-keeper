import MemoryForm from "./components/MemoryForm";
import MemoryList from "./components/MemoryList";
import CalendarRecap from "./components/CalendarRecap";
import AICompanion from "./components/AICompanion";
import "./index.css";

export default function App() {
  return (
    <div className="container">
      <header className="header">
        <img src="/logo.png" className="logo" />
        <h1>Memory Keeper</h1>
        <p className="subtitle">The moments. The memories. The pain. The happiness.</p>
      </header>

      <MemoryForm />
      <AICompanion />
      <CalendarRecap />
      <MemoryList />

      <footer>
        Founded by Preethi Regina  — Since 2025
      </footer>
    </div>
  );
}
