import { useState } from "react";
import { Combobox, type ComboboxOption } from "./components/Combobox";
import { mockOptions } from "./data/mockOptions";

function App() {
  const [option, setOption] = useState<ComboboxOption | null>(null);

  return (
    <main className="grid min-h-screen place-items-center p-6">
      <section className="w-full max-w-3xl rounded-3xl border border-zinc-200 bg-white/90 p-7 text-left shadow-xl shadow-zinc-900/10 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/90 dark:shadow-black/25">
        <div className="mb-5">
          <h1 className="mb-2 text-4xl font-semibold tracking-tight text-zinc-950 md:text-5xl dark:text-zinc-100">
            Combobox
          </h1>
          <p className="max-w-[60ch] text-[0.94rem] leading-relaxed text-zinc-600 dark:text-zinc-400">
            Start typing to filter the mocked city list. You can navigate
            results with arrow keys and confirm with Enter.
          </p>
        </div>

        <Combobox
          label="Choose a city"
          placeholder="Type city or country..."
          options={mockOptions}
          onSelect={setOption}
        />

        <div
          className="mt-4 min-h-8 border-t border-zinc-200 pt-3 text-zinc-900 dark:border-zinc-800 dark:text-zinc-100"
          aria-live="polite"
        >
          {option ? (
            <>
              Selected: <strong>{option.label}</strong>{" "}
              {option.hint ? `(${option.hint})` : ""}
            </>
          ) : (
            "No city selected yet."
          )}
        </div>
      </section>
    </main>
  );
}

export default App;
