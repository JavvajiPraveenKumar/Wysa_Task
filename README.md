# Modular Conversation Flow System

## 1. Project Title

**Wysa Task - Modular Conversation Flow Backend**

---

## 2. Project Overview

This project is a backend service that manages a modular conversation flow system.

Users move through a series of questions, where each selected option determines the next step. The system supports dynamic navigation, including switching between modules.

To ensure efficiency and clarity, the system separates:

* **User State** → current position in the flow
* **Conversation History** → full record of user interactions

---

## 3. Key Features

* **Dynamic Conversation Flow**
  Users navigate through questions based on selected options.

* **Module Switching**
  Options can move users from one module to another.

* **Deep Link Handling**
  If a user accesses an invalid or outdated question, the system redirects them to their current valid state.

* **User State Tracking**
  Maintains the current question and module for each user.

* **Conversation History Logging**
  Stores all previous interactions for traceability.

* **Go Back Functionality**
  Allows users to return to the previous step safely.

---

## 4. Flow Explanation

1. **Start Module**
   User calls `/conversation/start`. The system assigns the first question of the module and initializes user state.

2. **Get Current Question**
   `/conversation/current/:userId` returns the active question and available options.

3. **Answer Question**
   User selects an option:

   * If `next_question_id` → move within same module
   * If `next_module_id` → switch to another module

4. **Deep Link Handling**
   If a user tries to open an old or invalid question:

   * If valid → return that question
   * If not → return current valid question

---

## 5. API Endpoints

| Method | Endpoint                                     | Description          |
| ------ | -------------------------------------------- | -------------------- |
| POST   | `/conversation/start`                        | Start a module       |
| GET    | `/conversation/current/:userId`              | Get current question |
| POST   | `/conversation/answer`                       | Submit answer        |
| GET    | `/conversation/question/:questionId/:userId` | Deep link handling   |
| POST   | `/conversation/back/:userId`                 | Go back              |

---

## 6. Data Modeling / ERD Explanation

* **chat_modules** → groups of questions
* **questions** → individual nodes in a module
* **options** → choices for each question, define navigation
* **user_state** → current position of user
* **conversation_history** → complete interaction log

---

## 7. Setup Instructions

1. Clone repository:

```bash
git clone <repository_url>
cd wysa_task
```

2. Install dependencies:

```bash
npm install
```

3. Create `.env` file:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=wysa_db
```

4. Run project:

```bash
npm run start:dev
```

---

## 8. Testing Instructions

1. Seed database with:

   * User
   * Module
   * Questions
   * Options

2. Call:

   * `/start`
   * `/answer`
   * `/current`

3. Test:

   * Module switching
   * Deep link handling
   * Go back functionality

---

## 9. Design Decisions

* **Separate user_state and history**
  Ensures fast access to current state while preserving full history.

* **Option-based navigation**
  Keeps flow dynamic and configurable via database.

---

## 10. Limitations / Future Improvements

* Checkpoint logic is currently acknowledged but not fully implemented
* Additional validation for broken references can be improved
* Transactions can be added to answer flow for stronger consistency

---
