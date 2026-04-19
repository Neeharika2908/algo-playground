# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

# Algorithm Design Playground

An interactive and visually engaging platform to explore, understand, and experiment with fundamental algorithms.
This project transforms abstract algorithmic concepts into intuitive, step-by-step visual experiences.

---

## Overview

Algorithm Design Playground is built to bridge the gap between **theory and intuition**.
Instead of just reading code, users can *see* how algorithms evolve over time — comparisons, swaps, partitions, and traversals come alive in real-time.

It is especially useful for:

* Students learning Data Structures & Algorithms
* Beginners struggling with visualization
* Anyone preparing for technical interviews

---

##  Features

###  Interactive Visualization

* Real-time graphical representation of algorithm execution
* Step-by-step transitions for deeper understanding
* Smooth animations for swaps, comparisons, and partitions

###  Multiple Algorithms Supported

* Bubble Sort
* Merge Sort
* Quick Sort
* Binary Search
* Dijkstra’s Algorithm

you can add your own algorithms too. Just enter the code.

### ⚙️ Execution Control

* Play / Pause / Step controls
* Adjustable execution speed
* Trace-based algorithm flow

###  Input & Output Console

* Custom input support
* Real-time output display
* Clean separation of input and result

###  Educational Focus

* Helps visualize:

  * Pivot selection in Quick Sort
  * Divide-and-conquer in Merge Sort
  * Graph traversal in Dijkstra
* Makes debugging and learning intuitive

---

##  Tech Stack

### Frontend

* **React.js** – Component-based UI
* **Vite** – Fast build tool and development server
* **JavaScript (ES6+)**

### Visualization & UI

* Custom visualization logic
* Dynamic state-driven rendering
* Framer Motion (for smooth animations)

### Backend Logic (Execution Layer)

* Algorithm implementations in **C++**
* Integrated execution using sandbox tools (like Piston/Wandbox)

---

##  Project Structure

```
algo_playground/
│── public/              # Static assets
│── src/
│   ├── components/      # UI components (Visualizer, Controls)
│   ├── lib/             # Algorithm logic & step generators
│   ├── assets/          # Images and icons
│   ├── App.jsx          # Main app component
│   └── main.jsx         # Entry point
│── test_*.js            # Execution testing scripts
│── package.json         # Project dependencies
│── vite.config.js       # Vite configuration
```

---

##  How It Works

1. User selects an algorithm
2. Input data is provided or generated
3. Algorithm execution is broken into **discrete steps**
4. Each step updates the UI dynamically
5. Visualization reflects:

   * Comparisons
   * Swaps
   * Recursive calls
   * Final sorted/processed output

---

##  Getting Started

### Prerequisites

* Node.js installed
* Git installed

### Installation

```bash
git clone https://github.com/Neeharika2908/algo-playground.git
cd algo-playground
npm install
npm run dev
```

---

##  Future Enhancements

*  Code-to-visual synchronization (highlight executing lines)
*  Color-coded visualization (pivot, sorted elements, active elements)
*  Time & Space complexity display panel
*  Deployment (Vercel / Netlify)
*  AI-based step explanation integration
*  Mobile responsiveness

---

##  Why This Project Matters

Understanding algorithms is not about memorizing steps —
it’s about building intuition.

This project turns logic into motion,
making learning feel less like studying and more like discovery.

---

##  Author

Neeharika Singh
BE CSE
