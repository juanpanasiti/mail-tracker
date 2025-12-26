# Mail Tracker App

A React Native / Expo application to track packages from various Argentine courier services, starting with Correo Argentino.

## Features

- **Dark Mode**: Premium dark aesthetic by default.
- **Local Storage**: Uses SQLite to store tracking history locally on the device.
- **Multiple Carriers**: Architecture designed to easily support multiple carriers (currently Correo Argentino E-Commerce).
- **Auto-Update**: Fetches the latest status when adding a package.

## Tech Stack

- **Framework**: React Native (Expo SDK 54)
- **Language**: TypeScript
- **Navigation**: React Navigation (Native Stack)
- **Database**: Expo SQLite
- **Network**: Axios
- **Parsing**: Cheerio (for HTML scraping)
- **Notifications**: React Native Toast Message

## Project Structure

- `src/api`: API clients and Carrier logic.
- `src/components`: Reusable UI components.
- `src/db`: Database initialization and queries.
- `src/screens`: Application screens (Dashboard, Add Package).
- `src/theme`: Color palette and design tokens.
- `src/types`: TypeScript interfaces.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the application:
   ```bash
   npx expo start
   ```

## License

MIT License

Copyright (c) 2025

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
