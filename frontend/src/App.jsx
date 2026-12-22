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
          <p className="subtitle">A gentle place to collect the moments that make you, you.</p>
        </header>

        <MemoryForm />
        <AICompanion />
        <CalendarRecap />
        <MemoryList />
      </main>

      <footer>Made with care by Preethi Regina <span aria-hidden="true">·</span> Since 2025</footer>
    </div>
  );
}
