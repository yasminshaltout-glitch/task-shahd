import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import data from "./data/bundle.json";
import StepAccordion from "./components/StepAccordion.jsx";
import ReviewPanel from "./components/ReviewPanel.jsx";
import { createInitialState, loadSystem, makeReducer, saveSystem } from "./lib/bundle.js";

export default function App() {
  const reducer = useMemo(() => makeReducer(data), []);
  // A saved system wins over the seed so a reload / return visit restores it.
  const [state, dispatch] = useReducer(reducer, undefined, () => loadSystem(data) ?? createInitialState(data));
  const [notice, setNotice] = useState("");
  const timer = useRef();

  const onSave = useCallback(() => {
    const ok = saveSystem(state);
    setNotice(ok ? "Saved. We'll restore your system when you come back." : "Couldn't save in this browser.");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(""), 4000);
  }, [state]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const scrollToReview = () =>
    document.getElementById("review")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <main className="page">
      <div className="layout">
        <StepAccordion data={data} state={state} dispatch={dispatch} onFinish={scrollToReview} />
        <ReviewPanel data={data} state={state} dispatch={dispatch} onSave={onSave} savedNotice={notice} />
      </div>
    </main>
  );
}
