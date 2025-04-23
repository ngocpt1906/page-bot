# Copilot Instructions

## Project Overview

This project is a Telegram chat bot handler. It is built using typescript, nodejs, puppeteer, express, node-telegram-bot-api, docker, @google/generative-ai, mongodb to store data and other libraries. The bot is designed to handle various commands and interactions with users, providing a seamless experience.
The project is structured to be modular and maintainable, with a focus on reusability and separation of concerns.
The bot is designed to be extensible, allowing for easy addition of new features and commands. The codebase follows best practices in terms of coding style, organization, and documentation.
The bot is designed to help user generate post for social media, collect data, images from user, generate posts content via google generative ai, and store the data in mongodb, after that the bot will use puppeteer to post the content to social media.

## Key Directories

- `src/`: Main source code.
  - `commands/`: store all command by each ts file.
  - `utils/`: Utility functions for various tasks.
  - `crawler/`: Store all logic of puppeteer and scraping.
  - `botFactory.ts`: to register a bot with commands.
  - `services/` : Services for handling business logic like mongodb logic, file handler.
- `README.md`: Project documentation.
- `.env`: Environment variables.

## Coding Style

- Use 2 spaces for indentation.
- Use `camelCase` for variables and functions.
- Write TypeScript types and interfaces for all components and functions.

## Commit Messages

- Use the format: `<type>(<scope>): <description>`
- Common types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`.

## Notes for Copilot

- first scan all imported components and functions in the file.
- Suggest reusable components for UI elements.
- Follow the directory structure for organizing files.
- Always split logic and put them in the appropriate directory that declare in Key Directories note.
- Use TypeScript types and interfaces wherever applicable.
- Generate code that adheres to the coding style and conventions mentioned above.
- fix any errors or warnings in the code after generating it.
- user yarn when installing packages
