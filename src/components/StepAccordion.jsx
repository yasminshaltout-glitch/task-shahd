import ProductCard from "./ProductCard.jsx";
import { ChevronDown, ChevronUp, StepIcons } from "./Icons.jsx";
import { selectedCountForStep } from "../lib/bundle.js";

export default function StepAccordion({ data, state, dispatch, onFinish }) {
  const total = data.steps.length;

  return (
    <div className="accordion">
      {data.steps.map((step, i) => {
        const open = state.openStep === step.id;
        const Icon = StepIcons[step.icon];
        const count = selectedCountForStep(data, state, step.id);
        const products = data.products.filter((p) => p.step === step.id);
        const next = data.steps[i + 1];

        return (
          <section key={step.id} className={`step${open ? " step--open" : ""}`} id={`step-${step.id}`}>
            <p className="step__eyebrow">
              STEP {i + 1} OF {total}
            </p>
            <h2 className="step__heading">
              <button
                type="button"
                className="step__header"
                aria-expanded={open}
                aria-controls={`panel-${step.id}`}
                onClick={() => dispatch({ type: "toggleStep", stepId: step.id })}
              >
                <span className="step__icon">{Icon && <Icon />}</span>
                <span className="step__title">{step.title}</span>
                <span className="step__state">
                  {open && <span className="step__count">{count} selected</span>}
                  {open ? <ChevronUp /> : <ChevronDown />}
                </span>
              </button>
            </h2>

            {open && (
              <div className="step__panel" id={`panel-${step.id}`}>
                <div className="grid">
                  {products.map((p) => (
                    <ProductCard key={p.id} product={p} state={state} dispatch={dispatch} />
                  ))}
                </div>
                <div className="step__next">
                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={() => {
                      if (next) {
                        dispatch({ type: "openStep", stepId: next.id });
                        requestAnimationFrame(() =>
                          document
                            .getElementById(`step-${next.id}`)
                            ?.scrollIntoView({ behavior: "smooth", block: "start" }),
                        );
                      } else {
                        onFinish();
                      }
                    }}
                  >
                    {step.nextLabel}
                  </button>
                </div>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
