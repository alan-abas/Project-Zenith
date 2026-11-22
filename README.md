# 🚀 Project ZENITH

A software system that lets an administrator manage inventory products and request items from a robot.

The website sends a product's fixed storage index to the robot. The robot uses its own local coordinate map to find the item, pick it up and bring it to one common delivery location.

## 👥 Team

- **Alan**: software (website, dashboard, backend, database and APIs)
- **Zhiwar**: hardware and Arduino programming (robot mechanics, motors, sensors, gripper, firmware and ESP8266 communication)

## 🧱 Technology

| Part | Technology |
|---|---|
| Frontend | React + Vite |
| Backend | Node.js + Express |
| Database | SQLite (better-sqlite3) |
| Robot Wi-Fi | ESP8266 |
| Robot controller | Arduino Mega |

## 📁 Project structure

- `frontend/`: React website and dashboard
- `backend/`: Node.js + Express API
- `firmware/`: robot firmware (planned, shared with Zhiwar)
- `docs/`: diagrams and project documentation (planned)

## ▶️ How to run the website

1. Open Terminal and go to the `frontend` folder.
2. Run `npm install` (first time only).
3. Run `npm run dev`.
4. Open the `Local:` address shown in Terminal, usually `http://localhost:5173`.

The backend server is not created yet. Its setup steps will be added here later.

## 📍 Status

In development. No robot hardware is connected yet.