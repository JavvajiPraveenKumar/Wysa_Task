# AI Usage Documentation

## 1. AI Tools Used

* ChatGPT
* Antigravity
* claude

---

## 2. Prompts Given

I used AI tools with focused prompts instead of asking for full solutions at once.

* **System Design Prompt:**
  "Design a backend system for a modular conversation flow where users move between questions based on options. I need to maintain user state and full conversation history separately."

* **Implementation Prompt:**
  "Implement a ConversationService in NestJS where a user answers a question, the system validates the option, saves history, and moves to the next question or module."

* **Edge Case Prompt:**
  "How should I handle deep link scenarios where a user tries to access an old or invalid question?"

---

## 3. How AI Was Used

AI was used as a support tool, not as the final source of truth.

* Helped generate initial structure for controllers, services, and entities
* Assisted in understanding flow design and API structure
* Provided guidance on handling edge cases

Most of the core logic and design decisions were implemented manually.

---

## 4. What I Modified

* Added validation for user and module existence
* Implemented transaction handling using QueryRunner for concurrency safety
* Improved error handling to return proper HTTP responses
* Structured code to clearly separate user_state and conversation_history

---

## 5. What AI Got Wrong

* Did not handle all edge cases initially (e.g., invalid references)
* Missed proper validation in some flows
* Suggested implementations that could lead to 500 errors instead of controlled responses

These issues were identified and fixed manually.

---

## 6. How I Verified

* Tested all APIs using Postman
* Verified database changes after each API call
* Simulated full conversation flow (start → answer → navigation)
* Tested edge cases like invalid options, deep links, and go-back functionality

---
