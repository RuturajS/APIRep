# APIReq Plus - Chrome Extension

APIReq Plus is a powerful Chrome extension designed to enhance your API development workflow. It provides a dedicated devtools panel for documenting, testing, and managing API requests directly within your browser.

## Features

- **DevTools Integration**: Access API management tools directly from the Chrome Developer Tools.
- **Dedicated Panel**: A clean and intuitive interface for crafting and inspecting API requests.
- **Vite-Powered**: Built with modern tooling for a fast development and build experience.
- **Tailwind CSS**: Sleek and responsive design for a premium user experience.

## Getting Started

Follow these steps to build the extension and load it into Chrome.

### Prerequisites

- [Node.js](https://nodejs.org/) (v16.0 or higher recommended)
- [npm](https://www.npmjs.com/) (usually comes with Node.js)

### 1. Build the Extension

Open your terminal in the project's root directory and run the following commands:

```bash
# Install dependencies
npm install

# Build the project
npm run build
```

The build process will generate a `dist` folder in your project directory. This folder contains the compiled files and the `manifest.json` required by Chrome.

### 2. Import into Chrome

Once you have built the extension, follow these steps to load it into Chrome:

1.  Open the **Chrome Browser**.
2.  Navigate to `chrome://extensions/` by typing it into the address bar and pressing Enter.
3.  In the top right corner, toggle the **Developer mode** switch to **ON**.
4.  Click the **Load unpacked** button that appears in the top left.
5.  In the file selection dialog, navigate to your project directory and select the **`dist`** folder.
6.  The extension should now appear in your list of installed extensions.

## Usage

1.  Open Chrome DevTools (Press `F12` or `Ctrl+Shift+I` / `Cmd+Option+I` on Mac).
2.  Look for the **APIReq Plus** tab in the top navigation bar of DevTools.
3.  If you don't see it, click the `>>` icon to reveal more tabs.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

Created with 😎 need APIReq Plus by Ruturaj