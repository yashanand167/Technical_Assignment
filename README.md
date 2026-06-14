# Pipeline Builder & Workflow Canvas

A highly interactive, sleek, and responsive flow-based canvas editor built using **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **React Flow**, and **Zustand**. This application serves as a visual pipeline architect where users can create, configure, analyze, save, load, and manage multiple pipeline workflows ("workers") seamlessly.

---

##  Getting Started

Follow these instructions to set up and run both the FastAPI Python backend and the Vite React frontend.

### Prerequisites
* **Node.js** (v18+) and **pnpm** installed on your system.
* **Python 3.10+** and **pip** installed.

---

### 1. Backend Setup

The FastAPI backend handles pipeline analysis (node/edge counting and Directed Acyclic Graph (DAG) cycle checking).

1. **Navigate to the backend directory** (root of the workspace).
2. **Install dependencies**:
   ```bash
   pip install fastapi uvicorn typing
   ```
3. **Run the FastAPI server**:
   ```bash
   python3 -m uvicorn main:app --reload --port 8000
   ```
   * The backend server runs at `http://localhost:8000`.
   * FastAPI CORS middleware is configured to accept requests from the frontend origin.

---

### 2. Frontend Setup

1. **Navigate to the frontend directory**:
   ```bash
   cd frontend
   ```
2. **Install dependencies**:
   ```bash
   pnpm install
   ```
3. **Run the Vite development server**:
   ```bash
   pnpm dev
   ```
   * The frontend runs at `http://localhost:5173`.
   * Vite configurations are set up with a server proxy routing `/pipelines` calls to `http://localhost:8000` to bypass local origin policies.

---

## 🛠 Architectural Approach & Key Design Decisions

This application was structured as a production-ready assignment focusing on state isolation, modularity, visual premium design, and robust edge-case validation.

### 1. Centralized & Persisted Store (`Zustand`)
* **Why Zustand?** Instead of drilling state props or introducing heavy Redux architectures, global canvas state is managed in a single, lightweight Zustand store (`src/store/flow-store.ts`). This handles nodes, edges, and history arrays.
* **Persistence Layer**: Integrated Zustand's `persist` middleware to automatically serialize and save the state to browser `localStorage` (`flow-state`). Saving pipelines or reloading the browser preserves all workflows instantly.

### 2. Multiple Workers & History Pipeline Drawer
* Built a slide-out **Saved Pipelines History Drawer** on the right side of the screen powered by `Framer Motion` animations.
* Users can store multiple pipeline templates (workers), reload any configuration onto the active canvas on click, delete old ones, or start fresh using the **New Blank Canvas** dashboard action.

### 3. Decoupling Native Browser dialogs with Shadcn & Radix UI
* Replaced native blocking UI calls (`window.confirm`, `window.prompt`, `window.alert`) with premium, state-controlled component modal overlay dialogs (`AlertDialog` from Radix UI).
* **Save Pipeline Modal**: Enables entering a custom name. If an active pipeline is loaded, it offers a single-click checkbox to either overwrite/update the active pipeline or save it as a new separate configuration.
* **Clear Workspace Modal**: Safely prompts before clearing nodes/edges to prevent accidental loss of work.

### 4. Robust Change Validation & Modifications Safeguards
* **Empty Canvas Guard**: Prevents saving empty pipeline canvases, throwing warning toasts.
* **Deep Structural Comparison**: Before updating/overwriting, the app runs a serialization comparison (`JSON.stringify`) comparing the active canvas nodes and edges to its last saved configuration. If no position, parameter, or logical layout changes are detected, a warning toast pops up and prevents redundant database/history writes.

### 5. Dynamic Node Mechanics (`TextNode.tsx`)
* **Self-Resizing Input**: Ref-based textareas calculate `scrollHeight` and dynamically resize container height and width as the user types (enforcing min/max boundaries), avoiding ugly scrollbars.
* **Variable Parsing**: Uses regex to actively extract variables enclosed in double curly braces (e.g. `{{var_name}}`).
* **Target Handles & Edge Cleanup**: Creates matching target handles dynamically on the left. When variables are removed, a store action automatically sweeps and deletes orphan/dangling edges attached to now-defunct handles.

### 6. Curated Monochromatic Dark/Light UI Toasts
* Implemented sleek, conditional notification toasts (Success, Warning, Error) with glassmorphism gradients and harmonic styling.
* **Responsive Toast Positioning**: Responsive class controls position toasts at the bottom-right on mobile screens, shifting them to the bottom-left on desktop viewports to sit neatly under the components drawer without blocking control panel interactions.

---

## 📁 Folder Structure Walkthrough

```bash
src/
├── components/
│   ├── nodes/                  # Custom React Flow Node templates
│   │   ├── BaseNode.tsx        # Standard wrapping card styled for drag/select
│   │   ├── InputNode.tsx       # Custom input node template
│   │   ├── LLMNode.tsx         # GPT logic node template
│   │   ├── TextNode.tsx        # Self-resizing variable-parsing template
│   │   └── OutputNode.tsx      # Terminal output node template
│   ├── ui/                     # Shared low-level components (Radix/CVA)
│   │   ├── button.tsx
│   │   └── alert-dialog.tsx
│   ├── Sidebar.tsx             # Left side drag component templates panel
│   ├── SavedFlowsSidebar.tsx   # Slide-out saved pipelines history list
│   ├── ToastsContainer.tsx     # Stacking responsive alert toasts
│   ├── SavePipelineDialog.tsx  # Modal overlay for naming & overwriting
│   └── ClearCanvasDialog.tsx   # Modal prompt for starting fresh
├── hooks/
│   └── use-theme-toggle.ts     # HTML5 root class controller for theme switching
├── store/
│   └── flow-store.ts           # Persisted Zustand state orchestrator
├── types/
│   └── Nodes.type.ts           # Typescript typings
├── App.tsx                     # Main layout & event hub
└── main.tsx                    # React Flow context provider root
```

---

## Node Abstraction Pattern: `BaseNode`

To avoid code duplication and styling inconsistencies across different node types, the canvas implements a **BaseNode Abstraction Pattern** (`src/components/nodes/BaseNode.tsx`). All custom React Flow nodes (`InputNode`, `LLMNode`, `TextNode`, `OutputNode`) inherit from this component rather than implementing wrapping card markup independently.

### Architectural Benefits:
1. **Unified Card Design System**:
   * Encapsulates layout styling (`bg-background/80 rounded-xl shadow-xl backdrop-blur-xl border border-border p-4 transition-all hover:border-foreground/20`) in a single location.
   * Selection states, borders, card padding, and typography remain consistent across all template components.
2. **Simplified Handle Abstraction**:
   * Accepts a `handles` array prop (`BaseNodeProps['handles']`) defining position, target/source types, and style offsets.
   * Maps and renders React Flow's `<Handle />` primitives automatically with customized circular badges (`!h-3 !w-3 !border-2 !border-background !bg-primary`). This isolates React Flow handles binding from node-specific control logic.
3. **Children Slots for Modular Control**:
   * Exposes standard `children` slots alongside `title` and `description` props. Individual node components focus strictly on declaring their own configuration states (such as text input fields, dropdown select boxes, or variable-aware inputs) without worry of boilerplate framing.

