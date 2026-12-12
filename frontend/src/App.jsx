import MemoryForm from "./components/MemoryForm";
import MemoryList from "./components/MemoryList";
import CalendarRecap from "./components/CalendarRecap";
import AICompanion from "./components/AICompanion";
import "./index.css";

export default function App() {
  return (
    <div className="container">
      <main className="page-content">
        <header className="header">
          <img src="/images/logo.png" className="logo" alt="AI Memory Keeper logo" width="120" height="120" />
          <h1>Memory Keeper</h1>
          <p className="subtitle">The moments. The memories. The pain. The happiness.</p>
        </header>

        <MemoryForm />
        <AICompanion />
        <CalendarRecap />
        <MemoryList />
      </main>

      <footer>
        Founded by Preethi Regina  — Since 2025
      </footer>
    </div>
  );
}
