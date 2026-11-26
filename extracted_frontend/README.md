# VitalFlow — Blood Bank Management System (IMS)

## How to Run the Application

This is a modern React + Vite + TypeScript application. It needs a local development server to run (it cannot be opened directly as a file from Finder).

### Steps to Run:

1. Open your terminal in this project folder:
   ```bash
   cd /Users/shashidhar/Documents/IMS
   ```

2. Start the local development server:
   ```bash
   npm run dev
   ```
   *(or `npm start`)*

3. Open the link shown in your terminal (usually **http://localhost:5173** or **http://localhost:5174**) in your web browser.

---

### Other Scripts:
- **`npm run build`**: Builds the production bundle in `dist/`
- **`npm run preview`**: Previews the production build locally
- **`npm run lint`**: Runs Oxlint checks

---

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
